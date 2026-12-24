---
title: Quickstart
description: From nothing to a finished Work Order.
---

This takes you from nothing to a finished Work Order on your machine, using [matara-ce](https://github.com/arig-si/matara-ce). You need:

- `git`, [mise](https://mise.jdx.dev), `curl`, `jq` and `openssl`.
- Docker with Compose, with the Docker daemon running.
- The `claude` command, to sign Claude Code in.
- Rust, installed with [rustup](https://rustup.rs), to build the `matara` command.

## 1. Start Matara

```sh
git clone https://github.com/arig-si/matara-ce
cd matara-ce
mise install
task setup             # once per checkout
task login -- claude   # once per environment
task up
```

`task setup` creates `.env.local`, which holds this checkout's environment name and Matara's port.

## 2. Open the screens

Open Matara on the port in `.env.local`, by default <http://localhost:4100>. Sign in as `owner@example.com` by email link; the mail is at <http://localhost:4100/dev/mailbox>.

## 3. Install `matara` and point it at your Matara

```sh
(cd components/matara-cli && cargo install --locked --path .)
export MATARA_URL=http://localhost:4100                               # MATARA_PORT in .env.local
export MATARA_TOKEN=$(cat ~/.matara/matara-ce/secrets/owner-token)    # MATARA_ENV_NAME in .env.local
```

## 4. Load the example Floor

```sh
matara floor load floors/hello-world
task floors:grant
```

The Hello World Floor has one Station, the Greeter, that answers a short request. Run `task floors:grant` again after loading a new Floor.

## 5. Create a Work Order

The command shows a summary and asks you to confirm, then follows the Work Order until it ends or waits for a review.

```sh
matara wo create floors/hello-world/work-orders/say-hello.md
```

## 6. Check on it and download the result

```sh
matara wo list
matara wo show <id> --watch
matara wo download <id>
```

The Work Order's id is in the output of `wo create` and in `wo list`.

## Stop and update

```sh
task down     # stop, keeping the data
task fetch    # get the latest components
task update   # rebuild and start
```

`task down -- --remove-data` deletes the data too. The [matara-ce README](https://github.com/arig-si/matara-ce#development-stack) has the rest.

Next: [Concepts](/concepts/) and [Work Orders from the command line](/guides/work-orders/).
