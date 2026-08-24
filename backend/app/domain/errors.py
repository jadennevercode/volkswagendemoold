"""Domain errors that map straight onto the API error envelope.

DEMO-CONTRACT §4.4 fixes the wire shape as
`{"error": {"code": ..., "message": ...}}` with an appropriate HTTP status, and
the UI turns those into toasts. Raising a typed error from the service layer
keeps the status/code pairing in one table instead of scattered across routers.
"""

from __future__ import annotations

from http import HTTPStatus


class ApiError(Exception):
    """Base class for anything that should reach the client as an error body."""

    status_code: int = HTTPStatus.BAD_REQUEST
    code: str = "UNEXPECTED_ERROR"

    def __init__(self, message: str) -> None:
        super().__init__(message)
        self.message = message


class OrderNotFound(ApiError):
    """Also returned for orders outside the caller's scope — see order_repo."""

    status_code = HTTPStatus.NOT_FOUND
    code = "ORDER_NOT_FOUND"


class PermissionDenied(ApiError):
    status_code = HTTPStatus.FORBIDDEN
    code = "PERMISSION_DENIED"


class OrderLockedForEdit(ApiError):
    """PRD §7.2 R5 — delivered, completed and cancelled orders are read-only."""

    status_code = HTTPStatus.CONFLICT
    code = "ORDER_LOCKED_FOR_EDIT"


class ValidationFailed(ApiError):
    status_code = HTTPStatus.UNPROCESSABLE_ENTITY
    code = "VALIDATION_ERROR"


class UnknownRole(ApiError):
    status_code = HTTPStatus.BAD_REQUEST
    code = "UNKNOWN_ROLE"
