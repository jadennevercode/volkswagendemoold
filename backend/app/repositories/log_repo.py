"""Operation-log repository.

PRD §9 requires audit records to be retained and never edited or deleted, so this
repository exposes append and read only — there is deliberately no update or
delete method to call by accident.
"""

from __future__ import annotations

from app.domain.models import OperationLog
from app.repositories.store import STORE, InMemoryStore


class LogRepository:
    def __init__(self, store: InMemoryStore = STORE) -> None:
        self._store = store

    def for_order(self, order_id: str) -> list[OperationLog]:
        """Newest first — the order of the detail page's log tab (PRD §5.2.4)."""
        return sorted(self._store.logs(order_id), key=lambda log: log.operated_at, reverse=True)

    def append(self, log: OperationLog) -> None:
        self._store.logs(log.order_id).append(log)

    def next_sequence(self, order_id: str) -> int:
        """1-based position of the next entry, used to build a stable log id."""
        return len(self._store.logs(order_id)) + 1


log_repository = LogRepository()
