FROM node:22-bookworm

WORKDIR /app

# Python deps
COPY parser/requirements.txt ./parser/requirements.txt
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 python3-pip python3-venv \
  && python3 -m venv /app/parser/.venv \
  && /app/parser/.venv/bin/pip install --no-cache-dir -r ./parser/requirements.txt \
  && rm -rf /var/lib/apt/lists/*

# Next deps
COPY web/package*.json ./web/
RUN cd web && npm install

# Copy project
COPY parser ./parser
COPY web ./web
COPY data ./data

# Build Next
RUN cd web && npm run build

WORKDIR /app/web

EXPOSE 3000

CMD ["npm", "start"]