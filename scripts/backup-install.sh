#!/bin/bash
# Installs the nightly database backup (scripts/backup-db.sh) as a launchd job on this Mac: 03:30 each night, or at the
# next wake if the Mac was asleep. Log: ~/Library/Logs/skala-backup.log. Remove: launchctl bootout gui/$(id -u)/com.agosh.skala.backup
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
PLIST="$HOME/Library/LaunchAgents/com.agosh.skala.backup.plist"
cat > "$PLIST" <<PL
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>com.agosh.skala.backup</string>
  <key>ProgramArguments</key>
  <array><string>/bin/bash</string><string>$REPO/scripts/backup-db.sh</string></array>
  <key>WorkingDirectory</key><string>$REPO</string>
  <key>EnvironmentVariables</key>
  <dict><key>PATH</key><string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin</string><key>HOME</key><string>$HOME</string></dict>
  <key>StartCalendarInterval</key>
  <dict><key>Hour</key><integer>3</integer><key>Minute</key><integer>30</integer></dict>
  <key>RunAtLoad</key><false/>
  <key>ProcessType</key><string>Background</string>
  <key>LowPriorityIO</key><true/>
  <key>StandardOutPath</key><string>$HOME/Library/Logs/skala-backup.log</string>
  <key>StandardErrorPath</key><string>$HOME/Library/Logs/skala-backup.log</string>
</dict>
</plist>
PL
launchctl bootout "gui/$(id -u)/com.agosh.skala.backup" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"
echo "installed: $(launchctl print "gui/$(id -u)/com.agosh.skala.backup" | grep -E 'state|run interval|calendar' | head -3 | tr -s ' ' | tr '\n' ' ')"
