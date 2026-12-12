"""Kayıtlı muayene bulgularını tanımlı kurallarla karşılaştırır."""

STATUS_LABELS = {
    "mevcut": "Mevcut",
    "yok": "Yok",
    "bilinmiyor": "Bilinmiyor",
}


def evaluate_condition(condition, findings, catalog):
    if "conditions" not in condition:
        code = condition["field"]
        name = catalog[code]["name"]
        value = findings.get(code)

        if value is None or value == "bilinmiyor":
            return None, [], [name]

        if "between" in condition:
            low, high = condition["between"]
            matched = type(value) is int and low <= value <= high
        else:
            matched = value == condition["equals"]

        evidence = [f"{name} ({STATUS_LABELS.get(value, value)})"] if matched else []
        return matched, evidence, []

    results = [
        evaluate_condition(item, findings, catalog)
        for item in condition["conditions"]
    ]
    required = condition["minimum"]
    match_count = sum(status is True for status, _, _ in results)
    unknown_count = sum(status is None for status, _, _ in results)

    if match_count >= required:
        evidence = [item for _, items, _ in results for item in items]
        return True, list(dict.fromkeys(evidence)), []

    if match_count + unknown_count < required:
        return False, [], []

    missing = [item for _, _, items in results for item in items]
    return None, [], list(dict.fromkeys(missing))


def evaluate_rules(rules, findings, catalog, age):
    applicable = [
        rule
        for rule in rules
        if rule.get("min_age", 0) <= age <= rule.get("max_age", age)
    ]
    if not applicable:
        return {"status": "out_of_scope", "items": []}

    items = []
    for rule in applicable:
        if not any(
            findings.get(code) not in (None, "bilinmiyor")
            for code in rule["triggers"]
        ):
            continue

        matched, evidence, missing = evaluate_condition(
            rule["condition"], findings, catalog
        )
        if matched is True:
            status = "matched"
        elif matched is None:
            status = "insufficient"
        else:
            status = "not_matched"

        items.append({
            "code": rule["code"],
            "title": rule["title"],
            "status": status,
            "evidence": evidence,
            "missing": missing,
            "source": rule["source"],
            "note": rule["note"],
        })

    if any(item["status"] == "matched" for item in items):
        status = "matched"
    elif not items or any(item["status"] == "insufficient" for item in items):
        status = "insufficient"
    else:
        status = "no_match"

    return {"status": status, "items": items}