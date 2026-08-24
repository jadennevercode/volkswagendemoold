"""The in-memory database, seeded once at import.

PRD §11.1 explicitly allows in-memory storage for the demo. A single object owns
the data so that `reset()` can swap the contents without any repository holding a
stale reference — a plain module-level rebind would leave the repos pointing at
the previous generation.

Only the repository layer mutates what lives in here.
"""

from __future__ import annotations

from app.domain.models import OperationLog, OrderRecord, PaymentRecord, VehicleTrackingNode
from app.seed.generator import Dataset, build_dataset


class InMemoryStore:
    """Holds the seeded data set and the indexes the repositories query."""

    def __init__(self, dataset: Dataset) -> None:
        self._install(dataset)

    def _install(self, dataset: Dataset) -> None:
        self._dataset = dataset
        self._by_order_no: dict[str, OrderRecord] = {
            order.order_no: order for order in dataset.orders
        }

    @property
    def orders(self) -> list[OrderRecord]:
        return self._dataset.orders

    def order_by_no(self, order_no: str) -> OrderRecord | None:
        return self._by_order_no.get(order_no)

    def payments(self, order_id: str) -> list[PaymentRecord]:
        return self._dataset.payments.get(order_id, [])

    def logs(self, order_id: str) -> list[OperationLog]:
        return self._dataset.logs.setdefault(order_id, [])

    def tracking(self, order_id: str) -> list[VehicleTrackingNode]:
        return self._dataset.tracking.get(order_id, [])

    def reset(self) -> None:
        """Rebuild from the fixed seed. Tests only — endpoints mutate this data."""
        self._install(build_dataset())


STORE = InMemoryStore(build_dataset())
