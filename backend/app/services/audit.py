"""Audit trail writing (PRD §5.2.4, §7.3, §9).

Every audited action funnels through `record()` so that operator, IP, timestamp
and log-id formatting can never diverge between call sites.

Timestamps are pinned to `DEMO_TODAY` rather than the wall clock: the seed data
lives in August 2026, and a log line dated to the machine's real clock would sit
in the wrong place in a "newest first" list. The time-of-day counter starts after
the seed's 09:00–19:00 working window so a freshly written entry always appears
at the top, deterministically, without depending on when the demo is run.
"""

from __future__ import annotations

from itertools import count

from app.domain.enums import OperationType
from app.domain.identity import Identity
from app.domain.models import OperationLog, OrderRecord
from app.repositories.log_repo import LogRepository, log_repository
from app.seed.lifecycle import DEMO_TODAY

AUDIT_START_HOUR = 20
SECONDS_PER_HOUR = 3600
SECONDS_PER_MINUTE = 60

_tick = count()


def reset_clock() -> None:
    """Restart the audit clock. Tests only, alongside `InMemoryStore.reset()`."""
    global _tick
    _tick = count()


def _timestamp() -> str:
    elapsed = next(_tick)
    hour = AUDIT_START_HOUR + elapsed // SECONDS_PER_HOUR
    minute = (elapsed // SECONDS_PER_MINUTE) % SECONDS_PER_MINUTE
    second = elapsed % SECONDS_PER_MINUTE
    return f"{DEMO_TODAY}T{hour:02d}:{minute:02d}:{second:02d}"


def record(
    order: OrderRecord,
    identity: Identity,
    operation: OperationType,
    *,
    field_name: str | None = None,
    old_value: str | None = None,
    new_value: str | None = None,
    remark: str | None = None,
    repository: LogRepository = log_repository,
) -> OperationLog:
    """Append one immutable audit entry and return it."""
    sequence = repository.next_sequence(order.order_id)
    log = OperationLog(
        log_id=f"LOG-{order.order_no.rsplit('-', 1)[-1]}-{sequence:02d}",
        order_id=order.order_id,
        operator_id=identity.user_id,
        operator_name=identity.name,
        operator_role=identity.role.value,
        operation_type=operation.value,
        field_name=field_name,
        old_value=old_value,
        new_value=new_value,
        remark=remark,
        operated_at=_timestamp(),
        ip=identity.ip,
    )
    repository.append(log)
    return log
