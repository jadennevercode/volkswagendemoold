"""Reference data for the demo: stores, vehicles, staff and regional name pools.

Everything here is fictional but plausible. PRD §4.3 forbids obviously fake data
("Test Customer 001"), so customer names are drawn from a pool that matches the
store's region — Shanghai orders get Chinese names, Munich orders German ones,
Sydney Australian ones. A German customer buying in Shanghai is possible in real
life but reads as noise in a five-minute demo, so the pools stay regional.

Prices are held once in EUR and converted per store currency, rather than
maintaining 8 models × 4 currencies of hand-written numbers that drift apart.
"""

from __future__ import annotations

from dataclasses import dataclass

# --- Currency ---------------------------------------------------------------
# Indicative rates against EUR; rounded to the nearest PRICE_ROUNDING so list
# prices look like sticker prices rather than conversion output.
CURRENCY_RATES: dict[str, float] = {"EUR": 1.0, "CNY": 7.85, "SGD": 1.46, "AUD": 1.67}
PRICE_ROUNDING = 100


def convert_price(base_eur: float, currency: str) -> float:
    """Convert an EUR reference price into a store's currency, rounded to look real."""
    rate = CURRENCY_RATES[currency]
    return float(round(base_eur * rate / PRICE_ROUNDING) * PRICE_ROUNDING)


# --- Stores -----------------------------------------------------------------


@dataclass(frozen=True)
class StoreDef:
    store_id: str
    name: str
    region: str
    city: str
    # Display metadata only — see the V1.0-LIMITATION note in domain/models.py.
    timezone_label: str
    currency: str
    locale: str
    license_plate_city: str


STORES: tuple[StoreDef, ...] = (
    StoreDef("ST-SHA-01", "Shanghai Pudong Delivery Center", "APAC East", "Shanghai", "GMT+8", "CNY", "CN", "Shanghai"),
    StoreDef("ST-SZX-01", "Shenzhen Nanshan Delivery Center", "APAC South", "Shenzhen", "GMT+8", "CNY", "CN", "Shenzhen"),
    StoreDef("ST-SIN-01", "Singapore East Coast Delivery Center", "APAC South", "Singapore", "GMT+8", "SGD", "SG", "Singapore"),
    StoreDef("ST-MUC-01", "Munich Sendling Delivery Center", "EMEA Central", "Munich", "GMT+1", "EUR", "DE", "Munich"),
    StoreDef("ST-HAM-01", "Hamburg Nord Delivery Center", "EMEA North", "Hamburg", "GMT+1", "EUR", "DE", "Hamburg"),
    StoreDef("ST-SYD-01", "Sydney Alexandria Delivery Center", "APAC Pacific", "Sydney", "GMT+10", "AUD", "AU", "Sydney"),
)

STORES_BY_ID: dict[str, StoreDef] = {store.store_id: store for store in STORES}

# --- Vehicles ---------------------------------------------------------------


@dataclass(frozen=True)
class ColorDef:
    name: str
    hex: str


@dataclass(frozen=True)
class PackageDef:
    code: str
    name: str
    base_price_eur: float


@dataclass(frozen=True)
class ModelDef:
    model_code: str
    model_name: str
    base_price_eur: float
    configurations: tuple[str, ...]
    exterior_colors: tuple[ColorDef, ...]
    interior_colors: tuple[ColorDef, ...]
    wheel_options: tuple[str, ...]
    packages: tuple[PackageDef, ...]


_GLACIER = ColorDef("Glacier White", "#F2F4F7")
_OBSIDIAN = ColorDef("Obsidian Black", "#0B0D10")
_MOONSTONE = ColorDef("Moonstone Silver", "#B9C0C8")
_ATLANTIC = ColorDef("Atlantic Blue", "#1B3A6B")
_SIENNA = ColorDef("Sienna Red", "#8E1B22")
_SAGE = ColorDef("Sage Green", "#6E7A5E")
_DUNE = ColorDef("Dune Beige", "#C8B79B")
_STORM = ColorDef("Storm Grey", "#5A6068")

