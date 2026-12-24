---
title: Station setup scripts
description: Prepare a Station's Workbench before its agent starts.
---

A Station can have a `setup` script. Matara runs it with `sh -s` in each new Workbench, before the agent starts. Use it to install tools or fetch files.

```yaml
- name: build
  worker:
    llm:
      harness:
        claude-code: { model: claude-sonnet-5-5 }
  setup: |
    set -e
    git clone https://github.com/your-org/your-repo.git
```

[Extensions](/guides/extensions/) that prepare the Workbench run before the script.

The agent does not inherit the script's shell, so whatever the script leaves for it must be on disk.

## Variables

| Variable | Value |
|---|---|
| `MATARA_WORK_ITEM_ID` | The Work Item. |
| `MATARA_FLOOR` | The Floor's name. |
| `MATARA_REVISION` | The Floor Revision number. |
| `MATARA_STATION` | The Station's name. |

## When the script fails

A script that exits with a non-zero code, or runs for more than an hour, holds the Work Item, and the agent does not start. `matara wo show` gives the reason, including the last lines the script wrote to standard error. Fix the script, or what it depends on, then retry with `matara wo retry <item id>`.

A Setup that is cut off starts over in a new Workbench, so the script can run more than once.
