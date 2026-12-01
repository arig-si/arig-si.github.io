---
title: Approving tool calls
description: Answer the tool permission requests that a harness raises during a Work Order.
---

This guide needs Matara 0.2.0 or newer.

## What an ApprovalRequest is

When a harness wants to run a tool and its own permission rules say it must ask first, the runner holds the call and sends the request to Matara. Matara records it as an ApprovalRequest on the Work Item. A person answers it, and the answer goes back to the held call. The runner does not answer by itself.

An ApprovalRequest shows the Station, the tool name and the tool's JSON arguments. When the harness gives no arguments, they are shown as unavailable. A request is `waiting`, `answered` or `closed`.

The Work Order's customer or an Owner can answer it.

## Turn asking on

A request appears only when the harness is set to ask. You set that in the Station profile's `harness_settings` in the Floor's `floor.yaml`. A Station's profile list needs exactly one `recommended: true`. A Floor that sets nothing asks nothing: Claude Code defaults to `bypassPermissions` and Codex to `agent-full-access`, so tool calls run without a prompt.

```yaml
# In a Station of floor.yaml
profiles:
  - name: careful
    harness: claude_code
    model: MODEL-NAME
    when: Work that needs a person to approve tool calls.
    recommended: true
    harness_settings:
      mode: default
```

For `claude-code`, `mode` can be `default`, `acceptEdits`, `plan` or `auto`. With `default`, Claude Code runs reads without asking and asks before each file edit, shell command and MCP tool call, unless a `permissions.allow` rule in `settings_json` covers it. That is a lot of requests: in a small job every shell command asked, including the Station's own git commands. `auto` lets Claude Code's classifier decide and asks less; in ordinary work it asked nothing. To be asked about particular tools only, use `auto` or an allow rule for the routine work, plus an `ask` rule for those tools under `permissions` in `settings_json`, for example `"ask": ["mcp__business__record"]`.

For `codex`, set `mode` to `permission-profile:container` for native on-request approvals. In the container this profile does not ask about shell commands; requests come from the approval mode you set on your MCP servers. For MCP servers declared on the Station, set `default_tools_approval_mode` and a per-tool `approval_mode` under `harness_settings.mcp_approvals`, keyed by the server's name; see [MCP servers](/guides/mcp-servers/#approvals-for-server-tools). They take `auto`, `writes`, `prompt` or `approve`. `prompt` asks for every call.

With `remote-acp`, settings are empty (`{}`). The remote agent decides what it asks about.

Matara's own tools never raise a request; the runner allows them itself.

Load the Floor with `matara floor load`, as described in [Work Orders from the command line](/guides/work-orders/#load-and-export-floors).

## The three answers

| Action | Effect |
|---|---|
| `allow_once` | Lets this call run. The harness asks again next time. |
| `reject` | Declines the call. The runner uses the harness's native refusal when it has one, and cancels otherwise. |
| `allow_for_work_item` | Lets this call run and stops the harness asking again, until this Work Item ends, for what the harness's own lasting grant covers. |

What that grant covers is the harness's choice. Claude Code grants the exact MCP tool, or the exact shell commands of the request; it offers no lasting grant for most single shell commands, so those offer only `allow_once` and `reject`. Codex grants the tool for its session. If the session is replaced during the Work Item, the harness may ask again.

Every request offers `reject` and at least one allow action. Which allow actions a request offers depends on the harness and the call, so not every request offers `allow_for_work_item`. Matara refuses an answer that was not offered.

## Answer a request

### In the browser screens

Open the Work Order. Its status reads **Waiting for an approval**, with a **needs you** link to a panel headed **Needs you · Approval requests**. Each request there shows the Station and tool, a title, the harness's reason when it gave one, and the arguments as JSON under **Arguments**. Below are the buttons for the offered actions: **Allow once**, **Reject**, and **Allow for this Work Item** when it is offered. The page updates when a request arrives or is answered.

On the Work Orders page, the Work Order is listed in the **Needs you** section with "1 approval waiting" under its state, and the count beside **Work Orders** in the navigation includes it.

### With the command line

```sh
matara wo answer-approval <approval request id> <action>
```

The action is `allow_once`, `reject` or `allow_for_work_item`. Find the ID with `matara wo show`, where **Needs you** lists each waiting request with its ID, Station, tool, full JSON arguments and offered actions. If you give an action that was not offered, the CLI prints the available ones.

`matara wo resume` also shows waiting ApprovalRequests. Type the request's choice (such as `a1`), then enter one of the offered actions exactly as shown.

### Over REST

These calls use a person's API token. See [REST API](/integrate/rest-api/).

| Call | Use |
|---|---|
| `GET /rest/v1/approval-requests` | List waiting requests. Filter with `work_order_id`, and page with `limit` and `after`. |
| `GET /rest/v1/approval-requests/{id}` | Read one request in any state. |
| `PUT /rest/v1/approval-requests/{id}/answer` | Answer with a body such as `{"action": "reject"}`. |

An answer that repeats an earlier one, or comes too late, returns a conflict (`409`). The `/rest/v1/items/{item_id}/approval-requests` paths are for the runner.

## While a request waits

The held call stays held. The runner keeps its heartbeat going and sets no deadline, so a request waits until someone answers or it closes. The runner is told of an answer straight away, and it also rereads the request after reconnecting and at its polling interval.

A request closes without an answer when the Work Order or Work Item ends, the run ends, or the runner loses the session or the held call. Answer requests while the Work Order is still running.

If a call needs a permission that Matara cannot offer an allow action for, the runner declines it and records the tool name in the Work Item history.
