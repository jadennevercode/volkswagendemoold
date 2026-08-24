"""PRD §7.3 — masking is region-aware and never round-trips to the raw value."""

from __future__ import annotations

import pytest

from app.domain.enums import OrderStatus, QuickFilter, RoleCode, options
from app.services.masking import mask_identifier, mask_phone


@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        ("13812346721", "138****6721"),          # PRD §7.3, verbatim
        ("+65 9123 4567", "+65 9***4567"),
        ("+49 151 2345678", "+49 151***5678"),
        ("+61 412 345 678", "+61 412***678"),
    ],
)
def test_phone_masking_is_region_appropriate(raw, expected):
    assert mask_phone(raw) == expected


def test_identifier_masking_matches_the_documented_shape():
    assert mask_identifier("310115199204261234") == "310***********1234"


def test_short_identifiers_still_lose_their_head():
    masked = mask_identifier("A12345")
    assert masked.startswith("***")
    assert masked.endswith("2345")


def test_masking_never_leaks_the_middle_of_the_value():
    raw = "13812346721"
    assert "1234" not in mask_phone(raw)


def test_enum_options_render_code_and_label_pairs():
    rendered = options(OrderStatus)
    assert {"code": "READY_FOR_DELIVERY", "label": "Ready for Delivery"} in rendered
    assert len(rendered) == len(OrderStatus)


def test_quick_filter_codes_stay_snake_case_on_the_wire():
    assert [member.value for member in QuickFilter] == [
        "all",
        "pending_delivery",
        "this_week",
        "overdue",
        "mine",
    ]


def test_every_role_has_a_display_label():
    assert all(role.label and role.label != role.value for role in RoleCode)
