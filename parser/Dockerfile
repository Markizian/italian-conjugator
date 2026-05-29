FROM python:3.12-slim

WORKDIR /app/parser

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY src ./src
COPY verbs.txt ./verbs.txt

CMD ["python", "-m", "src.main"]