---
title: Command line
description: Use matara against any Matara.
---

The `matara` command works against a Matara you started with `matara docker up` and against any other Matara you can reach.

## Connect to an existing Matara

Use the Matara address and an API token it issued. For example, to list Work Orders:

```sh
matara --url https://matara.example.com --token-file "$HOME/.config/matara/remote-token" wo list
```

| Setting | Flag | Environment |
|---|---|---|
| Matara address (`/rest/v1` is added when missing) | `--url` | `MATARA_URL` |
| API token | `--token` or `--token-file` | `MATARA_TOKEN` |

Flags take precedence over the environment. Use HTTPS for remote targets. Plain HTTP works for loopback addresses and the saved Docker target. Prefer a token file or `MATARA_TOKEN` to passing the token as a command-line argument.

## Saved targets

By default the CLI reads `~/.config/matara/config.yaml` (or `$XDG_CONFIG_HOME/matara/config.yaml`). Set `MATARA_CONFIG` to use a different file. It stores a `targets` mapping of addresses to tokens, a `current` address, and the local `docker` address if configured. Keep its permissions at mode 0600. A saved token is used only for its own address. Run `matara use <url>` to select a saved target; for example `matara use http://localhost:18080` switches to the local stack.

## Local stack settings

`matara docker up` takes these flags, each with an environment variable. Flags take precedence.

| Flag | Environment | Default |
|---|---|---|
| `--dir` | `MATARA_STACK_DIR` | `~/.matara/docker/` |
| `--port` | `MATARA_STACK_PORT` | Saved Matara port, or `18080` on first start |
| `--proxy-port` | `MATARA_STACK_PROXY_PORT` | `18317` for the built-in proxy's management API |
| `--matara-image` | `MATARA_STACK_MATARA_IMAGE` | `ghcr.io/arig-si/matara:0.1.0` |
| `--docker-image` | `MATARA_STACK_DOCKER_IMAGE` | `ghcr.io/arig-si/matara-docker:0.1.0` |
| `--runner-image` | `MATARA_STACK_RUNNER_IMAGE` | `ghcr.io/arig-si/matarunner:0.1.0` |

For extra Matara settings, put `NAME=value` lines in `matara.env` in the stack directory and run `matara docker up`.

Run `matara docker down` to stop the stack and keep its data. `--remove-data` deletes the database, Matara data, runner volumes and proxy sign-ins after confirmation; add `--yes` for noninteractive confirmation.

For Work Order commands, see [Work Orders from the command line](/guides/work-orders/).
