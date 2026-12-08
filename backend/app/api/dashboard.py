"""`/api/dashboard` — the delivery-appointment dashboard (WI-002 API-1).

Read-only: the only method is GET, and nothing is written (criterion 5.1).
"""

from __future__ import annotations

from fastapi import APIRouter

from app.api.deps import CurrentIdentity
from app.services.delivery_dashboard import DeliveryAppointmentDashboard, delivery_dashboard_service

router = APIRouter(prefix="/dashboard")


@router.get("/delivery-appointments", response_model=DeliveryAppointmentDashboard)
def delivery_appointments(identity: CurrentIdentity) -> DeliveryAppointmentDashboard:
    return delivery_dashboard_service.summary(identity)
