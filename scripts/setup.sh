#!/usr/bin/env bash
# Creates and configures the LogHawk AI development environment on Linux/macOS.

set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VENV_PATH="${PROJECT_ROOT}/.venv"
REQUIREMENTS_PATH="${PROJECT_ROOT}/requirements.txt"

if [[ ! -d "${VENV_PATH}" ]]; then
    python3 -m venv "${VENV_PATH}"
fi

source "${VENV_PATH}/bin/activate"
python -m pip install --upgrade pip
python -m pip install -r "${REQUIREMENTS_PATH}"
