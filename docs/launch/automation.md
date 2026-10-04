# Launch automation and operator runbook

The launch queue is `launch-tasks.json`. `intent.md` states the outcome; `build.md` defines the launch work. The dependency-free Node runner executes approved local handlers, saves progress, waits on blockers, and resumes after a process restart. It does not turn a passing syntax check into a finished Expo Hall or a live commercial service.

As of 4 October 2026, deterministic execution is implemented. The cloud Codex request returned HTTP401 despite a signed-in status. A subsequent actual ephemeral read-only request on the Mini passed at 10:42:29 UTC using its existing account; see `mini-worker-readiness.json`. The exact published runner probe subsequently passed at 11:31:33 UTC, and one actual bounded artifact passed independent review; see [proof custody](worker-proof/20261004/README.md). The normal-user Mini LaunchAgent is installed. STOP and explicit restart safety passed; the actual managed81-task graph,67syntax checks and168tests passed on a518476 with unchanged inputs. The watcher is active and idle awaiting reviewed work; actual reboot/full-source feature execution remain separate gates. No credential file was opened or paid fallback dispatched.

## Start, inspect, stop and resume

Run from the Coastal-Pavilion checkout with Node 22 or later (verified here with Node 24.19.0):

```sh
node tools/automation/runner.mjs validate
node --test tools/automation/runner.test.mjs
node tools/automation/runner.mjs once
node tools/automation/runner.mjs status
```

`once` processes currently ready tasks until no more work is eligible. It does not wait through future backoff or wait for a person. To keep observing the queue while the terminal and machine remain available:

```sh
node tools/automation/runner.mjs watch --interval-ms 5000
```

Use another terminal to issue commands:

```sh
node tools/automation/runner.mjs stop
node tools/automation/runner.mjs resume --interval-ms 5000
node tools/automation/runner.mjs cancel L008
node tools/automation/runner.mjs retry L008
```

`stop` leaves a persistent STOP marker and asks the worker to terminate its owned child commands. `resume` explicitly clears that marker and watches the existing queue. `cancel` persists a task cancellation; `retry` clears cancellation and begins a new bounded attempt series. An authoritative `completed`, `cancelled` or `blocked` task must first be corrected in `launch-tasks.json`; a runtime command does not override the source plan. `--max-tasks 1` provides a bounded operator run; watch otherwise has no implicit task-count stop.

Ctrl+C and SIGTERM request a graceful stop. A second worker is refused before running any task. The actual local mutex is an OS-held loopback socket derived from the canonical state-directory path; a process crash releases it. `lock.json` is an advisory receipt rather than a stale filesystem lock. Different state directories that happen to map to the same port fail closed. This mutex applies to one machine, not multiple hosts sharing a network filesystem.

## Task execution contract

Each task has a stable `id`, `title`, `dependencies`, authoritative `status`, and `execution.mode`:

| Mode | Behavior |
| --- | --- |
| `automatic` | Execute a fixed local registry handler once dependencies have current completion evidence. |
| `agent` | Require enabled operator configuration, a current successful provider probe, and reviewed paths; stage artifacts in an isolated workspace. |
| `manual` | Wait for an operator action and source-plan evidence. |

Authoritative statuses are `pending`, `in_progress`, `completed`, `blocked`, and `cancelled`. Runtime statuses also include `waiting_dependencies`, `waiting_manual`, `running`, `recovery_wait`, `interrupted`, `failed`, and `review_required`. `blockers` and `evidence` are arrays of strings. The runner updates runtime state; it never rewrites the authoritative queue itself.

The registry accepts these handler names only. A task cannot supply an executable, shell script, command string, URL, or provider command:

| Handler | Real work |
| --- | --- |
| `validate-plan` | Validate IDs, dependency graph, execution modes, limits and paths; require populated root intent/build files. |
| `js-syntax` | Enumerate repository JavaScript tools and run `node --check` on each. |
| `purchase-tests` | Run purchase CLI, host-adapter, product-advice and commercial-draft Node test suites (35 contracts, including bounded offline feed/HTTP fixtures). |
| `launch-tests` | Enumerate and run implemented `tools/launch/*.test.mjs` suites; block if absent. |
| `automation-tests` | Enumerate and run this runner’s actual Node tests. |
| `codex-task` | When explicitly enabled and probed, launch a bounded isolated Codex task and produce reviewable artifacts. |

Default automatic attempts are 3; task overrides must be 1–5. The default timeout is 120 seconds; permitted overrides are 100 milliseconds to 10 minutes. Backoff doubles from 1 second and is capped at 30 seconds. A crashed or stopped attempt consumes its saved attempt. After the limit, the task remains failed until explicit retry or a relevant source/intent change. Blocked work does not consume repeated attempts. Other independent tasks continue.

Completed automatic work remains idle until its relevant source files, task intent, dependency source fingerprints, or Git revision change. The runner does not rerun identical passing checks every watch cycle. Source changes during a job invalidate its result. Plan edits during execution also prevent that run from completing the task.

## Receipts, recovery and completion

Local state stays under `work/automation/`:

- `state.json`: current queue status, saved attempts, backoff and active ownership.
- `receipts/<runId>.json`: terminal structured evidence with task/plan hashes, Git revision, input hashes, before/after source fingerprints, attempt and result.
- `receipts/<runId>.result.json`: bounded worker result; this alone is not a launch acceptance receipt.
- `receipts/<runId>.log`: local command output, capped at 2 MB per attempt.
- `commands/`: immutable cancel/retry requests; consumed command IDs are saved before removing requests; `STOP`: durable stop request.
- `provider-status.json` and `worker-config.json`: operator controls for the prepared adapter.
- `agents/<runId>/`: isolated staged files; agent artifact manifests live beside receipts.

