from typing import TypeVar

from fastapi import HTTPException, status

T = TypeVar("T")


def _validate_param(param: T, msg: str) -> T:
    """Validate a parameter, raising 404 if it is empty or missing."""
    is_invalid = (
        param is None
        or param is False
        or (isinstance(param, str) and param.strip() == "")
        or (isinstance(param, (int, float)) and (param <= 0 or param != param))
        or (
            isinstance(param, list)
            and (len(param) == 0 or all(item is None for item in param))
        )
        or (
            isinstance(param, dict)
            and (
                len(param) == 0
                or all(value is None for value in param.values())
            )
        )
    )
    if is_invalid:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"status": False, "message": msg},
        )
    return param


def _expect_conflict_check(condition: object, message: str) -> None:
    """Raise 409 when the provided condition is truthy."""
    if condition:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail={"status": False, "message": message},
        )
