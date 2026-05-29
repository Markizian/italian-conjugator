from bs4 import BeautifulSoup


def clean_text(text: str) -> str:
    return " ".join(text.split())


def parse_form(line: str) -> dict:
    # "io sono" -> {"pronoun": "io", "form": "sono", "raw": "io sono"}

    line = clean_text(line)

    known_prefixes = [
        "che io",
        "che tu",
        "che lei/lui",
        "che lui",
        "che lei",
        "che noi",
        "che voi",
        "che loro",
        "io",
        "tu",
        "lei/lui",
        "lui",
        "lei",
        "noi",
        "voi",
        "loro",
    ]

    for prefix in known_prefixes:
        if line.startswith(prefix + " "):
            return {
                "pronoun": prefix,
                "form": line[len(prefix):].strip(),
                "raw": line,
            }

    return {
        "pronoun": None,
        "form": line,
        "raw": line,
    }


def remove_empty_sections(conjugations: dict) -> dict:
    cleaned = {}

    for mood, tenses in conjugations.items():
        cleaned_tenses = {}

        for tense, forms in tenses.items():
            if forms:
                cleaned_tenses[tense] = forms

        if cleaned_tenses:
            cleaned[mood] = cleaned_tenses

    return cleaned


def parse_reverso_conjugations(html: str, verb: str) -> dict:
    soup = BeautifulSoup(html, "lxml")

    result = {
        "verb": verb,
        "conjugations": {},
    }

    current_mood = None
    current_tense = None

    content_candidates = soup.find_all(["h4", "h3", "li", "p"])

    for tag in content_candidates:
        text = clean_text(tag.get_text(" ", strip=True))

        if not text:
            continue

        # Indicativo, Congiuntivo, Condizionale, Gerundio
        if tag.name == "h4":
            current_mood = text
            current_tense = None
            result["conjugations"].setdefault(current_mood, {})
            continue

        # Presente, Imperfetto, Passato prossimo
        if current_mood and tag.name in {"h3", "p"}:
            ignored = {
                "Advertising",
                "Print",
                "Conjugate",
                "Text is copied",
            }

            if text in ignored:
                continue

            if len(text) <= 30:
                current_tense = text
                result["conjugations"][current_mood].setdefault(current_tense, [])

        # io sono, tu sei, lui/lei è
        if tag.name == "li":
            if not current_mood:
                continue

            if not current_tense:
                current_tense = "default"
                result["conjugations"][current_mood].setdefault(current_tense, [])

            result["conjugations"][current_mood][current_tense].append(parse_form(text))
            continue

    result["conjugations"] = remove_empty_sections(result["conjugations"])

    return result