"""Google OAuth 2.0 (OpenID Connect + PKCE) authentication helpers for Paper Pixel."""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import time
from functools import wraps
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urlparse
from urllib.request import Request, urlopen

from flask import Flask, jsonify, redirect, request, session, url_for

GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_ISSUERS = {"https://accounts.google.com", "accounts.google.com"}

AUTH_ERROR_MESSAGES = {
    "not_configured": "Google sign-in is not configured on the server yet.",
    "access_denied": "Google sign-in was canceled.",
    "invalid_state": "Sign-in session expired or did not match. Please try again.",
    "missing_code": "Google did not return an authorization code. Please try again.",
    "token_exchange_failed": "Could not complete sign-in with Google. Please try again.",
    "invalid_token": "Google returned an invalid identity token. Please try again.",
    "email_not_verified": "Your Google email address must be verified to sign in.",
}


def get_google_config() -> tuple[str, str]:
    """Return configured (client_id, client_secret) strings."""
    return (
        os.environ.get("GOOGLE_CLIENT_ID", "").strip(),
        os.environ.get("GOOGLE_CLIENT_SECRET", "").strip(),
    )


def is_google_auth_configured() -> bool:
    """Return True when both Google OAuth credentials are configured."""
    client_id, client_secret = get_google_config()
    return bool(client_id and client_secret)


def current_user() -> dict[str, str] | None:
    """Return the signed-in user stored in the Flask session, or None."""
    user = session.get("user")
    if isinstance(user, dict) and user.get("sub") and user.get("email"):
        return user
    return None


def require_auth(view):
    """Protect an API endpoint so only signed-in users can call it."""

    @wraps(view)
    def wrapped(*args, **kwargs):
        if current_user() is None:
            return jsonify(error="Sign in with Google to use this tool."), 401
        return view(*args, **kwargs)

    return wrapped


def register_auth_routes(app: Flask) -> None:
    """Configure session security and register Google OAuth routes on the app."""
    secret = (
        os.environ.get("UTILITY_SECRET_KEY")
        or os.environ.get("FLASK_SECRET_KEY")
        or ""
    ).strip()
    if not secret:
        # Random fallback keeps local runs working without a hard crash, though
        # sessions will reset on restart until a persistent secret key is set.
        secret = secrets.token_hex(32)
    app.config["SECRET_KEY"] = secret
    app.config["SESSION_COOKIE_HTTPONLY"] = True
    app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
    app.config["SESSION_COOKIE_SECURE"] = _env_flag("UTILITY_SESSION_COOKIE_SECURE")

    @app.get("/api/auth/me")
    def auth_me():
        user = current_user()
        response = jsonify(
            configured=is_google_auth_configured(),
            authenticated=user is not None,
            user=user,
        )
        response.headers["Cache-Control"] = "no-store"
        return response

    @app.get("/auth/google")
    def auth_google():
        next_path = _safe_next_path(request.args.get("next", "/"))
        client_id, client_secret = get_google_config()
        if not (client_id and client_secret):
            return redirect(_error_redirect("not_configured"))

        state = secrets.token_urlsafe(32)
        nonce = secrets.token_urlsafe(32)
        code_verifier = secrets.token_urlsafe(64)
        code_challenge = _pkce_challenge(code_verifier)

        session["oauth_state"] = state
        session["oauth_nonce"] = nonce
        session["oauth_verifier"] = code_verifier
        session["auth_next"] = next_path

        params = {
            "client_id": client_id,
            "redirect_uri": _redirect_uri(),
            "response_type": "code",
            "scope": "openid email profile",
            "state": state,
            "nonce": nonce,
            "code_challenge": code_challenge,
            "code_challenge_method": "S256",
            "prompt": "select_account",
        }
        return redirect(f"{GOOGLE_AUTH_URL}?{urlencode(params)}")

    @app.get("/auth/google/callback")
    def auth_google_callback():
        expected_state = session.pop("oauth_state", "")
        expected_nonce = session.pop("oauth_nonce", "")
        code_verifier = session.pop("oauth_verifier", "")
        next_path = _safe_next_path(session.pop("auth_next", "/"))

        if request.args.get("error"):
            return redirect(_error_redirect("access_denied"))

        received_state = request.args.get("state", "")
        if not expected_state or not hmac.compare_digest(received_state, expected_state):
            return redirect(_error_redirect("invalid_state"))

        code = request.args.get("code", "")
        if not code:
            return redirect(_error_redirect("missing_code"))

        client_id, client_secret = get_google_config()
        if not (client_id and client_secret):
            return redirect(_error_redirect("not_configured"))

        try:
            tokens = _exchange_code_for_tokens(
                code=code,
                client_id=client_id,
                client_secret=client_secret,
                redirect_uri=_redirect_uri(),
                code_verifier=code_verifier,
            )
        except (HTTPError, URLError, ValueError, OSError):
            app.logger.exception("Google token exchange failed")
            return redirect(_error_redirect("token_exchange_failed"))

        id_token = tokens.get("id_token", "")
        claims = _decode_and_verify_id_token(
            id_token=id_token,
            expected_audience=client_id,
            expected_nonce=expected_nonce,
        )
        if claims is None:
            return redirect(_error_redirect("invalid_token"))

        if not claims.get("email_verified"):
            return redirect(_error_redirect("email_not_verified"))

        # Clear session before storing identity to prevent session fixation.
        session.clear()
        session["user"] = {
            "sub": str(claims["sub"]),
            "email": str(claims["email"]),
            "name": str(claims.get("name") or claims["email"]),
            "picture": str(claims.get("picture") or ""),
        }
        return redirect(next_path)

    @app.post("/auth/logout")
    def auth_logout():
        session.clear()
        return jsonify(ok=True)


