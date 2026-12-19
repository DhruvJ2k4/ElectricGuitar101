#!/usr/bin/env bash
# Fetches taste-skill's image assets (too large to commit). Run once per machine.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
dest="$root/.claude/skills/taste-skill/assets"
[ -d "$dest" ] && { echo "taste-skill assets already present"; exit 0; }
tmp="$(mktemp -d)"
git clone -q --depth 1 https://github.com/Leonxlnx/taste-skill.git "$tmp/taste-skill"
cp -r "$tmp/taste-skill/skills/taste-skill/assets" "$dest"
echo "taste-skill assets installed"
