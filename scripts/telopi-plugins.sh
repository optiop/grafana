#!/bin/sh
# Telopi: the plugins that are in the image, pinned in scripts/telopi-plugins (TELOPI.md, "Plugins in the image").
#
#   telopi-plugins.sh install <amd64|arm64> <dir>   puts them into <dir> (the Dockerfile does this)
#   telopi-plugins.sh pin <id> [version]            moves one to a version, or to the newest one from
#                                                   Grafana's catalog that runs on this Grafana
set -eu

here="$(cd "$(dirname "$0")" && pwd)"
list="$here/telopi-plugins"
catalog=https://grafana.com/api/plugins

fetch() { curl -fsSL --retry 5 --retry-all-errors --connect-timeout 20 "$@"; }

url() { # id version source arch
  case "$3" in
    catalog) if [ "$4" = any ]; then echo "$catalog/$1/versions/$2/download"; else echo "$catalog/$1/versions/$2/download?os=linux&arch=$4"; fi ;;
    *) echo "https://github.com/$3/releases/download/v$2/$1-$2.zip" ;;
  esac
}

install_all() { # arch dir
  mkdir -p "$2"
  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' EXIT
  grep -v '^#' "$list" | while read -r id version source arch sha; do
    if [ "$arch" != any ] && [ "$arch" != "$1" ]; then continue; fi
    fetch -o "$tmp/$id.zip" "$(url "$id" "$version" "$source" "$arch")"
    echo "$sha  $tmp/$id.zip" | sha256sum -c - >/dev/null || { echo "$id $version: wrong checksum" >&2; exit 1; }
    unzip -q "$tmp/$id.zip" -d "$tmp"
    # The archive holds one directory, named for the plugin.
    mv "$tmp/$id" "$2/$id"
    echo "$id $version"
  done
  # The list and what is in the directory must agree: a plugin missing for one architecture stops the build.
  grep -v '^#' "$list" | cut -d' ' -f1 | sort -u | while read -r id; do
    [ -f "$2/$id/plugin.json" ] || { echo "$id is missing for $1" >&2; exit 1; }
  done
}

pin() { # id [version]
  source="$(awk -v id="$1" '$1 == id { print $3; exit }' "$list")"
  [ -n "$source" ] || { echo "$1 is not in $list" >&2; exit 1; }
  if [ "$source" = catalog ]; then
    grafana="$(sed -n 's/^  "version": "\([0-9.]*\).*/\1/p' "$here/../package.json")"
    lines="$(fetch -H "grafana-version: $grafana" "$catalog/$1/versions" | jq -r --arg id "$1" --arg v "${2:-}" '
      [.items[] | select(if $v == "" then .isCompatible != false else .version == $v end)][0] | . as $p
      | (if .packages["linux-amd64"] then {amd64: "linux-amd64", arm64: "linux-arm64"} else {any: "any"} end)
      | to_entries[] | "\($id) \($p.version) catalog \(.key) \($p.packages[.value].sha256)"')"
  else
    [ -n "${2:-}" ] || { echo "Say which version of $1" >&2; exit 1; }
    sha="$(fetch "$(url "$1" "$2" "$source" any).sha256" | cut -d' ' -f1)"
    lines="$1 $2 $source any $sha"
  fi
  if ! printf '%s\n' "$lines" | awk 'length($5) != 64 { bad = 1 } END { exit bad }'; then
    echo "No such version of $1, or no checksum for it" >&2; exit 1
  fi
  lines="$lines" awk -v id="$1" '$1 != id { print; next } !done { print ENVIRON["lines"]; done = 1 }' "$list" >"$list.new"
  mv "$list.new" "$list"
  printf '%s\n' "$lines"
}

case "${1:-}" in
  install) install_all "$2" "$3" ;;
  pin) pin "$2" "${3:-}" ;;
  *) sed -n '2,7p' "$0" >&2; exit 2 ;;
esac
