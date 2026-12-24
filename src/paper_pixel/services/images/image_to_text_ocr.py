SERVICE_ID = "image-ocr"
STATUS = "browser"
BACKEND_SUPPORTED = False

def run(*args, **kwargs):
    raise RuntimeError("This image tool runs in the browser and has no upload endpoint.")
