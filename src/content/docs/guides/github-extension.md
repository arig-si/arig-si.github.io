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

If GitHub refuses the local HTTP address for the App creation or callback, use an HTTPS address for the Owner page, or connect an existing GitHub App as described in the README.

`matara docker extension disable github` stops the Extension and removes its registration. Its data volume stays, so enabling it again picks up the connected App.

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

- `repositories` lists 1 to 500 exact `owner/name` repositories. Each one must belong to the same active installation of the App.
- `permissions` is a map of repository permissions with `read` or `write` levels. Ask only for the level the work needs. The permissions the Extension's App requests are `contents`, `pull_requests`, `issues`, `checks`, `actions`, `workflows` and `metadata`. Account and organisation permissions are not part of the grant.
- A Station gets only what it declares, and it cannot widen that when it asks for a token. For work across installations, use separate Station declarations.

Check that the Floor's Extension is registered:

```sh
matara floor extension status FLOOR
```

## Add `gh` to the Station image

The Station image needs stock GitHub CLI (`gh`) and the helper that `setup` runs. Copy the helper from the Extension image. For example, on top of a Debian-based runner image:

```dockerfile
FROM YOUR-RUNNER-IMAGE
USER root
RUN apt-get update \
 && apt-get install -y --no-install-recommends gh \
 && rm -rf /var/lib/apt/lists/*
COPY --from=ghcr.io/arig-si/matara-ext-github:latest /usr/local/bin/github-station-login /usr/local/bin/github-station-login
USER 1000:1000
```

Build the Station image for the same platform as the Extension image. The README has a complete worked Floor and a smoke test you can run on a disposable repository.

When the Station starts, setup asks the Extension for a token and signs in `gh` and Git for GitHub.com over HTTPS, so use HTTPS remotes. Tokens last up to an hour, and the helper renews the login in the background while the container runs.

## Commits and pull requests

Setup configures Git so that commits are attributed to the App:

- The name defaults to `<floor-name>-r<revision>-<station-name>`, with the Floor name lowercased and runs of other characters turned into a single hyphen. To choose another name, set `setup: 'github-station-login --commit-name "My Station"'`.
- The e-mail is the App's bot address, so commits and pull requests show as the App's bot on GitHub.
- A `git commit -s` sign-off uses the same identity.

## When the Extension refuses

GitHub's own repository rules and your organisation's policies still apply to the tokens. If the Extension cannot give the Station a token, for example because the repository is not covered by the installation or the requested permissions are not granted, setup fails. As with any [setup script](/guides/station-setup/#when-the-script-fails), a failed setup holds the Work Item before the harness starts, and the end of its output is shown on the Work Order page and in `matara wo show`.

## Run it next to a non-local Matara

You can run `ghcr.io/arig-si/matara-ext-github:latest` yourself, on a private network that your Matara server can reach, and register it with `matara extension register si.arig.matara.github ADDRESS`. It needs a persistent volume at `/data` and a browser route for the Owner page, and the Owner page's public address and keys are set through environment variables. The [README](https://github.com/arig-si/matara-ext-github) covers the details, including connecting an existing GitHub App instead of creating one.
