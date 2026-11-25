#!/usr/bin/env node
// Puts Call it's helper (scripts/callit-helper.mjs) on Agosh's Mac: launchd starts it once a day at 09:30 (or when the
// Mac wakes, if it was asleep then), it does its work and exits. Nothing stays running.
//   node scripts/callit-helper-install.mjs install | status | stop | run
import { writeFileSync, existsSync, readFileSync, rmSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { homedir } from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..");
const LABEL = "com.agosh.skala.callit";
const PLIST = join(homedir(), "Library", "LaunchAgents", `${LABEL}.plist`);
const LOG = join(homedir(), "Library", "Logs", "skala-callit-helper.log");
const domain = `gui/${process.getuid()}`;
const sh = (cmd, args, quiet) => { try { return execFileSync(cmd, args, { encoding: "utf8", stdio: quiet ? "pipe" : "inherit" }); } catch (e) { if (!quiet) throw e; return null; } };
const claudePath = () => { try { return execFileSync("/bin/zsh", ["-lc", "command -v claude"], { encoding: "utf8" }).trim(); } catch { return "claude"; } };

function plist() {
  const node = process.execPath, claude = claudePath();
  const path = [dirname(node), dirname(claude), "/usr/local/bin", "/usr/bin", "/bin", "/usr/sbin", "/sbin"].filter((p, i, a) => a.indexOf(p) === i).join(":");
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>${LABEL}</string>
  <key>ProgramArguments</key>
  <array>
    <string>${node}</string>
    <string>${join(REPO, "scripts", "callit-helper.mjs")}</string>
  </array>
  <key>WorkingDirectory</key><string>${REPO}</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key><string>${path}</string>
    <key>HOME</key><string>${homedir()}</string>
    <key>SKALA_CLAUDE_BIN</key><string>${claude}</string>
  </dict>
  <key>StartCalendarInterval</key>
  <dict><key>Hour</key><integer>9</integer><key>Minute</key><integer>30</integer></dict>
  <key>RunAtLoad</key><false/>
  <key>ProcessType</key><string>Background</string>
  <key>LowPriorityIO</key><true/>
  <key>StandardOutPath</key><string>${join(homedir(), "Library", "Logs", "skala-callit-helper.out.log")}</string>
  <key>StandardErrorPath</key><string>${join(homedir(), "Library", "Logs", "skala-callit-helper.out.log")}</string>
</dict>
</plist>
`;
}

const what = process.argv[2] || "status";
if (what === "install") {
  mkdirSync(dirname(PLIST), { recursive: true });
  sh("launchctl", ["bootout", `${domain}/${LABEL}`], true);
  writeFileSync(PLIST, plist());
  sh("launchctl", ["bootstrap", domain, PLIST]);
  console.log("Call it's helper is on: every day at 09:30 (or when the Mac wakes after that).");
} else if (what === "stop") {
  sh("launchctl", ["bootout", `${domain}/${LABEL}`], true);
  if (existsSync(PLIST)) rmSync(PLIST);
  console.log("Call it's helper is off.");
} else if (what === "run") {
  sh("launchctl", ["kickstart", `${domain}/${LABEL}`]);
  console.log("Started; the log: " + LOG);
} else {
  const on = !!sh("launchctl", ["print", `${domain}/${LABEL}`], true);
  console.log(on ? "On: every day at 09:30." : "Off.");
  if (existsSync(LOG)) console.log(readFileSync(LOG, "utf8").trim().split("\n").slice(-8).join("\n"));
}
