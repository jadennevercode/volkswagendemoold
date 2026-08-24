"""Data masking (PRD §7.3).

The masked form is computed once, at write time, and stored alongside the raw
value. Nothing that renders an order has to remember to call a mask function,
which is the usual way a raw phone number escapes.

Masking is region-aware: `138****6721` is right for an 11-digit mainland number
and wrong for an 8-digit Singapore one, so each dialling prefix declares how many
leading and trailing digits stay visible.
"""

from __future__ import annotations

from dataclasses import dataclass

MASK_CHAR = "*"
# A minimum so a short number never renders as `812*4567`, which reads like a
# formatting bug rather than deliberate masking.
MIN_MASK_LENGTH = 3


@dataclass(frozen=True)
class MaskSpec:
    lead: int
    tail: int


# Keyed by international dialling prefix; "" is the bare mainland-China form.
PHONE_MASK_SPECS: dict[str, MaskSpec] = {
    "": MaskSpec(lead=3, tail=4),      # 13812346721 -> 138****6721 (PRD §7.3)
    "+65": MaskSpec(lead=1, tail=4),   # +65 9123 4567 -> +65 9***4567
    "+49": MaskSpec(lead=3, tail=4),   # +49 151 2345678 -> +49 151***5678
    "+61": MaskSpec(lead=3, tail=3),   # +61 412 345 678 -> +61 412***678
}

# National ID: 310115199204261234 -> 310***********1234 (PRD §7.3).
IDENTIFIER_MASK_SPEC = MaskSpec(lead=3, tail=4)


def _split_dialling_prefix(raw: str) -> tuple[str, str]:
    """Return `(prefix, national_part)` for a stored phone number."""
    if not raw.startswith("+"):
        return "", raw
    prefix, _, rest = raw.partition(" ")
    return prefix, rest


def _mask_core(value: str, spec: MaskSpec) -> str:
    """Mask the middle of `value`, keeping `spec.lead` head and `spec.tail` tail."""
    visible = spec.lead + spec.tail
    if len(value) <= visible:
        # Too short to keep both ends — keep the tail only, which is what the
        # UI actually needs (`phoneTail` reads the last four characters).
        keep = min(spec.tail, max(len(value) - 1, 1))
        return MASK_CHAR * MIN_MASK_LENGTH + value[-keep:]
    hidden = max(len(value) - visible, MIN_MASK_LENGTH)
    return f"{value[: spec.lead]}{MASK_CHAR * hidden}{value[-spec.tail :]}"


def mask_phone(raw: str) -> str:
    """`+49 151 2345678` -> `+49 151***5678`; `13812346721` -> `138****6721`."""
    prefix, national = _split_dialling_prefix(raw)
    digits = "".join(char for char in national if char.isdigit())
    spec = PHONE_MASK_SPECS.get(prefix, PHONE_MASK_SPECS[""])
    masked = _mask_core(digits, spec)
    return f"{prefix} {masked}" if prefix else masked


def mask_identifier(raw: str) -> str:
    """`310115199204261234` -> `310***********1234`."""
    return _mask_core(raw, IDENTIFIER_MASK_SPEC)
