#!/bin/zsh
set -eu
cd -- "${0:A:h}"

export WORKBENCH_PORT="${WORKBENCH_PORT:-8765}"
address="http://127.0.0.1:${WORKBENCH_PORT}/"

if curl --silent --head --max-time 2 "$address" | grep -qi '^Server: MatrixWorkbench/'; then
    open "$address"
    exit 0
fi

export WORKBENCH_OPEN_BROWSER=1
export PYTHONDONTWRITEBYTECODE=1
exec python3 start_workbench.py
