---
title: REST API
description: Use Matara from your own tools.
---

Matara has a REST API under the base path `/rest/v1`.

## OpenAPI document

Fetch the OpenAPI document from a running Matara at `/rest/v1/openapi.json`, or read the file on GitHub: [openapi.json](https://github.com/arig-si/matara/blob/main/docs/openapi.json).

## Tokens

Requests use an API token issued by Matara.

When you start a local Matara with `matara docker up`, the CLI keeps an owner API token in `~/.matara/docker/secrets/owner-token` and saves the stack as the `docker` target in its config file, `~/.config/matara/config.yaml`. A target's token is used only for that target's address. See [Saved targets](/integrate/command-line/#saved-targets).

To use the CLI with another Matara, give it the address and a token:

| Setting | Flag | Environment |
|---|---|---|
| Matara address (`/rest/v1` is added when missing) | `--url` | `MATARA_URL` |
| API token | `--token` or `--token-file` | `MATARA_TOKEN` |

See [Command line](/integrate/command-line/). Use HTTPS for remote targets.

## Other APIs

- [Runner API](https://github.com/arig-si/matara/blob/main/docs/runner-api.md): runner launch, REST operations and MCP tools.
- [Runtime API](https://github.com/arig-si/matara/blob/main/docs/runtime-api.md): runtime reconciliation and runner token issuance.