def _redirect_uri() -> str:
    configured = os.environ.get("GOOGLE_REDIRECT_URI", "").strip()
    if configured:
        return configured
    return url_for("auth_google_callback", _external=True)


def _pkce_challenge(verifier: str) -> str:
    digest = hashlib.sha256(verifier.encode("ascii")).digest()
    return base64.urlsafe_b64encode(digest).rstrip(b"=").decode("ascii")


def _exchange_code_for_tokens(
    *,
    code: str,
    client_id: str,
    client_secret: str,
    redirect_uri: str,
    code_verifier: str,
) -> dict:
    payload = urlencode(
        {
            "code": code,
            "client_id": client_id,
            "client_secret": client_secret,
            "redirect_uri": redirect_uri,
            "grant_type": "authorization_code",
            "code_verifier": code_verifier,
        }
    ).encode("utf-8")
    req = Request(
        GOOGLE_TOKEN_URL,
        data=payload,
        headers={"Content-Type": "application/x-www-form-urlencoded"},
        method="POST",
    )
    with urlopen(req, timeout=15) as response:
        data = json.loads(response.read().decode("utf-8"))
    if not isinstance(data, dict) or not data.get("id_token"):
        raise ValueError("Missing id_token in Google response.")
    return data


def _decode_and_verify_id_token(
    *,
    id_token: str,
    expected_audience: str,
    expected_nonce: str,
) -> dict | None:
    """Validate claims from an ID token received directly over TLS from Google.

    Per OpenID Connect Core 3.1.3.7, signature verification is optional when the
    ID token is obtained directly from the Token Endpoint over TLS with client
    authentication.
    """
    parts = id_token.split(".")
    if len(parts) != 3:
        return None
    try:
        padded = parts[1] + "=" * (-len(parts[1]) % 4)
        claims = json.loads(base64.urlsafe_b64decode(padded).decode("utf-8"))
    except (ValueError, UnicodeDecodeError):
        return None

    if not isinstance(claims, dict):
        return None
    if claims.get("iss") not in GOOGLE_ISSUERS:
        return None
    if claims.get("aud") != expected_audience:
        return None
    exp = claims.get("exp")
    if not isinstance(exp, (int, float)) or exp <= time.time():
        return None
    received_nonce = str(claims.get("nonce", ""))
    if not expected_nonce or not hmac.compare_digest(received_nonce, expected_nonce):
        return None
    if not claims.get("sub") or not claims.get("email"):
        return None
    return claims


def _safe_next_path(value: str) -> str:
    if not value or not value.startswith("/") or value.startswith("//"):
        return "/"
    parsed = urlparse(value)
    if parsed.scheme or parsed.netloc:
        return "/"
    return value


def _error_redirect(code: str) -> str:
    if code not in AUTH_ERROR_MESSAGES:
        code = "token_exchange_failed"
    return f"/?{urlencode({'auth_error': code})}"


def _env_flag(name: str) -> bool:
    return os.environ.get(name, "").strip().lower() in {"1", "true", "yes", "on"}
