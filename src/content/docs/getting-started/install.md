---
title: Install
description: Install the matara command.
---

You use Matara through its screens in the browser, its REST API and the `matara` command. To run Matara on your machine, see the [Quickstart](/getting-started/quickstart/).

## Install the `matara` command

You build it from source in a [matara-ce](https://github.com/arig-si/matara-ce) checkout. You need `git`, [mise](https://mise.jdx.dev) and Rust, installed with [rustup](https://rustup.rs).

```sh
git clone https://github.com/arig-si/matara-ce
cd matara-ce
mise install
task setup
cd components/matara-cli
cargo install --locked --path .
matara --version
```

Next: the [Quickstart](/getting-started/quickstart/).
