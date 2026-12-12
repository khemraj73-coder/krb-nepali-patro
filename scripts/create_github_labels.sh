#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
set -euo pipefail
repo="${1:-khemraj73-coder/krb-nepali-patro}"
gh label create "good first issue" --repo "$repo" --color "7057ff" --description "Small, well-scoped contribution" --force
gh label create "calendar-data" --repo "$repo" --color "1d76db" --description "Calendar year or holiday source data" --force
gh label create "bug" --repo "$repo" --color "d73a4a" --description "Confirmed defect" --force
gh label create "accessibility" --repo "$repo" --color "0e8a16" --description "Keyboard, screen reader or inclusive design" --force
gh label create "documentation" --repo "$repo" --color "0075ca" --description "Docs, guides and examples" --force
gh label create "security" --repo "$repo" --color "b60205" --description "Security or privacy issue" --force
