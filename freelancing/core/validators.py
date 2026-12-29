"""Reusable file upload, image, and URL validators for FreelanceHub."""

import os
from django.core.exceptions import ValidationError

MAX_IMAGE_SIZE_MB = 5
MAX_DOCUMENT_SIZE_MB = 10

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
ALLOWED_DOCUMENT_EXTENSIONS = {
    ".pdf",
    ".doc",
    ".docx",
    ".xls",
    ".xlsx",
    ".ppt",
    ".pptx",
    ".txt",
    ".csv",
    ".zip",
    ".rar",
    ".png",
    ".jpg",
    ".jpeg",
    ".webp",
    ".fig",
    ".psd",
}


def validate_http_url(value):
    """Ensure external URLs strictly use http:// or https:// schemes."""
    from urllib.parse import urlparse

    if not value:
        return
    parsed = urlparse(str(value).strip())
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise ValidationError("URL must start with http:// or https://.")


def validate_image_file(file):
    """Ensure uploaded image has a safe extension and is <= 5 MB."""
    ext = os.path.splitext(file.name)[1].lower()
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise ValidationError(
            f"Unsupported image format '{ext}'. Allowed formats: "
            f"{', '.join(sorted(ALLOWED_IMAGE_EXTENSIONS))}."
        )
    if file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024:
        raise ValidationError(f"Image file size must not exceed {MAX_IMAGE_SIZE_MB} MB.")


def validate_document_file(file):
    """Ensure uploaded attachment/deliverable has an allowed extension and is <= 10 MB."""
    ext = os.path.splitext(file.name)[1].lower()
    if ext not in ALLOWED_DOCUMENT_EXTENSIONS:
        raise ValidationError(
            f"Unsupported file type '{ext}'. Allowed types: "
            f"{', '.join(sorted(ALLOWED_DOCUMENT_EXTENSIONS))}."
        )
    if file.size > MAX_DOCUMENT_SIZE_MB * 1024 * 1024:
        raise ValidationError(f"File size must not exceed {MAX_DOCUMENT_SIZE_MB} MB.")
