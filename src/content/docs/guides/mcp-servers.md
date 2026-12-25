---
title: MCP servers
description: Give a Station access to your own HTTP MCP server, with headers kept as Floor secrets.
---

A Station can declare HTTP MCP servers. The harness sees each one as an MCP server at Matara's address. Matara forwards its calls to your server and adds the headers you declared, including values kept as secrets on the Floor. The secret value stays in Matara: the agent never receives it.

Declared servers work with Claude Code Stations. They must be HTTP servers: servers started as a local command, and servers that sign in with OAuth, are not supported.

## Declare the server

Add `mcp_servers` to a Station in the Floor's `floor.yaml`.

```yaml
floor: CRM
top_group:
  name: crm
  root_station: sales
  stations:
    - name: sales
      mcp_servers:
        - name: crm
          url: http://host.docker.internal:8787/mcp
          headers:
            Authorization: { secret: crm-token }
            X-Tenant: acme
      worker:
        llm:
          harness:
            claude-code: { model: claude-sonnet-5-5 }
```

- `name` is unique within the Station. `matara` is reserved for Matara's own server.
- `url` is an absolute `http` or `https` URL, without credentials or a fragment.
- A header value is either text, or `{ secret: NAME }` for a value stored on the Floor. A secret supplies the whole header value, so for a bearer token store `Bearer ` and the token together.
- Header values, literal or stored, are a single line of ASCII with no surrounding spaces and no trailing newline.

### Reaching a server on your machine

In a matara-ce environment Matara runs in Docker, so use `host.docker.internal` to reach a server on your machine. Docker Desktop provides that name; the environment does not add it on native Linux.

## Store the secret

Load the Floor, then check which secrets it needs. On a new Floor the secret shows as `missing`.

```sh
matara floor load floors/crm --make-default
matara floor secret status CRM -o text
```

As an Owner, set the secret from a private file that holds the whole header value with no trailing newline, then check again.

```sh
matara floor secret set CRM crm-token --file ./crm-header.txt
matara floor secret status CRM -o text
```

| Command | Use |
|---|---|
| `matara floor secret set FLOOR NAME --file PATH` | Set or replace a secret. `--stdin` reads it from a pipe instead. |
| `matara floor secret list FLOOR` | List the Floor's secret names and when each was set. Values are never shown. |
| `matara floor secret status FLOOR` | Show each secret the Default Revision needs as `set` or `missing`. `--revision ID` checks another Revision. |
| `matara floor secret delete FLOOR NAME` | Delete a secret. |

A secret is 1 to 8192 bytes. A Floor export carries only the reference, never the value.

While a secret the Floor needs is missing, Matara refuses new Work Orders on that Floor and names the Station and the secret.

### The encryption key

Matara encrypts Floor secrets with `MATARA_SECRETS_KEY`, at least 32 characters. The key is separate from `SECRET_KEY_BASE`, so you can rotate that one and stored secrets stay readable. Matara releases refuse to start without the key, or with one that is too short.

If the key doesn't match the stored secrets, Matara still starts, but it can't read them. A call that needs one of them fails before anything is sent to your server. Restore the right key, or set the secrets again.

To rotate the key on your own installation:

1. Set `MATARA_SECRETS_KEY_PREVIOUS` to the old key and `MATARA_SECRETS_KEY` to a new one, then restart. Matara reads with either key and writes with the new one.
2. Run `bin/matara eval "MataraOps.Release.reencrypt_secrets()"`. It re-encrypts every stored secret in one transaction. If any secret can't be read with either key, it changes nothing and reports how many.
3. Remove `MATARA_SECRETS_KEY_PREVIOUS` and restart.

## Use it in a Work Order

Nothing else is needed: the harness sees the server as `crm` and can call its tools. Name the tool in the brief if you want it used.

```sh
matara wo create crm-check.md --floor CRM --budget 2 --yes
```

Matara reads the secret's current value for each call, so a replaced secret takes effect on the next call.

## Long tool calls

Matara waits up to 20 seconds to connect to your server. After that it sets no deadline and never retries a call. The harness has its own limit.

## When the server fails

If a call fails, the harness is told whether the request reached your server.

If your server cannot be reached when the Station starts, the harness does not list its tools at all, and the Station works without them. Failed calls are not recorded in the Work Order's history; look in the Station's transcript.
