---
title: Station images
description: Choose and build the Docker image a Station runs in.
---

This guide needs Matara 0.3.0 or newer.

A Station runs in a container. The Floor Revision's `runtime.docker.image` names the Docker image it starts from. Leave it out, or leave it blank, to use the default Station image of the installed release.

## Station images

The image supplies the tools and userland your Station's work needs. It does not need to contain the Runner, and it does not need to be built `FROM` the matarunner image.

Matara puts the Runner in the container for you. matara-docker copies the Runner and the harness adapters from the installed release into a volume. It mounts that volume read-only at `/opt/matara` in each Station container, then starts the Runner itself. Updating Matara gives the next container the new Runner. You do not rebuild your image.

Start from a compatible base and install what the Station needs. For example, this image is Debian stable slim plus Git and CA certificates:

```dockerfile
FROM debian:stable-slim
RUN apt-get update \
 && apt-get install -y --no-install-recommends git ca-certificates \
 && rm -rf /var/lib/apt/lists/*
```

Build it in the Docker daemon that runs the Stations, or publish it to a registry that daemon can pull from. Then name it in `floor.yaml`:

```yaml
runtime:
  docker:
    image: my-station:latest
```

### What does not run

- The image's `ENTRYPOINT` and `CMD` do not run, because Matara starts the Runner. Put preparation, such as starting services, in the [Station setup script](/guides/station-setup/).
- Matara mounts volumes at `/home/matarunner` and `/work`. They hide any files your image puts in those two directories.
- `/opt/matara` is reserved for the Runner. An image that declares a volume inside it is held.

### What the image needs

- Linux on the architecture of the Matara release, amd64 or arm64.
- A glibc userland that matches Debian stable, with its loader, `libstdc++.so.6` and `libgcc_s.so.1`. Stock Alpine uses musl and does not work with this release.
- An executable `/bin/sh`.
- Git on the Station's `PATH`.
- A writable `/tmp`.
- Trusted CA certificates, for HTTPS connections that use the image's trust store. Install any private CA roots those connections need.

The Runner starts as numeric user and group `1000:1000`, even when the image has no such account, with `HOME=/home/matarunner` and `/work` as its working directory. Both are writable volumes. Give any other path your tools need access to that numeric identity.

### When an image does not fit

Before it starts a Station, Matara checks the image. If the image cannot run the Runner, Matara holds the Work Item with the reason. `matara wo show` reports it like this:

```text
held, nobody runs it: its Station image is incompatible (The Station image needs a Debian-compatible glibc loader, libstdc++ and libgcc.)
```

It then prints a `matara wo retry` command with the held Work Item's id already filled in. Copy that line. The command takes the Work Item's id, not the Work Order's.

Fix the image, then retry. A retry checks the image again.