_TITANIUM = ColorDef("Titanium Black", "#1C1D20")
_CERAMIQUE = ColorDef("Ceramique Grey", "#C9C6BE")
_MISTRAL = ColorDef("Mistral Brown", "#4A3527")
_IVORY = ColorDef("Ivory White", "#E8E3D8")

_COMMON_PACKAGES: tuple[PackageDef, ...] = (
    PackageDef("PKG-COMF", "Comfort Package", 1850),
    PackageDef("PKG-ADAS", "Driver Assistance Plus", 2400),
    PackageDef("PKG-SOUND", "Premium Sound System", 990),
    PackageDef("PKG-PANO", "Panoramic Glass Roof", 1450),
    PackageDef("PKG-WNTR", "Winter Package", 620),
    PackageDef("PKG-TOW", "Towing Preparation", 780),
)

_TOURING_EXTERIORS = (_GLACIER, _OBSIDIAN, _MOONSTONE, _ATLANTIC, _SAGE, _STORM)
_SPORT_EXTERIORS = (_OBSIDIAN, _SIENNA, _MOONSTONE, _ATLANTIC, _GLACIER)
_URBAN_EXTERIORS = (_GLACIER, _DUNE, _SAGE, _MOONSTONE, _STORM)

MODELS: tuple[ModelDef, ...] = (
    ModelDef("XC7-LR", "XC-7 Long Range", 52900, ("Comfort", "Style", "Launch Edition"),
             _TOURING_EXTERIORS, (_TITANIUM, _CERAMIQUE, _MISTRAL), ('19" Nivelles', '20" Estoril'), _COMMON_PACKAGES),
    ModelDef("XC7-PA", "XC-7 Performance AWD", 61400, ("Style", "Launch Edition", "Black Edition"),
             _SPORT_EXTERIORS, (_TITANIUM, _CERAMIQUE), ('20" Estoril', '21" Sonoma Diamond-Cut'), _COMMON_PACKAGES),
    ModelDef("XD3-PA", "XD-3 Performance AWD", 47800, ("Style", "Black Edition"),
             _SPORT_EXTERIORS, (_TITANIUM, _MISTRAL), ('19" Nivelles', '20" Estoril'), _COMMON_PACKAGES),
    ModelDef("XD3-ST", "XD-3 Standard", 39600, ("Essential", "Comfort"),
             _TOURING_EXTERIORS, (_TITANIUM, _CERAMIQUE), ('18" Aero Turbine', '19" Nivelles'), _COMMON_PACKAGES),
    ModelDef("XE5-EX", "XE-5 Executive", 68500, ("Business", "Business Plus"),
             _TOURING_EXTERIORS, (_TITANIUM, _MISTRAL, _IVORY), ('19" Nivelles', '20" Estoril'), _COMMON_PACKAGES),
    ModelDef("XE5-EP", "XE-5 Executive Plus", 76900, ("Business Plus", "Signature"),
             _TOURING_EXTERIORS, (_MISTRAL, _IVORY, _CERAMIQUE), ('20" Estoril', '21" Sonoma Diamond-Cut'), _COMMON_PACKAGES),
    ModelDef("VT2-UR", "VT-2 Urban", 31200, ("Essential", "Comfort"),
             _URBAN_EXTERIORS, (_TITANIUM, _CERAMIQUE), ('17" Vento', '18" Aero Turbine'), _COMMON_PACKAGES),
    ModelDef("VT2-UP", "VT-2 Urban Pro", 35700, ("Comfort", "Style"),
             _URBAN_EXTERIORS, (_TITANIUM, _CERAMIQUE, _IVORY), ('18" Aero Turbine', '19" Nivelles'), _COMMON_PACKAGES),
)

