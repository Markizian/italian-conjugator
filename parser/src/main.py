from .fetcher import fetch_conjugation_page
from .parser import parse_reverso_conjugations
from .storage import save_json
from pathlib import Path

from .config import DATA_DIR, DEFAULT_FILE_PATH


def run_one(verb: str) -> None:
    verb = verb.strip().lower()

    if not verb:
        print("Verb cannot be empty.")
        return

    if (DATA_DIR / f"{verb}.json").exists():
        print(f"Data for '{verb}' already exists. Skipping.")
        return

    html = fetch_conjugation_page(verb)
    data = parse_reverso_conjugations(html, verb)

    output_path = save_json(data, f"{verb}.json")

    print(f"{verb} saved: {output_path}")


def run_many(file_path: str) -> None:
    path = Path(file_path)
    verbs = []

    # Read file
    for line in path.read_text(encoding="utf-8").splitlines():
        verb = line.strip().lower()

        if not verb:
            continue

        if verb.startswith("#"):
            continue

        verbs.append(verb)

    print(f"Found {len(verbs)} verbs")

    successful = 0
    failed = []

    # Process verbs
    for index, verb in enumerate(verbs, start=1):
        if (DATA_DIR / f"{verb}.json").exists():
            print(f"[{index}/{len(verbs)}] {verb} (Verb already exists. Skipping.)")
            continue

        try:
            html = fetch_conjugation_page(verb)
            data = parse_reverso_conjugations(html, verb)
            output_path = save_json(data, f"{verb}.json")

            successful += 1
            print(f"[{index}/{len(verbs)}] {verb} (saved: {output_path})")

        except Exception as error:
            failed.append({
                "verb": verb,
                "error": str(error),
            })
            print(f"[{index}/{len(verbs)}] {verb} failed: {error}")

    print(f"\nDone. Successful: {successful}, failed: {len(failed)}")


def main() -> None:
    print("Italian conjugation parser")
    print("  one   - parse one verb")
    print("  batch - parse verbs from file")
    print("  exit  - quit")

    while True:
        command = input("\nCommand: ").strip().lower()

        if command in {"exit", "quit", "q"}:
            print("Bye!")
            break

        if command == "one":
            verb = input("Verb: ").strip()

            try:
                run_one(verb)
            except Exception as error:
                print(f"Error: {error}")

            continue

        if command == "batch":
            file_path = input(f"File path [default: {DEFAULT_FILE_PATH}]: ").strip()

            if not file_path:
                file_path = DEFAULT_FILE_PATH

            try:
                run_many(file_path)
            except Exception as error:
                print(f"Error: {error}")

            continue

        print("Unknown command. Use: one, batch, exit")

if __name__ == "__main__":
    main()