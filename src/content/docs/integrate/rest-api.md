---
title: REST API
description: Use Matara from your own tools.
---

Matara has a REST API under the base path `/rest/v1`.

## OpenAPI document

Fetch the OpenAPI document from a running Matara at `/rest/v1/openapi.json`, or read the file on GitHub: [openapi.yaml](https://github.com/arig-si/matara/blob/main/docs/openapi.yaml).

## Tokens

Requests use an API token issued by Matara. A [matara-ce](/getting-started/quickstart/) environment keeps its owner token in `~/.matara/<name>/secrets/owner-token`, where `<name>` is `MATARA_ENV_NAME` in `.env.local`.

To give the `matara` command an address and a token, see [Command line](/integrate/command-line/). Use HTTPS for remote targets.

## Other APIs

- [Runner API](https://github.com/arig-si/matara/blob/main/docs/runner-api.md): runner launch, REST operations and MCP tools.
- [Runtime API](https://github.com/arig-si/matara/blob/main/docs/runtime-api.md): runtime reconciliation and runner token issuance.
