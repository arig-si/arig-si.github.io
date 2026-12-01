---
title: Extensions
description: Connect your own HTTP service to Matara so Stations can call it, with the Station's context attached.
---

This guide needs Matara 0.3.0 or newer.

An Extension is a separate HTTP service that your installation works with, such as a ticket system or an internal API. An Owner registers it once for the whole installation. A Station that names it in the Floor can then call it through Matara. Matara adds a key that proves the call came from Matara, and tells the service which Floor, Station and Work Item is calling.

Extensions work with Claude Code and Codex Stations. A Station with a `remote-acp` profile cannot name Extensions; Floor load refuses it.

## Register the Extension

As an Owner, register the service with its identifier, a lowercase reverse-domain name, and its address, an absolute `http` or `https` URL with no credentials, query or fragment:

```sh
matara extension register com.example.tickets https://tickets.example/api/
```

Registering prints the key once, as the last tab-separated column of the output, or the `key` field with `-o json`. `list` never shows it. To keep it off your screen, send the output to a private file:

```sh
matara extension register com.example.tickets https://tickets.example/api/ -o json > registration.json
```

Store the key in the service's own configuration: the service uses it to check that a call came from Matara. Registering the same identifier again replaces the key.

| Command | Use |
|---|---|
| `matara extension register IDENTIFIER ADDRESS` | Register an Extension, or replace its key. |
| `matara extension list` | List registered Extensions. |
| `matara extension remove IDENTIFIER` | Remove an Extension. |

Matara stores the key encrypted with `MATARA_SECRETS_KEY`, the same key that encrypts Floor secrets. Rotating that key with the re-encrypt command covers Extension keys too; see [MCP servers](/guides/mcp-servers/#the-encryption-key).

## Name it on a Station

In the Floor's `floor.yaml`, list the Extensions a Station uses under `extensions:`, keyed by identifier. Anything under the identifier is data for the service. Matara stores it as written and passes it on with each call.

```yaml
- name: clerk
  extensions:
    com.example.tickets:
      queues: [billing, returns]
      may: { read: true, close: false }
  profiles:
    - name: claude
      harness: claude_code
      model: MODEL-NAME
      when: Ticket work.
      recommended: true
```

A Station reaches only the Extensions it names. To check that every Extension a Floor names is registered:

```sh
matara floor extension status FLOOR
```

Matara refuses new Work Orders on a Floor that names an unregistered Extension, with `409` and a message such as "Station clerk requires Extension com.example.tickets, which is not registered."

## Call it from a Station

Inside a Station's container, call the Extension through Matara with the Station's own token:

```sh
curl -fsS -H "Authorization: Bearer $MATARA_TOKEN" \
  "$MATARA_URL/work_items/$MATARA_WORK_ITEM_ID/extensions/com.example.tickets/session"
```

Everything after the identifier is appended to the registered address, together with the query. With the address `https://tickets.example/api/` or `https://tickets.example/api`, the call above reaches `https://tickets.example/api/session`. Paths with `.` or `..` segments are refused. A Station that calls an Extension it does not name gets `404`, and no request is sent.

A [setup script](/guides/station-setup/) is a good place for a first call, for example to fetch a session file the harness then uses.

## What the service receives

Matara does not pass on the Station's token. Instead it adds three headers, replacing any copies the caller sent:

| Header | Value |
|---|---|
| `X-Matara-Extension-Key` | The key from registration. |
| `X-Matara-Context` | JSON, encoded as unpadded base64url: `floor_id`, `floor_name`, `revision_id`, `station_id`, `station_name`, `work_order_id`, `work_item_id` and `run`. |
| `X-Matara-Station-Data` | The Station's data under the identifier, as JSON encoded the same way. |

The service should check that exactly one `X-Matara-Extension-Key` header matches its key, using a constant-time comparison, and reject the call otherwise. Use HTTPS when the call crosses a network you don't trust.

Matara forwards the method, body (up to 8,000,000 bytes), status and response as they are, and returns redirects to the caller. It waits up to 20 seconds to connect, then sets no deadline and never retries, so a call that failed may still have run. The call is cut off if the Work Item ends.

For the full details, see [Writing an Extension](https://github.com/arig-si/matara/blob/main/docs/writing-an-extension.md) in the matara repository.
