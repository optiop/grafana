#!/bin/bash
# Telopi: starts an image the way a new customer's Grafana starts (an empty disk, a read-only root, user 10001),
# but without a network, and checks that the plugins in scripts/telopi-plugins work as soon as it is healthy.
set -euo pipefail

image="$1"
list="$(dirname "$0")/telopi-plugins"
name="telopi-plugins-test-$$"
ids="$(grep -v '^#' "$list" | cut -d' ' -f1 | sort -u)"

trap 'docker rm -f "$name" >/dev/null 2>&1 || true' EXIT
docker run -d --name "$name" --network none --read-only --user 10001:10001 \
  --tmpfs /tmp --tmpfs /var/log/grafana --tmpfs /var/lib/grafana:mode=0777 \
  -e "GF_PLUGINS_ALLOW_LOADING_UNSIGNED_PLUGINS=$(grep '^optiop-' <<<"$ids" | paste -sd, -)" \
  -e GF_USERS_HOME_PAGE=/a/optiop-telopi-app/chat \
  "$image" >/dev/null

get() { docker exec "$name" curl -s -o /dev/null -w '%{http_code}' -u admin:admin "http://localhost:3000$1"; }

for _ in $(seq 1 120); do
  if [ "$(get /api/health || true)" = 200 ]; then break; fi
  sleep 1
done

failed=0
while read -r id version; do
  settings="$(docker exec "$name" curl -s -u admin:admin "http://localhost:3000/api/plugins/$id/settings" || true)"
  if [[ "$settings" != *"\"version\":\"$version\""* ]]; then
    echo "$id $version is not there: ${settings:0:200}"
    failed=1
    continue
  fi
  echo "$id $version"
done < <(grep -v '^#' "$list" | cut -d' ' -f1,2 | sort -u)

# Telopi's mark, which the menu and /swagger draw.
if [ "$(get /public/build/img/icons/mono/telopi.svg || true)" != 200 ]; then
  echo "Telopi's icon is not there"
  failed=1
fi

if [ "$failed" = 1 ]; then docker logs "$name" 2>&1 | grep -iE 'level=(warn|error)' | head -30; fi
exit "$failed"
