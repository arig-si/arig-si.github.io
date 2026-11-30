---
title: Model access
description: Give the runners access to a model.
---

Runners reach models through a model proxy. `matara docker up` gives you two options.

## Built-in proxy

By default, the stack runs a model proxy. To sign it in to a model provider, run `matara docker login claude` or `matara docker login codex` and follow the printed instructions. Codex also supports `--device-code`.

Use `matara docker status` to see the stack, runners and provider sign-ins.

## Your own proxy

To use an existing model proxy, pass its URL and the path to a key file:

```sh
matara docker up --model-proxy http://proxy.example.com:8317 /path/to/proxy-key
```

The URL must be reachable from the runner containers. The stack records the URL and copies the key to a private file.

Pass `--model-proxy` each time you start the stack with that proxy. Running `matara docker up` without it restores the built-in proxy and its saved sign-ins.
