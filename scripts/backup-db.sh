#!/bin/bash
# Nightly backup of Skala's live database (Round 30 after, 4 Dec 2026). Supabase's free plan keeps no backups, so this Mac
# keeps one dump a night: the game's own data (public, private) and the accounts (auth), in pg_dump's custom format, in
# ~/Backups/Skala (only you can read it), the newest 30 kept. Each dump is checked by listing it with pg_restore.
# Run by launchd (scripts/backup-install.sh); by hand: scripts/backup-db.sh
# Restore one (to a scratch database first): pg_restore --no-owner -d <database> ~/Backups/Skala/skala-<date>.dump
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${SKALA_BACKUP_DIR:-$HOME/Backups/Skala}"
PG="/opt/homebrew/opt/postgresql@17/bin"
umask 077
mkdir -p "$OUT"
# Only the one line this needs from .env.local; the password goes to pg_dump through its environment, never printed.
PGPASSWORD="$(grep -E '^TRIVIW_LIVE_DB_PASSWORD=' "$REPO/.env.local" | head -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//')"
export PGPASSWORD
URL="$(cat "$REPO/supabase/.temp/pooler-url")"
[ -n "$PGPASSWORD" ] && [ -n "$URL" ] || { echo "$(date '+%F %T') no password or address: nothing done"; exit 1; }
FILE="$OUT/skala-$(date +%F).dump"
TMP="$FILE.part"
"$PG/pg_dump" --dbname="$URL" --format=custom --no-owner --no-privileges --schema=public --schema=private --schema=auth --file="$TMP"
"$PG/pg_restore" --list "$TMP" > /dev/null   # a dump that can't be listed can't be restored: fail loudly
mv "$TMP" "$FILE"
ls -1t "$OUT"/skala-*.dump 2>/dev/null | tail -n +31 | while read -r old; do rm -f "$old"; done
echo "$(date '+%F %T') saved $(basename "$FILE") ($(du -h "$FILE" | cut -f1)), $(ls -1 "$OUT"/skala-*.dump | wc -l | tr -d ' ') kept"
