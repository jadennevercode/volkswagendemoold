"""Deterministic local substitute for the external Notification Service."""

from __future__ import annotations

from datetime import datetime

from app.domain.models import DeliveryWindow, NotificationRecord, OrderRecord

CHANNELS = ("EMAIL", "SMS")


class NotificationServiceSimulator:
    """Return stable per-channel results without Kafka, vendors, or retries."""

    def deliver_window_change(
        self,
        order: OrderRecord,
        change_id: str,
        previous: DeliveryWindow,
        current: DeliveryWindow,
        sent_at: str,
    ) -> list[NotificationRecord]:
        content = (
            f"Order {order.order_no} delivery window changed from "
            f"{previous.start_at}–{previous.end_at} ({previous.store_timezone}) to "
            f"{current.start_at}–{current.end_at} ({current.store_timezone})."
        )
        retained_until = _plus_three_years(sent_at)
        return [
            NotificationRecord(
                record_id=f"NOTIF-{change_id}-{index}",
                order_id=order.order_id,
                change_id=change_id,
                channel=channel,
                sent_at=sent_at,
                content=content,
                retained_until=retained_until,
            )
            for index, channel in enumerate(CHANNELS, start=1)
        ]


def _plus_three_years(timestamp: str) -> str:
    instant = datetime.fromisoformat(timestamp.replace("Z", "+00:00"))
    try:
        retained = instant.replace(year=instant.year + 3)
    except ValueError:
        retained = instant.replace(year=instant.year + 3, day=28)
    return retained.isoformat().replace("+00:00", "Z")


notification_service = NotificationServiceSimulator()
