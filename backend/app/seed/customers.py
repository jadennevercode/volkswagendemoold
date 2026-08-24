"""Customer identity generation, region by region.

Phone and identity-document formats follow the store's market so that the masking
rules in `services/masking.py` produce something a local would recognise. A
Munich order carrying a mainland-China mobile number would undercut the whole
point of the multi-region data set.
"""

from __future__ import annotations

from dataclasses import dataclass
from random import Random

from app.domain.enums import CustomerIdType, OrderType
from app.seed.catalog import CORPORATE_NAMES, CUSTOMER_NAMES, PHONE_PREFIXES, StoreDef
from app.services.masking import mask_identifier, mask_phone

BUSINESS_ORDER_TYPES = frozenset({OrderType.CORPORATE, OrderType.KEY_ACCOUNT})

# Australia has no civil national ID card, so passports are the norm there;
# elsewhere the local ID document is what a dealer actually photocopies.
INDIVIDUAL_ID_TYPES: dict[str, CustomerIdType] = {
    "CN": CustomerIdType.ID_CARD,
    "SG": CustomerIdType.ID_CARD,
    "DE": CustomerIdType.ID_CARD,
    "AU": CustomerIdType.PASSPORT,
}

_CN_ID_PREFIXES = ("310115", "310104", "440305", "440304")
_SG_NRIC_SUFFIX = "ABCDEFGHIZJ"
_DE_ID_LETTERS = "LTCFGHJK"


@dataclass(frozen=True)
class CustomerFacts:
    customer_id: str
    name: str
    phone: str
    phone_masked: str
    id_type: CustomerIdType
    id_no: str
    id_masked: str


def _phone(store: StoreDef, rng: Random) -> str:
    prefix = rng.choice(PHONE_PREFIXES[store.locale])
    if store.locale == "CN":
        return f"{prefix}{rng.randint(0, 99_999_999):08d}"
    if store.locale == "SG":
        body = f"{rng.randint(0, 9_999_999):07d}"
        return f"+65 {prefix}{body[:3]} {body[3:]}"
    if store.locale == "DE":
        return f"+49 {prefix} {rng.randint(0, 9_999_999):07d}"
    body = f"{rng.randint(0, 999_999):06d}"
    return f"+61 {prefix} {body[:3]} {body[3:]}"


def _individual_id(store: StoreDef, rng: Random) -> str:
    if store.locale == "CN":
        birth = f"19{rng.randint(62, 99):02d}{rng.randint(1, 12):02d}{rng.randint(1, 28):02d}"
        return f"{rng.choice(_CN_ID_PREFIXES)}{birth}{rng.randint(0, 9999):04d}"
    if store.locale == "SG":
        return f"S{rng.randint(0, 9_999_999):07d}{rng.choice(_SG_NRIC_SUFFIX)}"
    if store.locale == "DE":
        return f"{rng.choice(_DE_ID_LETTERS)}{rng.randint(0, 99):02d}{rng.choice(_DE_ID_LETTERS)}{rng.randint(0, 99999):05d}"
    return f"PA{rng.randint(0, 9_999_999):07d}"


def _business_id(store: StoreDef, rng: Random) -> str:
    if store.locale == "CN":
        return f"91{rng.choice(_CN_ID_PREFIXES)}MA{rng.randint(0, 999999):06d}X{rng.randint(0, 9)}"
    if store.locale == "SG":
        return f"UEN{rng.randint(200000, 202599)}{rng.randint(0, 99999):05d}K"
    if store.locale == "DE":
        return f"HRB{rng.randint(10000, 999999):06d}DE{rng.randint(100, 999)}"
    return f"ACN{rng.randint(100, 999)}{rng.randint(100, 999)}{rng.randint(100, 999)}"


def build_customer(store: StoreDef, order_type: OrderType, rng: Random) -> CustomerFacts:
    is_business = order_type in BUSINESS_ORDER_TYPES
    if is_business:
        name = rng.choice(CORPORATE_NAMES[store.locale])
        id_type = CustomerIdType.BUSINESS_LICENSE
        id_no = _business_id(store, rng)
    else:
        name = rng.choice(CUSTOMER_NAMES[store.locale])
        id_type = INDIVIDUAL_ID_TYPES[store.locale]
        id_no = _individual_id(store, rng)

    phone = _phone(store, rng)
    return CustomerFacts(
        customer_id=f"C-{rng.randint(0, 999_999):06d}",
        name=name,
        phone=phone,
        phone_masked=mask_phone(phone),
        id_type=id_type,
        id_no=id_no,
        id_masked=mask_identifier(id_no),
    )
