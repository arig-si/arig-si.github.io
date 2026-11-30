---
title: Develop Matara
description: Contribute to Matara.
---

Contributors start at [arig-si/matara-ce](https://github.com/arig-si/matara-ce), the repository that holds the example Floors and the development environment for Matara's components.

## Components

The `matara` command downloads and runs these for you, so you never install them directly. You only need them to change Matara itself.

| Component | Description |
|---|---|
| [matara](https://github.com/arig-si/matara) | Coordinates work across agents: submit a brief and budget, then follow assignments, questions, spending and results in the web interface; also provides the APIs. |
| [matarunner](https://github.com/arig-si/matarunner) | Executes one Work Item on behalf of its supplying Station, driving the agent harness and reporting progress, usage and transcripts. |
| [matara-cli](https://github.com/arig-si/matara-cli) | The `matara` command: starts a local Matara with Docker or connects to an existing one to load Floors, submit and follow Work Orders, and act on deliveries. |
| [matara-docker](https://github.com/arig-si/matara-docker) | Runs Work Items in Docker containers on one machine. |

## Contributing

Pull requests are welcome. Sign off your commits for the DCO with `git commit -s`.

Questions, ideas and feedback: [Discussions](https://github.com/arig-si/matara-ce/discussions).
