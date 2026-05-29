import requests

from .config import BASE_URL, REQUEST_TIMEOUT, USER_AGENT


def build_url(verb: str) -> str:
    verb = verb.strip().lower()
    return BASE_URL.format(verb=verb)


def fetch_conjugation_page(verb: str) -> str:
    url = build_url(verb)

    response = requests.get(
        url,
        headers={"User-Agent": USER_AGENT},
        timeout=REQUEST_TIMEOUT,
    )

    response.raise_for_status()
    return response.text