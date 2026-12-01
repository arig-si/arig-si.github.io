---
title: GitHub Extension
description: Let Stations work on your GitHub repositories with short-lived credentials limited to what each Station declares.
---

This guide needs Matara 0.3.0 or newer.

The GitHub Extension gives a Station short-lived GitHub App installation tokens for the repositories and permissions it declares on its Floor. The Owner connects one private GitHub App to the Extension, so one installation works with one GitHub account. Stations use stock `gh` and Git over HTTPS, and their commits and pull requests show as the App's bot.

This guide builds on [Extensions](/guides/extensions/) and [Station setup scripts](/guides/station-setup/). The full reference is the [Extension's README](https://github.com/arig-si/matara-ext-github).

## Start it in a local stack

Start a local stack with the Extension enabled:

```sh
matara docker up --extension github
```

For a stack that already exists, enable it instead:

```sh
matara docker extension enable github
```

Enable prints the Owner link for the Extension. Open it in your browser exactly as printed, with the port and the `/#key=...` part included, and keep it private: the link grants Owner access. Run the enable command again to get the link again.

In the Owner page:

1. Choose the personal account flow, or enter the GitHub organisation's login.
2. Continue to GitHub and confirm creating the private App in that account. Finish the callback in the same browser session.
3. Follow the installation link, select the account, choose **Only select repositories**, and select the repositories your Stations will use. For an organisation, an administrator allowed by its App policies has to take part.
4. Back on the Owner page, check that the installation and repositories are the ones you intended.

The local stack always serves the Owner page over plain HTTP at 127.0.0.1. If GitHub refuses that address, run the Extension yourself behind HTTPS (see the last section), or connect an existing GitHub App as described in the README.

`matara docker extension disable github` stops the Extension and removes its registration. Its data volume stays, so enabling it again picks up the connected App. Enabling it again prints a new Owner link.

## Declare it on a Station

Name the Extension on a Station in the Floor's `floor.yaml`, with the repositories and permissions the Station may use, and run `github-station-login` as its setup:

```yaml
- name: build
  extensions:
    si.arig.matara.github:
      repositories:
        - your-org/your-repo
      permissions:
        contents: write
        pull_requests: write
  setup: github-station-login
  profiles:
    - name: default
      harness: codex
      model: MODEL-NAME
      when: Work in the selected GitHub repository.
      recommended: true
```

- `repositories` lists 1 to 500 distinct `owner/name` repositories (names are matched without regard to case). All of them must belong to one GitHub account and to the same active installation of the App.
- `permissions` is a map of repository permissions, each set to `read` or `write`, and it must not be empty. The accepted names are `contents`, `pull_requests`, `issues`, `checks`, `actions`, `workflows` and `metadata`. `metadata` can only be `read`, and `workflows` can only be `write`. Ask only for the level the work needs. Account and organisation permissions are not part of the grant.
- A Station gets only what it declares, and it cannot widen that when it asks for a token. For work across installations, use separate Station declarations.

Check that the Floor's Extension is registered:

```sh
matara floor extension status FLOOR
```

## Add `gh` to the Station image

The Station image needs stock GitHub CLI at `/usr/bin/gh`, plus `git` and `curl` at `/usr/bin` (the matarunner image already has `git` and `curl`), and the helper that `setup` runs. The helper is a compiled Linux binary built on Debian trixie, so use a Debian trixie based Station image. Copy the helper from the Extension image. For example, on top of such a runner image:

```dockerfile
FROM YOUR-RUNNER-IMAGE
USER root
RUN apt-get update \
 && apt-get install -y --no-install-recommends gh \
 && rm -rf /var/lib/apt/lists/*
COPY --from=ghcr.io/arig-si/matara-ext-github:latest /usr/local/bin/github-station-login /usr/local/bin/github-station-login
USER 1000:1000
```

Build the Station image for the same CPU platform (amd64 or arm64) as the Extension image, because the helper is a compiled program copied as is. The README has a complete worked Floor and a smoke test you can run on a disposable repository.

When the Station starts, setup asks the Extension for a token and signs in `gh` and Git for GitHub.com over HTTPS, so use HTTPS remotes. Tokens last up to an hour, and the helper renews the login in the background while the container runs.

## Commits and pull requests

Setup configures Git so that commits are attributed to the App:

- The name defaults to `<floor>-r<revision>-<station>`: the Floor name in lowercase with every run of characters other than ASCII letters and digits turned into one hyphen (for example `GitHub Example` becomes `github-example`), then `-r` and the Revision number, then the Station name unchanged. For Revision 3 of that Floor and Station `build` that is `github-example-r3-build`. To choose another name, set `setup: 'github-station-login --commit-name "My Station"'`.
- The e-mail is the App's bot address, so commits and pull requests show as the App's bot on GitHub.
- A `git commit -s` sign-off uses the same identity.

## When the Extension refuses

GitHub's own repository rules and your organisation's policies still apply to the tokens. If the Extension cannot give the Station a token, for example because the repository is not covered by the installation or the requested permissions are not granted, setup fails. As with any [setup script](/guides/station-setup/#when-the-script-fails), a failed setup holds the Work Item before the harness starts. `matara wo show` and the Work Order page show "Station setup failed (exit status 1)." followed by the setup output, which ends with a line like `github-station-login: Install the GitHub App and give it access to your-org/your-repo.` Only a person sees this output, and it goes away once the Work Item moves on.

The usual reasons the Extension gives are:

- The repository is not in the installation: install the App and give it access to the repository.
- The installation lacks a permission or level the Station asks for: grant the installation that access.
- The repositories are in different installations or under more than one GitHub account: use separate Station declarations.
- The installation is suspended: resume it.
- No GitHub App is connected: connect one on the Extension's Owner page first.

## Run it next to a non-local Matara

You can run `ghcr.io/arig-si/matara-ext-github:latest` yourself, on a private network that your Matara server can reach, and register it with `matara extension register si.arig.matara.github ADDRESS`. It needs a persistent volume at `/data` and a browser route for the Owner page, and the Owner page's public address and keys are set through environment variables. The [README](https://github.com/arig-si/matara-ext-github) covers the details, including connecting an existing GitHub App instead of creating one.
