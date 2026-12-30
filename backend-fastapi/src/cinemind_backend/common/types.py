from typing import Literal

CommonStatus = Literal["active", "disabled", "deleted"]

STATUS_ACTIVE: CommonStatus = "active"
STATUS_DISABLED: CommonStatus = "disabled"
STATUS_DELETED: CommonStatus = "deleted"
STATUS_VALUES = (STATUS_ACTIVE, STATUS_DISABLED, STATUS_DELETED)
INACTIVE_STATUSES = (STATUS_DISABLED, STATUS_DELETED)
