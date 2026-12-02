---
title: Concepts
description: The terms Matara uses.
---

**Floor.** A workspace that defines how work is organized and run. Each Work Order uses a particular revision of the Floor.

**Station.** A role with instructions, skills and runner configuration. A Station supplies Work Items and can delegate to the Stations it is connected to.

**Work Order.** A submitted brief with a budget. It contains a root Work Item and any Work Items delegated from it. You create Work Orders, follow them and review what comes back.

**Work Item.** A request assigned to a supplying Station. The supplier commits to the request and returns a result for the customer to accept or send back.

**Budget.** The amount available to spend on a Work Item. A supplier can allocate some of it to child Work Items.

**Ask.** Something one side puts to the other during a Work Item. It can be a question ("Which format should we use?") or a direction ("Please use CSV."). An Ask stays open until the person or Station it is addressed to answers it. If the Work Item is accepted or cancelled first, Matara sets any still-open Asks to `closed`.

**Repository.** A Git repository associated with a Work Order. Stations use it to share code, and the submitter can clone it.

**ApprovalRequest.** A harness's request to run a tool, held until a person allows or rejects it. See [Approving tool calls](/guides/approvals/).

## How they fit together

You load a Floor, then submit a Work Order on it with a brief and a budget. The Work Order's root Work Item goes to the Floor's root Station, which can delegate parts of it to other Stations. Along the way Stations can use `ask` to open an Ask. When a Station uses `answer` on an Ask addressed to it, Matara records the reply and sets the Ask's state to `answered`. When the work is done, the delivery comes back to you to accept or send back with your reasons.
