---
title: Command line
description: Use matara against a running Matara.
---

The `matara` command is a client of a running Matara. To run one on your machine, see the [Quickstart](/getting-started/quickstart/).

## Connect to a Matara

Use the Matara address and an API token it issued. For example, to list Work Orders:

```sh
matara --url https://matara.example.com --token-file "$HOME/.config/matara/remote-token" wo list
```

| Setting | Flag | Environment |
|---|---|---|
| Matara address (`/rest/v1` is added when missing) | `--url` | `MATARA_URL` |
| A saved target, for this command only | `--target` | `MATARA_TARGET` |
| API token | `--token` or `--token-file` | `MATARA_TOKEN` |

Flags take precedence over the environment. Give the Matara once, with `--url` or `--target`. Use HTTPS for remote targets; plain HTTP works only for loopback addresses. Prefer a token file or `MATARA_TOKEN` to passing the token as a command-line argument.

## Saved targets

By default the CLI reads `~/.config/matara/config.yaml` (or `$XDG_CONFIG_HOME/matara/config.yaml`). Set `MATARA_CONFIG` to use a different file. You add targets by hand:

```yaml
current: local
targets:
  local:
    url: http://localhost:4100
    token_file: /home/ada/.matara/matara-ce/secrets/owner-token
  production:
    url: https://matara.example.com
    token_file: production-token
```

`token_file` names a file holding only the token; a relative path starts at the config file's folder. Keep token files and the config at mode 0600. Run `matara use <target>` to select a target. A target's token is never sent to another address.

For Work Order commands, see [Work Orders from the command line](/guides/work-orders/).
