---
title: Work Orders from the command line
description: Create, follow, retry, download and review Work Orders, and load Floors.
---

## Create a Work Order

```sh
matara wo create work-orders/example/ --floor product-development --budget 12.50
matara wo create brief.md -f product-development -b 5 -i spec.pdf -i data/ --yes --detach -o text
```

Give a Markdown file, or a folder with `work-order.md` and optional `inputs/`. YAML front matter accepts `floor`, `title`, `budget`, `customer`, `acceptance`, `due` and `profile`. Flags override front matter. The Floor accepts a name or id and falls back to `MATARA_FLOOR`. The first Markdown heading is the default title, and the Markdown body is the request.

Give the budget in dollars and cents, up to two decimal places. `--due` takes a date as `YYYY-MM-DD`, and `--profile` selects the root Station's run profile. Each `--input` adds a file or folder.

`--dry-run` prints the proposed uploads and submit body without writing. Otherwise the CLI prints a summary and asks for confirmation; pass `--yes` to skip it, including in scripts. The result goes to stdout as JSON, or as the Work Order id with `-o text`.

After creating the Work Order, the CLI monitors it on stderr every two seconds until it ends or needs the customer. Pass `--detach` to exit as soon as it is created. Ctrl-C detaches.

## Follow, show and list

```sh
matara wo resume <id>
matara wo answer <ask id> --text TEXT
matara wo answer <ask id> --file PATH
matara wo show <id> [--watch]
matara wo list [--floor FLOOR] [--all]
```

`resume` shows the state, spend and open [Asks](/concepts/), polling every two seconds. To answer interactively, choose the number shown next to an Ask addressed to you, enter an answer, then enter a line containing only `.` to send it. Ctrl-C detaches.

To answer noninteractively, use the [REST API](/integrate/rest-api/) to list open Asks addressed to you with `GET /rest/v1/orders/{work_order_id}/asks?state=open&addressed_to=me`. Look for your Ask in the response's `data` array. To check the next page, pass a non-null `next_after` value as `after`, keeping the same filters. Once you find the Ask, pass its `id` to `matara wo answer`. Use `--text` to send text directly or `--file` to read the answer from a UTF-8 file.

`show` displays state, spend, the Floor's commitment, the item tree, **Needs you**, **Trouble** and **Recent**. `--watch` refreshes every two seconds until the Work Order ends or needs the customer.

When a harness asks permission to run a tool, the request shows under **Needs you** and in `resume`. Answer it with `matara wo answer-approval <approval request id> <action>`. See [Approving tool calls](/guides/approvals/).

`list` shows the latest 20 Work Orders, newest first. `--all` follows every page. Both default to text; use `-o json` for structured output.

## Retry or add budget

```sh
matara wo retry <item id> [--reason TEXT]
matara wo budget <work order id> --add <USD>
```

`retry` asks Matara to release the hold on a Work Item. `budget` adds a dollar amount, such as `0.30`, to the Work Order's root item. Both send the action without a prompt. Matara decides whether to allow it, and the CLI prints any refusal.

## Download and review a delivery

```sh
matara wo download <id> [--out DIR] [--round N] [--force]
matara wo accept <id>
matara wo reject <id> --reason TEXT | --reason-file FILE
matara wo amend <id> --reply TEXT | --reply-file FILE [--title TITLE] [--request-file FILE]
matara wo cancel <id> [--reason TEXT | --reason-file FILE]
```

`download` saves the latest delivery, or the selected round, into `./<last 8 of the id>-round-<N>/` by default. Use `--force` to add files to an existing nonempty directory. The CLI verifies File digests and clones returned git bundles beside the saved bundles when Git is available.

`accept` ends the Work Order. `reject` sends it back for another round with your reason. `amend` sends a reply and can replace the title or request. `cancel` stops the remaining work. These commands show the Work Order and ask before sending; pass `--yes` to skip confirmation.

## Load and export Floors

A Floor folder describes one revision with `floor.yaml`, Station prompts and jobs under `stations/`, and Skill folders under `skills/`.

```sh
matara floor load floors/product-development --make-default
matara floor export "Product Development" --out floors/exported
```

`load` matches the Floor name in `floor.yaml`, or takes a Floor ID with `--floor`. It creates the Floor when needed and forks its default revision (or the one given with `--from-revision`). A successful load makes the fork the default when it was based on the empty default revision or when you pass `--make-default`. A failed load leaves the previous default in place.

`export` writes to a new or empty folder and uses the default revision unless you give `--revision`. Both print JSON, or with `-o text` the IDs or path.
