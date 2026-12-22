#!/usr/bin/env bash
set -euo pipefail
# Stage only the chat examples linked on this page. The repository also
# contains full-size setup guides and unrelated integration test evidence.
source_dir="$(mktemp -d)"
trap 'rm -rf "$source_dir"' EXIT
cp -R publicsite/. "$source_dir/"
cp -R archivebox_chat_bot/static/logos "$source_dir/"
cp screenshots/{slack-ai-task,discord-ai-task,telegram-capture,whatsapp-ai-plan,zulip,signal-console-saved-cabbage,email-agentmail-saved-cabbage}.jpg \
    screenshots/{irc-ai,signal-group-request-cabbage}.png \
    archivebox_chat_bot/static/guides/{imessage-permissions-setup,messenger-token-setup}.jpg "$source_dir/assets/"
# Socket Mode has no installation-specific callback URL. Use the console's
# manifests so the public links get the same permissions and event subscriptions.
uv run --no-project python - "$source_dir/index.html" <<'PY'
import html
import json
import sys
from pathlib import Path
from urllib.parse import urlencode

from archivebox_chat_bot.manifest import manifest

page = Path(sys.argv[1])
content = page.read_text()
for role in ("capture", "ai"):
    query = urlencode({"new_app": 1, "manifest_json": json.dumps(manifest(role), separators=(",", ":"))})
    content = content.replace(f"__SLACK_{role.upper()}_URL__", html.escape("https://api.slack.com/apps?" + query))
page.write_text(content)
PY
uv run --no-project python .github/pages/site.py render "${1:-_site}" --source "$source_dir"
