# Parser

A Python parser for retrieving Italian verb conjugations from Reverso.

## Purpose

The parser manually generates JSON files in the `../data` folder.

The Next.js application uses these JSON files, but the parser is not part of the CI/CD pipeline and is started manually.

## Installation

cd parser
python -m venv .venv
pip install -r requirements.txt

## Usage

python -m src.main

one   - parse a single verb
batch - parse a list from verbs.txt
exit  - exit