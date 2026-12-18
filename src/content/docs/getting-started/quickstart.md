---
title: Quickstart
description: From nothing to a finished Work Order.
---

This takes you from nothing to a finished Work Order. You need the [`matara` command installed](/getting-started/install/), Docker with Compose 2.24 or newer, and a running Docker daemon.

## 1. Start a local Matara in Docker

```sh
matara docker up
matara docker status
```

The CLI saves the address and an owner API token for the commands below.

## 2. Give the runners access to a model

Point the runners at a model proxy you run. The URL must be reachable from the runner containers.

```sh
matara docker up --model-proxy http://proxy.example.com:8317 /path/to/proxy-key
```

Pass `--model-proxy` each time you start the stack. Without it, `matara docker up` uses the built-in proxy, and `matara docker login claude` signs that proxy in. See [Model access](/guides/model-access/).

## 3. Open the screens

Open <http://localhost:18080> for Floors and Work Orders. On the first start, Matara creates the owner `owner@example.com` and prints the path to the sign-in password, by default `~/.matara/docker/secrets/owner-password`.

## 4. Get the example Floor and load it

```sh
git clone https://github.com/arig-si/matara-ce
matara floor load matara-ce/floors/hello-world
```

The Hello World Floor has one Station, the Greeter, that answers a short request.

## 5. Create a Work Order

The command shows a summary and asks you to confirm, then follows the Work Order until it ends or waits for a review.

```sh
matara wo create matara-ce/floors/hello-world/work-orders/say-hello.md
```

## 6. Check on it and download the result

```sh
matara wo list
matara wo show <id> --watch
matara wo download <id>
```

The Work Order's id is in the output of `wo create` and in `wo list`.

Next: [Concepts](/concepts/) and [Work Orders from the command line](/guides/work-orders/).
