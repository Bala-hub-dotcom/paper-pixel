"""Image category operations and one module per image service."""

from .operations import (
    ALLOWED_IMAGE_SUFFIXES,
    images_to_pdf,
)

from . import add_image_border_frame
from . import adjust_brightness_contrast
from . import base64_to_image
from . import batch_image_renamer
from . import black_white_filter
from . import blur_faces_censor
from . import change_background_color
from . import color_blindness_simulator
from . import crop_rotate_image
from . import exif_metadata_viewer
from . import favicon_generator
from . import gif_maker_from_images
from . import heic_to_jpg
from . import image_color_picker
from . import compress_image
from . import compress_image_to_kb
from . import image_formatter
from . import enhance_image
from . import image_to_text_ocr
from . import resize_image
from . import image_to_ascii
from . import image_to_base64
from . import add_image_watermark
from . import invert_image_colors
from . import meme_generator
from . import merge_images
from . import passport_id_photo_maker
from . import pixelate_image
from . import remove_background
from . import remove_exif_data
from . import round_image_corners
from . import signature_resizer
from . import split_gif_frames
from . import split_image_grid
from . import svg_to_png_jpg

SERVICES = {
    "add-image-border": add_image_border_frame,
    "adjust-image-color": adjust_brightness_contrast,
    "base64-to-image": base64_to_image,
    "batch-image-renamer": batch_image_renamer,
    "black-white-filter": black_white_filter,
    "blur-face-censor": blur_faces_censor,
    "change-background-color": change_background_color,
    "color-blindness-simulator": color_blindness_simulator,
    "crop-rotate": crop_rotate_image,
    "exif-viewer": exif_metadata_viewer,
    "favicon-generator": favicon_generator,
    "gif-maker-images": gif_maker_from_images,
    "heic-to-jpg": heic_to_jpg,
    "image-color-picker": image_color_picker,
    "image-compress": compress_image,
    "image-compress-kb": compress_image_to_kb,
    "image-convert": image_formatter,
    "image-enhance": enhance_image,
    "image-ocr": image_to_text_ocr,
    "image-resize": resize_image,
    "image-to-ascii": image_to_ascii,
    "image-to-base64": image_to_base64,
    "image-watermark": add_image_watermark,
    "invert-image-colors": invert_image_colors,
    "meme-generator": meme_generator,
    "merge-images": merge_images,
    "passport-photo": passport_id_photo_maker,
    "pixelate-image": pixelate_image,
    "remove-background": remove_background,
    "remove-exif-data": remove_exif_data,
    "round-image-corners": round_image_corners,
    "signature-resizer": signature_resizer,
    "split-gif-frames": split_gif_frames,
    "split-image-grid": split_image_grid,
    "svg-to-image": svg_to_png_jpg,
}
BACKEND_SERVICES = {
    service_id: module.run
    for service_id, module in SERVICES.items()
    if module.BACKEND_SUPPORTED
}

__all__ = [
    "ALLOWED_IMAGE_SUFFIXES",
    "BACKEND_SERVICES",
    "SERVICES",
    "images_to_pdf",
]
