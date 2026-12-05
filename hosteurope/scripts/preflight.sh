#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
NODE_BIN="${NODE_BIN:-node}"
"$NODE_BIN" -e 'if(Number(process.versions.node.split(".")[0])<20)process.exit(1)'
for x in npm flock curl; do command -v "$x" >/dev/null; done
test -f .env
"$NODE_BIN" --env-file=.env --input-type=module -e '
const keys=["SITE_ORIGIN","DB_HOST","DB_NAME","DB_USER","DB_PASSWORD","RATE_LIMIT_SECRET","OPERATOR_SECRET","OPERATOR_TOTP_SECRET","PRIVACY_CONTACT","OPERATOR_NAME","OPERATOR_ADDRESS"];
for(const k of keys)if(!process.env[k])throw Error("Missing "+k);
if(!/^https:\/\//.test(process.env.SITE_ORIGIN))throw Error("HTTPS required");
if(process.env.OPERATOR_SECRET.length<32||process.env.RATE_LIMIT_SECRET.length<32)throw Error("Secrets too short");
if(!/^[A-Z2-7]{32,}$/.test(process.env.OPERATOR_TOTP_SECRET))throw Error("Invalid TOTP secret format");
if(!process.env.DB_NAME.toLowerCase().includes("staging"))throw Error("Use a dedicated staging database");
'
for f in *.mjs; do "$NODE_BIN" --check "$f"; done
"$NODE_BIN" --test
"$NODE_BIN" --env-file=.env scripts/check-db.mjs
