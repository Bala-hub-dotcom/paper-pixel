# Paper Pixel

A web app with a React JavaScript frontend and a Flask Python backend. Conversion
services are organized as separate Python modules.

## Requirements

- Python 3.10 or newer
- Node.js 20 or newer and npm
- LibreOffice for legacy DOC files; DOCX files use the built-in Python converter

## Install

From this directory, install the project and its Python dependencies:

```powershell
python -m pip install -e .
```

Build the React frontend so Flask can serve it:

```powershell
cd frontend
npm install
npm run build
cd ..
```

## Start the web app

```powershell
paper-pixel
```

Or run the module directly:

```powershell
python -m paper_pixel
```

Then open <http://127.0.0.1:5000> in your browser. Set `UTILITY_HOST` and
`UTILITY_PORT` to change the bind address and port. `UTILITY_TEMP_DIR` optionally
sets the directory used for temporary conversion files.

## Google Sign-In

Accessing tools requires signing in with Google (OAuth 2.0 Authorization Code
flow with PKCE). Before starting the server:

1. Create an OAuth 2.0 Client ID (Web application) in the Google Cloud Console.
2. Add the authorized redirect URI:
   - Default local URL: `http://127.0.0.1:5000/auth/google/callback`
   - Vite dev server (if used): `http://localhost:5173/auth/google/callback`
3. Set the environment variables (see `.env.example`):

```powershell
$env:GOOGLE_CLIENT_ID = "your-client-id.apps.googleusercontent.com"
$env:GOOGLE_CLIENT_SECRET = "your-client-secret"
$env:UTILITY_SECRET_KEY = "a-long-random-secret-string"
```

Optional:
- `GOOGLE_REDIRECT_URI` overrides the computed callback URL (useful behind a reverse proxy).
- `UTILITY_SESSION_COOKIE_SECURE=true` should be enabled when serving over HTTPS.

## Service catalog

The React interface presents 254 cards in six searchable categories: Image &
Photo, PDF & Documents, Audio & Video, Text & Productivity, Calculators &
Converters, and Developer Tools. File services with Python handlers are
dispatched to their category-local modules. Browser tools stay in the frontend;
catalog services without either implementation are marked as planned.

Each Python category folder contains one module per catalog service and an
`__init__.py` registry. Modules expose `SERVICE_ID`, `STATUS`,
`BACKEND_SUPPORTED`, and a `run(...)` entry point. Shared conversion primitives
remain in category helpers such as `operations.py`. The current catalog has 28
Python upload handlers, 156 browser tools, and 70 planned tools.

Image background removal works best on a plain, evenly lit background. Image OCR
downloads its English OCR model the first time it runs. Audio transcription uses
the browser's live speech recognition and microphone permission. Disposable mail
uses Mail.tm; currency conversion uses Frankfurter reference rates; and the speed
tool estimates the browser's connection to this Paper Pixel server. Short links
are stored in `.tmp/paper-pixel-links.sqlite3` and work on this app's public host.
Implemented text, calculator, QR, recording, and file conversion tools run in
the browser or through this Python app.

Uploads are limited to 50 MB per request and conversion files are removed after
each conversion. PDF-to-Word works best with text-based PDFs; scanned PDFs need
OCR first, and complex layouts may need adjustment after conversion. PDF signing
adds a typed visual signature mark, not a certificate-backed digital signature.

## Project structure

```text
src/paper_pixel/
  app.py                 # Flask launch entry point
  ui.py                  # Flask API and built frontend routes
  client/                # Built React app served by Flask
  services/
    dispatcher.py         # Routes service IDs to category registries
    images/               # 35 service modules, registry, and shared helpers
    documents/            # 35 PDF/document service modules
    audio_video/          # 30 audio/video service modules
    text_productivity/    # 40 text/productivity service modules
    calculators/          # 28 calculator/converter service modules
    developer_tools/      # 86 developer service modules
frontend/
  src/App.jsx             # React app, category navigation, and file-tool flow
  src/catalog.js          # Combines the category service catalogs
  src/categories/
    images/
      tools.js             # Aggregates the Image & Photo service definitions
      services/            # One service definition module for each of the 35 image tools
      logic.jsx            # Browser-based image tool logic
    documents/             # PDF and document catalog
    audio-video/           # Media catalog and recorder/transcription logic
    text-productivity/     # Text catalog and text/mail logic
    calculators/            # Calculator catalog and browser logic
    developer-tools/         # Developer utility catalogs and browser logic
  src/LocalTools.jsx       # Shared state and common controls for browser tools
  src/style.css          # Tailwind CSS import and shared app theme
  package.json           # Frontend dependencies and build commands
```

Add each catalog entry and browser operation to its matching
`frontend/src/categories/` folder. Put server-side file processing in the
matching `src/paper_pixel/services/` package. `LocalTools.jsx` supplies shared
state and controls; category `logic.jsx` modules render their own implemented tools.
