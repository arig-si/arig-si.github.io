---
title: Extensions
description: Connect your own service to Matara to prepare the Workbenches of Stations.
---

An Extension is a separate program that Matara connects to over a WebSocket, such as the [GitHub Extension](/guides/github-extension/). It can prepare a Station's Workbench before the agent starts.

To write one, see [Writing an Extension](https://github.com/arig-si/matara/blob/main/docs/writing-an-extension.md) and the [Extension protocol](https://github.com/arig-si/matara/blob/main/docs/extension-protocol.md).

## Register the Extension

As an Owner, register it with its identifier, a lowercase reverse-domain name, and the `ws://` or `wss://` URL Matara connects to:

```sh
matara extension register com.example.tickets wss://tickets.example/matara
```

Registering prints a key once. Give it to the Extension, which uses it to check that Matara is the caller. To keep it off your screen, send the output to a private file:

```sh
(umask 077; set -C; matara extension register com.example.tickets wss://tickets.example/matara -o json > tickets-registration.json)
```

Registering the same identifier again replaces the URL and the key.

| Command | Use |
|---|---|
| `matara extension list` | List registered Extensions. |
| `matara extension disable IDENTIFIER` | Turn an Extension off, keeping its URL and key. |
| `matara extension enable IDENTIFIER` | Turn it on again. |
| `matara extension remove IDENTIFIER` | Remove it. |

While an enabled Extension is not connected, Matara starts no Work Item. Disable or remove one that you stop for good.

## Name it on a Station

In the Floor's `floor.yaml`, list the Extensions a Station uses under `extensions`, keyed by identifier. What is under the identifier is configuration for that Extension.

```yaml
- name: clerk
  worker:
    llm:
      harness:
        claude-code: { model: claude-sonnet-5-5 }
  extensions:
    com.example.tickets:
      queues: [billing, returns]
```

To check that every Extension a Floor names is registered:

```sh
matara floor extension status FLOOR
```

Matara refuses new Work Orders on a Floor that names an unregistered Extension.
