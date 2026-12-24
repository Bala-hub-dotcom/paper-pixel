"""Flask API and static React frontend for Paper Pixel."""

from __future__ import annotations

import os
import secrets
import sqlite3
import shutil
import zipfile
from urllib.parse import urlparse
from io import BytesIO
from pathlib import Path
from uuid import uuid4

from flask import Flask, jsonify, redirect, request, send_file, send_from_directory
from PIL import Image
from PIL import UnidentifiedImageError
import pymupdf

from paper_pixel.auth import register_auth_routes, require_auth
from paper_pixel.services.dispatcher import convert_uploads

MAX_UPLOAD_BYTES = 50 * 1024 * 1024
CLIENT_DIR = Path(__file__).with_name("client")


def create_app() -> Flask:
    """Create the Paper Pixel API server and serve the built React app."""
    app = Flask(__name__, static_folder=None)
    app.config["MAX_CONTENT_LENGTH"] = MAX_UPLOAD_BYTES
    register_auth_routes(app)

    @app.get("/")
    def home():
        return send_from_directory(CLIENT_DIR, "index.html")

    @app.get("/assets/<path:filename>")
    def frontend_asset(filename: str):
        mimetype = "text/javascript" if filename.lower().endswith(".js") else None
        return send_from_directory(CLIENT_DIR / "assets", filename, mimetype=mimetype)

    @app.post("/api/convert")
    @require_auth
    def convert():
        operation = request.form.get("service", "")
        uploads = [item for item in request.files.getlist("files") if item.filename]
        if not uploads:
            return jsonify(error="Choose a file to convert."), 400

        workdir = _create_workdir()
        try:
            sources = []
            for upload in uploads:
                filename = _safe_filename(upload.filename or "upload")
                # Keep only the extension; never let a client-controlled filename
                # create an overlong path component on Windows.
                source = workdir / f"{uuid4().hex}{Path(filename).suffix[:16]}"
                upload.save(source)
                sources.append(source)

            output = convert_uploads(operation, sources, request.form, workdir)
            data = output.read_bytes()
            # Work files use random names for isolation. Downloads use the user's
            # original base name and the converter's actual output extension.
            download_name = _download_filename(uploads[0].filename or "download", output)
        except UnidentifiedImageError:
            return jsonify(error="This file is not a readable image in a supported format."), 400
        except Image.DecompressionBombError:
            return jsonify(error="This image is too large to process safely."), 400
        except pymupdf.FileDataError:
            return jsonify(error="This file is not a readable PDF."), 400
        except zipfile.BadZipFile:
            return jsonify(error="This document archive is invalid or damaged."), 400
        except (ValueError, RuntimeError) as exc:
            message = str(exc)
            if workdir.as_posix() in message or str(workdir) in message:
                message = message.replace(str(workdir), "temporary file")
                message = message.replace(workdir.as_posix(), "temporary file")
            return jsonify(error=message), 400
        except Exception:
            app.logger.exception("Conversion failed")
            return jsonify(error="The conversion failed. Please try again."), 500
        finally:
            shutil.rmtree(workdir, ignore_errors=True)

        return send_file(
            BytesIO(data),
            as_attachment=True,
            download_name=download_name,
            mimetype="application/octet-stream",
        )

    @app.post("/api/qr")
    @require_auth
    def generate_qr():
        content = request.form.get("content", "").strip()
        if not content or len(content) > 2000:
            return jsonify(error="Enter content up to 2,000 characters."), 400
        try:
            import qrcode

            image = qrcode.make(content)
            image_data = BytesIO()
            image.save(image_data, format="PNG")
            image_data.seek(0)
        except ImportError:
            return jsonify(error="QR code support is not installed. Install the project dependencies."), 503
        return send_file(image_data, as_attachment=True, download_name="paper-pixel-qr.png", mimetype="image/png")

    @app.post("/api/shorten")
    @require_auth
    def shorten_url():
        payload = request.get_json(silent=True) or {}
        target = str(payload.get("url", "")).strip()
        parsed = urlparse(target)
        if parsed.scheme not in {"http", "https"} or not parsed.netloc or len(target) > 2048:
            return jsonify(error="Enter a valid http:// or https:// link (up to 2,048 characters)."), 400
        database = _links_database()
        with sqlite3.connect(database) as connection:
            connection.execute("CREATE TABLE IF NOT EXISTS links (code TEXT PRIMARY KEY, target TEXT NOT NULL)")
            for _ in range(5):
                code = secrets.token_urlsafe(5).replace("-", "").replace("_", "")[:7]
                try:
                    connection.execute("INSERT INTO links(code, target) VALUES (?, ?)", (code, target))
                    break
                except sqlite3.IntegrityError:
                    continue
            else:
                return jsonify(error="Could not create a short link. Try again."), 500
        return jsonify(url=request.host_url.rstrip("/") + "/s/" + code)

    @app.get("/s/<code>")
    def follow_short_link(code: str):
        with sqlite3.connect(_links_database()) as connection:
            connection.execute("CREATE TABLE IF NOT EXISTS links (code TEXT PRIMARY KEY, target TEXT NOT NULL)")
            row = connection.execute("SELECT target FROM links WHERE code = ?", (code,)).fetchone()
        return redirect(row[0], code=302) if row else ("Short link not found.", 404)

    @app.get("/api/speed/download")
    @require_auth
    def speed_download():
        try:
            size = min(max(int(request.args.get("bytes", "2000000")), 100_000), 5_000_000)
        except ValueError:
            return jsonify(error="Invalid transfer size."), 400
        response = app.response_class(secrets.token_bytes(size), mimetype="application/octet-stream")
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
        return response

    @app.post("/api/speed/upload")
    @require_auth
    def speed_upload():
        # Consume and discard a small payload so this estimates the browser's
        # connection to the deployed Paper Pixel server without storing data.
        _ = request.get_data(cache=False)
        return "", 204

    @app.errorhandler(413)
    def upload_too_large(_error):
        return jsonify(error="Uploads are limited to 50 MB total."), 413

    return app


def _create_workdir() -> Path:
    configured_parent = os.environ.get("UTILITY_TEMP_DIR")
    parent = Path(configured_parent) if configured_parent else Path.cwd() / ".tmp"
    parent.mkdir(parents=True, exist_ok=True)
    workdir = parent / f"paper-pixel-{uuid4().hex}"
    workdir.mkdir()
    return workdir


def _links_database() -> Path:
    configured_parent = os.environ.get("UTILITY_TEMP_DIR")
    parent = Path(configured_parent) if configured_parent else Path.cwd() / ".tmp"
    parent.mkdir(parents=True, exist_ok=True)
    return parent / "paper-pixel-links.sqlite3"


def _safe_filename(filename: str) -> str:
    name = Path(filename).name
    cleaned = "".join(char for char in name if char.isalnum() or char in "._- ").strip(" .")
    return cleaned or "upload"


def _download_filename(original_filename: str, output: Path) -> str:
    """Keep the uploaded file's base name and use the result's extension."""
    original_name = _safe_filename(original_filename)
    original_stem = Path(original_name).stem or "download"
    output_suffix = output.suffix
    return f"{original_stem}{output_suffix}" if output_suffix else original_stem
