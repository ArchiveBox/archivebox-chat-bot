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
uv run --no-project python .github/pages/site.py render "${1:-_site}" --source "$source_dir"
