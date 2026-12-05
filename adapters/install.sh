#!/usr/bin/env bash
# Safe, reversible, project-local installer/uninstaller for the design-engineering skill.
# Never modifies global agent directories unless explicitly passed via --target.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
SKILL_SRC="$(cd "$SCRIPT_DIR/../skills/design-engineering" && pwd -P)"

TARGET=""
HOSTS="agents"
MODE="copy"
UNINSTALL=0
DRY_RUN=0

usage() {
  cat <<'EOF'
Usage: install.sh --target <project-dir> [options]

Installs or removes ONLY the self-contained skills/design-engineering skill inside
the specified target project directory (keeping examples/ and research/ excluded).

Options:
  --target <dir>       Target project root directory (required)
  --host <list>        Comma-separated hosts: agents,antigravity,claude,codex,cursor,windsurf,gemini,opencode,all
                       (default: agents -> .agents/skills/design-engineering)
  --mode <copy|symlink> Install mode (default: copy; copy is fully self-contained)
  --uninstall          Remove previously installed design-engineering skill directory
  --dry-run            Print planned actions without writing or deleting files
  -h, --help           Show this help
EOF
}

require_arg() {
  if [[ $# -lt 2 || -z "$2" || "$2" == -* ]]; then
    echo "Error: $1 requires a value." >&2
    usage
    exit 1
  fi
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --target) require_arg "$@"; TARGET="$2"; shift 2 ;;
    --host) require_arg "$@"; HOSTS="$2"; shift 2 ;;
    --mode) require_arg "$@"; MODE="$2"; shift 2 ;;
    --uninstall) UNINSTALL=1; shift ;;
    --dry-run) DRY_RUN=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown option: $1" >&2; usage; exit 1 ;;
  esac
done

if [[ -z "$TARGET" ]]; then
  echo "Error: --target <project-dir> is required." >&2
  usage
  exit 1
fi

if [[ ! -d "$TARGET" ]]; then
  echo "Error: target directory does not exist: $TARGET" >&2
  exit 1
fi

if [[ "$MODE" != "copy" && "$MODE" != "symlink" ]]; then
  echo "Error: --mode must be 'copy' or 'symlink'." >&2
  exit 1
fi

host_rel_dir() {
  case "$1" in
    agents|antigravity|opencode) echo ".agents/skills/design-engineering" ;;
    claude)                      echo ".claude/skills/design-engineering" ;;
    codex)                       echo ".codex/skills/design-engineering" ;;
    cursor)                      echo ".cursor/skills/design-engineering" ;;
    windsurf)                    echo ".windsurf/skills/design-engineering" ;;
    gemini)                      echo ".gemini/skills/design-engineering" ;;
    *) echo "Error: unknown host '$1'" >&2; return 1 ;;
  esac
}

TARGET_ABS="$(cd "$TARGET" && pwd -P)"

if [[ "$TARGET_ABS" == "$SKILL_SRC" || "$TARGET_ABS" == "$SKILL_SRC"/* ]]; then
  echo "Error: --target cannot point inside the skill source directory ($SKILL_SRC)." >&2
  exit 1
fi

# Pre-validate, expand 'all', and deduplicate all destinations before any filesystem mutation
IFS=',' read -r -a RAW_HOST_LIST <<< "$HOSTS"
EXPANDED_HOSTS=()
for raw_h in "${RAW_HOST_LIST[@]}"; do
  h="$(printf '%s' "$raw_h" | tr -d '[:space:]')"
  [[ -z "$h" ]] && continue
  if [[ "$h" == "all" ]]; then
    EXPANDED_HOSTS+=(agents claude codex cursor windsurf gemini)
  else
    EXPANDED_HOSTS+=("$h")
  fi
done

if [[ ${#EXPANDED_HOSTS[@]} -eq 0 ]]; then
  echo "Error: --host must specify at least one valid host." >&2
  exit 1
fi

DESTS=()
for h in "${EXPANDED_HOSTS[@]}"; do
  rel="$(host_rel_dir "$h")" || exit 1
  dest="$TARGET_ABS/$rel"
  duplicate=0
  for existing in "${DESTS[@]}"; do
    if [[ "$existing" == "$dest" ]]; then
      duplicate=1
      break
    fi
  done
  if [[ "$duplicate" -eq 0 ]]; then
    DESTS+=("$dest")
  fi
done

for dest in "${DESTS[@]}"; do
  if [[ "$UNINSTALL" -eq 1 ]]; then
    if [[ -e "$dest" || -L "$dest" ]]; then
      if [[ "$DRY_RUN" -eq 1 ]]; then
        echo "[dry-run] rm -rf $dest"
      else
        rm -rf "$dest"
        echo "Removed: $dest"
      fi
    else
      echo "Not installed (skipped): $dest"
    fi
  else
    parent="$(dirname "$dest")"
    if [[ "$DRY_RUN" -eq 1 ]]; then
      echo "[dry-run] mkdir -p $parent"
      if [[ "$MODE" == "symlink" ]]; then
        echo "[dry-run] rm -rf $dest && ln -s $SKILL_SRC $dest"
      else
        echo "[dry-run] rm -rf $dest && cp -R $SKILL_SRC $dest"
      fi
    else
      mkdir -p "$parent"
      rm -rf "$dest"
      if [[ "$MODE" == "symlink" ]]; then
        ln -s "$SKILL_SRC" "$dest"
      else
        cp -R "$SKILL_SRC" "$dest"
      fi
      echo "Installed ($MODE): $dest"
    fi
  fi
done
