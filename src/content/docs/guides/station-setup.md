---
title: Station setup scripts
description: Prepare a Station's container before the harness starts.
---

This guide needs Matara 0.3.0 or newer.

A Station can have a `setup:` script. The runner runs it in the Station's container before the harness starts, every time the container starts. Use it to install tools, fetch files, or call an [Extension](/guides/extensions/).

Setup scripts work with Claude Code and Codex Stations. A Station with a `remote-acp` profile cannot have one; Floor load refuses it.

```yaml
- name: clerk
  setup: |
    mkdir -p ~/.config/tickets
    curl -fsS -H "Authorization: Bearer $MATARA_TOKEN" \
      "$MATARA_URL/work_items/$MATARA_WORK_ITEM_ID/extensions/com.example.tickets/session" \
      > ~/.config/tickets/session.json
    echo "TICKETS_SESSION=$HOME/.config/tickets/session.json" >> "$MATARA_ENV_FILE"
```

## What the script can pass on

- **Files:** files the script leaves in the container are there for the harness.
- **Environment variables:** append one `NAME=value` per line to `$MATARA_ENV_FILE`. Each becomes an environment variable of the harness and of the shell it runs commands in. The value is taken literally: no quotes, no `export`, no comments and no blank lines. An empty value is allowed, and the last line for a name wins. Names use letters, digits and underscores, and must not start with a digit or with `MATARA_`.

## Variables in every Station container

| Variable | Value |
|---|---|
| `MATARA_URL` | Matara's address, as the container reaches it. |
| `MATARA_TOKEN` | The Work Item's token, for calls to Matara and Extensions. |
| `MATARA_FLOOR_NAME`, `MATARA_FLOOR_ID` | The Floor. |
| `MATARA_REVISION` | The Floor Revision number the Work Order runs on. |
| `MATARA_REVISION_ID` | The Floor Revision the Work Order runs on. |
| `MATARA_STATION_NAME`, `MATARA_STATION_ID` | The Station. |
| `MATARA_WORK_ORDER_ID`, `MATARA_WORK_ITEM_ID` | The Work Order and Work Item. |
| `MATARA_RUN` | The launch generation of this container. |

## When the script fails

If the script fails, the Work Item is held and the harness does not start. The end of the script's output, up to 2,000 characters, is shown on the Work Order page and in `matara wo show`. It is not added to the transcript.

If the script writes a line to `$MATARA_ENV_FILE` that breaks the rules above, the Work Item is also held, with the message "Station setup wrote an invalid environment export file." No script output is shown in that case.