State writes use temporary files, file sync and atomic rename (directory sync also applies on POSIX). Receipts remain available across process restarts. A replacement worker waits if a previous owned wrapper is still alive. A parent-lifetime stdin lease aborts the wrapper and its owned command groups when the parent dies. Recovery records unfinished work as interrupted and resumes within the saved attempt limit. It does not silently declare a half-finished job successful.

Automatic completion means that named handler passed against its recorded sources. It does not approve other launch tasks. Manual gates need recorded external evidence. Agent success produces `review_required`, never `completed`: the agent’s response cannot approve its own deliverable. The operator or independent reviewer checks the artifact manifest, verifies the acceptance criteria, checks original hashes still match, deliberately integrates the approved files, runs the appropriate independent tests, then updates the source task with its evidence.

Avoid committing runtime state, logs, private configuration or staged workspaces. Promote a selected nonsensitive receipt into an owned evidence directory only after reviewing its contents.

## Activating the prepared agent adapter

Use the actual selected host. The Mini account passed an independent request; its own checkout has now passed this runner's explicit probe and a bounded staged-artifact proof. For a failing account, repair through the normal operator sign-in flow before probing. The cloud failure must not be replaced by an invented success:

```sh
codex login
node tools/automation/runner.mjs probe
```

`probe` performs one read-only request and saves a small status receipt. It has a 90-second cap and does not print or read stored credentials. Failure leaves the adapter unavailable. Watch never runs this provider probe automatically. A successful receipt is valid for 24 hours; quota, authentication and provider outages can still interrupt later work.

Copy the operator configuration template to `work/automation/worker-config.json`, then change `workerEnabled` to `true` after the successful probe:

```json
{
  "workerEnabled": true,
  "provider": "codex"
}
```

The task must name `codex-task` and carry reviewed file contracts. For example:

```json
{
  "id": "L008",
  "title": "Prepare the twelve-zone programme register",
  "dependencies": [],
  "status": "pending",
  "execution": {
    "mode": "agent",
    "handler": "codex-task",
    "allowedPaths": ["docs/launch/zone-programme.json"],
    "referencePaths": ["intent.md", "build.md", "docs/launch/journeys.md"],
    "maxAttempts": 2,
    "timeoutMs": 180000
  }
}
```

The adapter copies those specific inputs and reference snapshots into `work/automation/agents/<runId>`. It invokes the existing Codex CLI with `workspace-write`, no interactive approvals, no model override, and no paid-provider fallback. Sandbox failures become failures rather than approval bypasses. The fixed prompt prohibits pushes, deployment, outreach, credentials, purchasing and background services. Outputs outside the reviewed artifact paths, symlinks, altered/deleted references, or oversized files fail acceptance. Original repository files are not automatically overwritten. The manifest records their original hashes and each staged artifact hash.

This is a narrow artifact-production adapter. It does not currently offer a complete project checkout, install dependencies, run every repository's required gates, or independently review/apply feature changes. Implementing a full source/worktree builder with repository-specific `AGENTS.md` rules, verified tool availability, task-scoped runtime tests and independent review is a separate launch task. The queue must not classify all unfinished feature work as unattended solely because this adapter exists.

L066 and L067 are supervised implementation tasks. Source tasks with no reviewed output paths wait on L067; completing L067 requires populating their repository/path/test contracts and assigning a registered tested feature handler before dispatch. The current `codex-task` artifact adapter cannot run them with empty paths. An active reviewed work session can implement these tasks independently of unattended-provider availability.

## What keeps working, and what still needs infrastructure

The runner preserves progress across local restarts. It does not keep this chat running after the turn, keep a sleeping machine awake, reconnect the private Mini renderer, schedule promotion, deploy a site, take payments, or send messages. A local watch can continue checks while this machine remains available; inspect `work/automation/state.json` and `lock.json` for its actual process/state. A normal-user Mini LaunchAgent is installed; actual STOP and explicit restart safety passed. Its actual managed checks passed and the watcher is active. Pausing with STOP for reviewed source transitions and deliberately resuming retains all earlier receipts. No cloud compute job or paid generation was started.

The existing Windows overnight supervisor and paired PC/Mini render queue remain separate systems. They rely on their documented local machines, addresses, tools and source scene, and do not establish that the Expo Hall has passed visual acceptance. Their historical start commands should be used only on those matching machines.

True unattended availability needs an operator-managed always-on host or service with this checkout, supported Node, retained `work/automation` storage, restart policy and monitoring. A temporary cloud workspace is not durable hosting. Carry this directory and selected state forward before replacing the workspace. First validate local bounded operation; then configure the persistent host as its own reviewed operational task. Do not mistake an unstarted watch command for a continuously running service.

## Verification

The automated suite exercises graph/path validation, duplicate locks, dependency waits, restart persistence, bounded failure/backoff/retry, source changes, cancellation, durable stop, crash recovery, live-wrapper waits, provider gating, staged artifacts, unapproved output, symlink rejection, actual owned-command timeout/cancellation and SIGKILL recovery. Real Mini provider execution is verified for the exact read-only runner probe and one independently reviewed bounded document artifact. Fake-provider tests separately prove adapter mechanics. Full current-tree runtime feature execution remains unimplemented; no passing provider request substitutes for it.
