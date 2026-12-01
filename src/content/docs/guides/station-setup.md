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
- **Environment variables:** lines of the form `NAME=value` appended to `$MATARA_ENV_FILE` become environment variables of the harness and of the shell it runs commands in. Names starting with `MATARA_` are refused.

## Variables in every Station container

| Variable | Value |
|---|---|
| `MATARA_URL` | Matara's address, as the container reaches it. |
| `MATARA_TOKEN` | The Work Item's token, for calls to Matara and Extensions. |
| `MATARA_FLOOR_NAME`, `MATARA_FLOOR_ID` | The Floor. |
| `MATARA_REVISION_ID` | The Floor Revision the Work Order runs on. |
| `MATARA_STATION_NAME`, `MATARA_STATION_ID` | The Station. |
| `MATARA_WORK_ORDER_ID`, `MATARA_WORK_ITEM_ID` | The Work Order and Work Item. |
| `MATARA_RUN` | The launch generation of this container. |

## When the script fails

If the script fails, the Work Item is held and the harness does not start. The end of the script's output, up to 2,000 characters, is shown on the Work Order page and in `matara wo show`. It is not added to the transcript.
