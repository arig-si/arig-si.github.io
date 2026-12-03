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

By default the CLI reads `~/.config/matara/config.yaml` (or `$XDG_CONFIG_HOME/matara/config.yaml`). Set `MATARA_CONFIG` to use a different file. The file holds named targets and the name of the current one:

```yaml
current: docker
targets:
  docker:
    url: http://localhost:18080
    token_file: /home/ada/.matara/docker/secrets/owner-token
  production:
    url: https://matara.example.com
    token_file: production-token
```

`token_file` names a file holding only the token. A relative path starts at the config file's folder. Keep token files and the config at mode 0600. `matara docker up` manages the `docker` target; add others by hand. Run `matara use <target>` to select one; for example `matara use docker` switches to the local stack. With `--url` or `MATARA_URL` and no token given, the CLI uses the token of a target with the same address, and never sends a target's token anywhere else.

A config from `matara` 0.3.0 or earlier, with tokens inside it, is converted the first time a newer version reads it: each token moves to its own file, and a target other than `docker` is named after its address.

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