MODELS_BY_CODE: dict[str, ModelDef] = {model.model_code: model for model in MODELS}

# --- Staff ------------------------------------------------------------------


@dataclass(frozen=True)
class StaffDef:
    staff_id: str
    name: str
    store_id: str


# 7 delivery advisors over 6 stores: Shanghai carries two so that the default
# persona can own 72 orders without that store looking implausibly busy for one
# person (DEMO-CONTRACT §3.3).
DELIVERY_ADVISORS: tuple[StaffDef, ...] = (
    StaffDef("U-DA-1001", "Zhang Li", "ST-SHA-01"),
    StaffDef("U-DA-1002", "Chen Yuwen", "ST-SHA-01"),
    StaffDef("U-DA-1003", "Guo Mingxuan", "ST-SZX-01"),
    StaffDef("U-DA-1004", "Priscilla Tan", "ST-SIN-01"),
    StaffDef("U-DA-1005", "Stefan Kohler", "ST-MUC-01"),
    StaffDef("U-DA-1006", "Annika Vogt", "ST-HAM-01"),
    StaffDef("U-DA-1007", "Nathan Whitfield", "ST-SYD-01"),
)

SALES_CONSULTANTS: tuple[StaffDef, ...] = (
    StaffDef("U-SC-2001", "Wu Jiaming", "ST-SHA-01"),
    StaffDef("U-SC-2002", "Liang Ruoxi", "ST-SZX-01"),
    StaffDef("U-SC-2003", "Marcus Tay", "ST-SIN-01"),
    StaffDef("U-SC-2004", "Jonas Brenner", "ST-MUC-01"),
    StaffDef("U-SC-2005", "Katrin Hoffstedt", "ST-HAM-01"),
    StaffDef("U-SC-2006", "Ellie Marsden", "ST-SYD-01"),
)

DEFAULT_ADVISOR_NAME = "Zhang Li"
DEFAULT_ADVISOR_STORE = "ST-SHA-01"

# --- Customer name pools, by store locale -----------------------------------

CUSTOMER_NAMES: dict[str, tuple[str, ...]] = {
    "CN": (
        "Wang Zihan", "Li Xiuying", "Chen Jiahao", "Zhao Mengqi", "Liu Yanting",
        "Huang Bowen", "Zhou Xinyi", "Xu Zhengrong", "Sun Peiqi", "Ma Tianyou",
        "He Jingwen", "Deng Shuhang", "Cao Yuxuan", "Feng Lanxin", "Tang Weiqi",
        "Shen Ruoyu", "Luo Chenxi", "Jiang Haoran", "Yu Wanting", "Qian Zhiyuan",
        "Peng Sicheng", "Cui Yaqin", "Fang Junhui", "Xie Lingfei",
    ),
    "SG": (
        "Tan Wei Ming", "Nurul Aisyah Binte Rahim", "Rajesh Kumar", "Lim Hui Shan",
        "Muhammad Faizal", "Goh Jia Yi", "Devika Menon", "Ong Kai Xuan",
        "Siti Nadhirah", "Ramesh Pillai", "Chua Mei Ling", "Aaron Sim Wen Jie",
        "Yeo Shu Fen", "Arjun Balakrishnan", "Koh Zhi Hao", "Farhana Ismail",
    ),
    "DE": (
        "Lukas Brandt", "Anja Vogel", "Maximilian Ritter", "Sophie Neumann",
        "Jonas Fischer", "Lena Hartmann", "Tobias Krüger", "Miriam Seidel",
        "Fabian Lorenz", "Charlotte Böhm", "Sebastian Reuter", "Ines Wagner",
        "Philipp Osterhagen", "Nadine Kellermann", "Moritz Engelhardt",
        "Clara Steinbach", "Dominik Achterberg", "Franziska Mohr",
    ),
    "AU": (
        "Ethan Kavanagh", "Chloe Whitmore", "Liam Petersen", "Isla Carmichael",
        "Declan O'Rourke", "Harper Lindqvist", "Noah Brindle", "Ruby Fairweather",
        "Jasper Callaghan", "Matilda Renshaw", "Angus Thornbury", "Zara Hollis",
        "Callum Devereux", "Ivy Ashcombe", "Riley Mainwaring", "Tessa Blackwood",
    ),
}

