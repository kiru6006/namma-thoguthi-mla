from __future__ import annotations

import re
from typing import Any

RULES = [
    ("DRINKING_WATER", "TWAD", "P1", ["குடிநீர்", "water", "borewell", "pipeline", "குழாய்"]),
    ("ELECTRICITY", "TANGEDCO", "P0", ["மின்கம்பி", "live wire", "transformer", "மின்சாரம்", "power"]),
    ("ROADS", "HIGHWAYS", "P2", ["சாலை", "road", "bridge", "pothole", "பாலம்"]),
    ("HEALTHCARE", "HEALTH", "P1", ["மருத்துவ", "phc", "hospital", "பாம்பு", "medicine"]),
    ("EDUCATION", "EDUCATION", "P2", ["பள்ளி", "school", "teacher", "classroom"]),
    ("FOREST_WILDLIFE", "FOREST", "P1", ["யானை", "elephant", "forest", "wildlife"]),
]


def redact_pii(text: str) -> tuple[str, bool]:
    redacted, n1 = re.subn(r"\b(\+91[\s-]?)?[6-9]\d{9}\b", "[REDACTED_MOBILE]", text)
    redacted, n2 = re.subn(r"\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b", "[REDACTED_ID]", redacted)
    return redacted, (n1 + n2) > 0


def triage_complaint(text: str) -> dict[str, Any]:
    lower = text.lower()
    category, dept, priority, confidence = "PUBLIC_INFRA", "DRDA", "P2", 0.75
    for cat, d, prio, kws in RULES:
        if any(k in lower for k in kws):
            category, dept, priority, confidence = cat, d, prio, 0.94
            break
    redacted, pii_found = redact_pii(text)
    return {
        "category_code": category,
        "recommended_dept": dept,
        "priority": priority,
        "confidence": confidence,
        "pii_detected": pii_found,
        "public_redacted_text": redacted,
        "needs_human_jurisdiction_check": category in ("ROADS", "DRINKING_WATER"),
    }
