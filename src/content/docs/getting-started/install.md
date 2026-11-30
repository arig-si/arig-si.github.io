---
title: Install
description: Install the matara command.
---

You use Matara through its screens in the browser, its REST API and the `matara` command. The `matara` command is the one thing you install.

## Prerequisites

- Docker with Compose 2.24 or newer.
- A running Docker daemon.

## Install the `matara` command

```sh
curl -fsSL https://raw.githubusercontent.com/arig-si/matara-cli/main/install.sh | sh
export PATH="$HOME/.local/bin:$PATH"
matara --version
```

The installer puts the latest release for macOS or Linux (x86_64 or arm64) into `~/.local/bin`, without sudo. It verifies the release archive against its published checksum.

Two environment variables change what it does:

- `MATARA_VERSION` installs a specific release instead of the latest, for example `0.1.0`.
- `MATARA_INSTALL_DIR` installs into another directory.

Binaries and checksums are on the [releases page](https://github.com/arig-si/matara-cli/releases).

Next: the [Quickstart](/getting-started/quickstart/).
