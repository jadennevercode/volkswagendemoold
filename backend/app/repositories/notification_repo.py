"""Append-only delivery-notification records and accepted-change idempotency."""

from __future__ import annotations

from app.domain.models import NotificationRecord
from app.repositories.store import STORE, InMemoryStore


class NotificationRepository:
    def __init__(self, store: InMemoryStore = STORE) -> None:
        self._store = store

    def for_order(self, order_id: str) -> list[NotificationRecord]:
        return sorted(
            self._store.notifications(order_id),
            key=lambda record: record.sent_at,
            reverse=True,
        )

    def was_processed(self, change_id: str) -> bool:
        return change_id in self._store.processed_notification_changes

    def append_delivery(self, change_id: str, records: list[NotificationRecord]) -> None:
        with self._store.notification_lock:
            if self.was_processed(change_id):
                return
            for record in records:
                self._store.notifications(record.order_id).append(record)
            self._store.processed_notification_changes.add(change_id)


notification_repository = NotificationRepository()
