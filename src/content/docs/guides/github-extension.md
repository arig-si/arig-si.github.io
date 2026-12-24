---
title: GitHub Extension
description: Let Stations work on your GitHub repositories with short-lived credentials limited to what each Station declares.
---

The GitHub Extension gives a Station short-lived GitHub App installation tokens for the repositories and permissions it declares on its Floor. An Owner connects a GitHub App, and each Station's repositories must be in one installation of it. Commits and pull requests show as the App's bot.

This guide builds on [Extensions](/guides/extensions/). The full reference is the [Extension's README](https://github.com/arig-si/matara-ext-github).

## Connect a GitHub App

A [matara-ce](/getting-started/quickstart/) environment already runs and registers the Extension.

1. As an Owner, open **Settings** in Matara and choose **Connect a GitHub App** on the GitHub card.
2. Create the private App in your personal account or in an organisation you name. GitHub then sends you back to Settings.
3. Choose **Install on more repositories**, select the account, choose **Only select repositories**, and select the repositories your Stations will use. For an organisation, an administrator allowed by its App policies has to take part.

## Declare it on a Station

Name the Extension on a Station in the Floor's `floor.yaml`, with the repositories and permissions the Station may use:

```yaml
- name: build
  worker:
    llm:
      harness:
        claude-code: { model: claude-sonnet-5-5 }
  extensions:
    si.arig.matara.github:
      repositories:
        - your-org/your-repo
      permissions:
        contents: write
        pull_requests: write
```

- `repositories` lists 1 to 50 distinct `owner/name` repositories (names are matched without regard to case). All of them must belong to one GitHub account and to the same active installation of the App.
- `permissions` is a map of repository permissions, each set to `read` or `write`, and it must not be empty. The accepted names are `contents`, `pull_requests`, `issues`, `checks`, `actions`, `workflows` and `metadata`. `metadata` can only be `read`, and `workflows` can only be `write`. Ask only for the level the work needs. Account and organisation permissions are not part of the grant.
- A Station gets only what it declares, and it cannot widen that when it asks for a token. For work across installations, use separate Station declarations.

Check that the Floor's Extension is registered:

```sh
matara floor extension status FLOOR
```

## In the Workbench

Before the agent starts, and before the Station's [`setup` script](/guides/station-setup/), the Extension:

- installs `gh` when the image has none;
- signs `gh` and Git in for GitHub.com over HTTPS, so use HTTPS remotes;
- sets the Git identity, so that commits, including `git commit -s` sign-offs, are attributed to the App's bot. The name is `<floor>-r<revision>-<station>`, for example `github-example-r3-build`.

Tokens last up to an hour and are renewed while the Workbench exists.

## When the Extension refuses

GitHub's own repository rules and your organisation's policies still apply to the tokens. If the Extension cannot give the Station a token, Setup fails, the Work Item is held and `matara wo show` gives the reason. The usual ones:

- The repository is not in the installation: give the App access to it.
- The installation lacks a permission or level the Station asks for: grant it.
- The repositories are in different installations or accounts: use separate Stations.
- The installation is suspended: resume it.
- No GitHub App is connected: connect one in Matara's Settings.

## Another Matara

To run the Extension next to your own Matara server, or to use an existing GitHub App, follow the [README](https://github.com/arig-si/matara-ext-github#run-and-register-it).