CORPORATE_NAMES: dict[str, tuple[str, ...]] = {
    "CN": ("Yuanhe Logistics Co., Ltd.", "Hongtu Technology Group", "Jinmao Property Services"),
    "SG": ("Meridian Marine Pte Ltd", "Straits Analytics Pte Ltd", "Keppel Ridge Holdings"),
    "DE": ("Nordlicht Bau GmbH", "Steinweg Maschinenbau AG", "Auerbach Logistik GmbH"),
    "AU": ("Kestrel Civil Pty Ltd", "Barwon Freight Services", "Highfield Agritech Pty Ltd"),
}

# --- Regional detail --------------------------------------------------------

PHONE_PREFIXES: dict[str, tuple[str, ...]] = {
    "CN": ("138", "139", "136", "159", "186", "177", "152", "183"),
    "SG": ("8", "9"),
    "DE": ("151", "160", "170", "176", "175"),
    "AU": ("412", "423", "438", "451", "467"),
}

INSURANCE_PROVIDERS: dict[str, tuple[str, ...]] = {
    "CN": ("Ping An", "PICC", "China Pacific Insurance"),
    "SG": ("NTUC Income", "AIG Singapore", "Great Eastern General"),
    "DE": ("Allianz", "HUK-COBURG", "AXA Deutschland"),
    "AU": ("NRMA Insurance", "Allianz Australia", "Youi"),
}

FINANCE_PLANS: dict[str, tuple[str, ...]] = {
    "CN": ("FIN-CN-36A", "FIN-CN-48B", "FIN-CN-60C"),
    "SG": ("FIN-SG-60A", "FIN-SG-84B"),
    "DE": ("FIN-DE-36A", "FIN-DE-48B", "FIN-DE-60C"),
    "AU": ("FIN-AU-48A", "FIN-AU-60B"),
}

LOGISTICS_HUBS: dict[str, tuple[str, ...]] = {
    "ST-SHA-01": ("Shanghai Anting Vehicle Yard", "Kunshan Distribution Hub"),
    "ST-SZX-01": ("Guangzhou Distribution Hub", "Dongguan Transfer Yard"),
    "ST-SIN-01": ("Jurong Port Vehicle Terminal", "Tuas Vehicle Compound"),
    "ST-MUC-01": ("Ingolstadt Rail Terminal", "Munich Freight Yard"),
    "ST-HAM-01": ("Bremerhaven Vehicle Terminal", "Hamburg Waltershof Compound"),
    "ST-SYD-01": ("Port Kembla Vehicle Terminal", "Sydney Alexandria Compound"),
}

PAYMENT_CHANNELS: dict[str, tuple[str, ...]] = {
    "CN": ("Alipay", "WeChat Pay", "Bank Transfer", "UnionPay"),
    "SG": ("PayNow", "Bank Transfer", "Credit Card"),
    "DE": ("SEPA Transfer", "Credit Card", "EC-Karte"),
    "AU": ("BPAY", "Bank Transfer", "Credit Card"),
}

# Deposit is a flat regional amount rather than a percentage — that is how the
# stores actually quote it, and it keeps the payment table readable.
DEPOSIT_AMOUNTS: dict[str, float] = {"CNY": 20000.0, "EUR": 2500.0, "SGD": 4000.0, "AUD": 4000.0}

PLANT_LOCATIONS: dict[str, str] = {
    "CN": "Anting Assembly Plant",
    "SG": "Anting Assembly Plant",
    "DE": "Emden Assembly Plant",
    "AU": "Emden Assembly Plant",
}
