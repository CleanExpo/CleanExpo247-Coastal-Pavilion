# Preparing the persistent launch worker host

L050 remains incomplete. This document and `tools/automation/host/` prepare normal-user Linux/systemd and macOS/launchd services. The selected Mini normal-user LaunchAgent is now installed and STOP/restart safety passed; actual logout, sleep, network loss and reboot availability remain unproved. The generated cloud workspace is not the selected permanent host.

The existing runner uses `<checkout>/work/automation` for state, command requests, provider status, receipts and staged artifacts. Its CLI does not support a separate state-directory override. Keep the checkout and that work directory on the selected operator-owned persistent local volume. Do not symlink `work` or `work/automation`, share it between hosts, or put it in temporary/container-overlay storage. Keep the established PC/Mini Blender renderer and its existing source checkout separate from this continuation checkout. Neither template installs Windows supervision.

## Host selection and preflight

Select the normal account that will own the checkout, run Node, manage the service and use the existing Codex sign-in if coding is later activated. Use that account's normal home and authentication flow. Do not run the runner as root, use `sudo` for it, copy another account's credentials, override `HOME`, or paste authentication data into the service unit.

A sample persistent checkout location is `%h/projects/Coastal-Pavilion`, where systemd expands `%h` to the service account's home. That is an example path, not a discovered or approved host. Prepare the committed repository and existing state using normal operator-owned storage, with Node 22 or later and Git available. Preserve `work/automation` when moving from the temporary workspace; it is not in Git. Copy selected state only while its old runner is stopped, and keep the original receipts.

Before activation, create the work directory if it does not exist and copy `tools/automation/worker-config.example.json` to `work/automation/worker-config.json`. The initial configuration must explicitly retain:

```json
{"workerEnabled": false, "provider": "codex"}
```

Run preflight with explicit absolute paths on the intended host. This checks the currently executing Node binary; use that same resolved binary in the reviewed unit:

```sh
node /home/OPERATOR/projects/Coastal-Pavilion/tools/automation/host/preflight.mjs \
  --checkout /home/OPERATOR/projects/Coastal-Pavilion \
  --state-dir /home/OPERATOR/projects/Coastal-Pavilion/work/automation
```

Replace `OPERATOR` and the path with the actual account and checkout. The utility checks normal-user identity, supported Linux/macOS platform, Node, required regular source files, the source task graph, committed Git checkout identity, the exact owner/state path, unsuitable storage, and absence of durable STOP. When those prerequisites pass, it performs a temporary write/sync/read-back/removal probe and syncs the directory. It does not create missing storage directories, clear STOP, run the queue, inspect credential files, contact providers, install packages, deploy or send messages.

| Result | Meaning |
| --- | --- |
| Exit 0 / `local_checks_ready` | The observed local prerequisites and write probe passed. |
| Exit 1 / `blocked` | A listed prerequisite failed; correct that concrete failure before service activation. |
| Exit 2 | Arguments or an inspection error prevented a valid report. |
| `hostReady: false`, durability/reboot fields false | Always present: actual persistent-host operation still needs evidence. |

The Linux storage check rejects known temporary workspace paths, memory filesystems, container-overlay storage and shared NFS/CIFS state. The macOS check lists mounts read-only, selects the deepest matching mount, and requires verified local storage; shared NFS/SMB/AFP/WebDAV and canonical temporary paths fail. It does not print mounted server/account URLs. Other local filesystem types are candidates; their names do not prove retained data after reboot. A normal home may itself be temporary or container-backed. A declared path alone does not establish durability.

Coding readiness is reported separately. A disabled worker remains suitable for deterministic checks. An enabled worker with absent, failed, invalid, future-dated or expired provider evidence remains coding-blocked while independent checks remain usable. A successful explicit probe from the last 24 hours opens the prepared isolated-artifact adapter gate; it does not prove quota availability or autonomous completion of every feature task. Preflight never makes a provider request or renews that evidence.

## Review the Linux user service template

Review the committed template before copying it to the selected account's user-unit directory. Replace **every** sample checkout path and `/usr/bin/node` with the canonical checkout and Node executable reported by preflight. Keep arguments separately quoted if a real path contains spaces, and escape literal `%` as `%%` in systemd unit values. A shell startup file is not loaded by a user service; set only the reviewed executable search path needed for Git, Node and any later authorised Codex adapter. Do not put tokens or API keys in `Environment=` or an `EnvironmentFile=`.

The supplied template has these deliberate behaviors:

- It runs in the user manager, with no `User=root` or system-wide installation.
- `ExecStartPre` runs the real local host preflight; `ExecStart` runs `runner.mjs watch --interval-ms 5000`.
- A durable STOP causes startup to be skipped or preflight to fail. Neither preflight nor service restart clears it.
- `Restart=on-failure` restarts crashes after 10 seconds, with a three-start limit per two minutes; normal STOP completion is not restarted.
- SIGTERM, `KillMode=control-group` and the stop timeout complement the runner's owned-worker lifetime lease. Child cleanup still needs verification on the actual host.
- The existing OS mutex refuses a second runner before executing a task. Never resolve a conflict by deleting state or killing an unrelated process.
- No `probe`, `resume`, deployment, paid compute, paid generation or outreach command appears in service startup.

The restart policy is bounded deliberately: repeated preflight failure, malformed source, unavailable tools or a conflicting worker leaves the service failed for an operator to inspect. It does not spin through a known bad host or erase its STOP state.

## Linux operator activation and verification

The following commands describe the later operator procedure. They were **not executed** while preparing this template, and L050 cannot be completed from their presence in this document.

After the chosen host passes local preflight and the concrete unit is reviewed:

```sh
mkdir -p ~/.config/systemd/user
cp /ABSOLUTE/CHECKOUT/tools/automation/host/coastal-launch-runner.service ~/.config/systemd/user/coastal-launch-runner.service
# Apply the reviewed actual paths to the copied unit before loading it.
systemctl --user daemon-reload
systemctl --user start coastal-launch-runner.service
systemctl --user status coastal-launch-runner.service
journalctl --user -u coastal-launch-runner.service --since today
```

Inspect the actual runner `state.json`, `lock.json` and selected terminal receipts alongside the service state. An `active` service alone does not prove a successful task or a source-bound receipt. If a foreground watch already owns the mutex, stop it through its normal interface and confirm release before starting the unit. The current service template must refer to this host's reviewed source and retained state.

Test deliberate stop without losing state:

```sh
/ABSOLUTE/NODE /ABSOLUTE/CHECKOUT/tools/automation/runner.mjs stop
systemctl --user status coastal-launch-runner.service
```

Record that the owned task stopped, the worker released its mutex, receipts remain readable, and STOP remains present. A simple service restart must leave it stopped. To deliberately resume the managed service, first stop the unit, review the reason for STOP, remove that specific STOP file, rerun preflight, then start the unit. The normal `runner.mjs resume` command starts a foreground watch as well as clearing STOP; do not use it alongside the managed service.

Test an ordinary service restart against current source, then confirm saved attempts and receipts were retained and only one worker exists. Enable the reviewed unit only after that verification:

```sh
systemctl --user enable coastal-launch-runner.service
```

`enable` targets the user manager, not a promise of boot operation. Availability after logout or reboot depends on the selected user's login/session and host policy. Inspect that behavior on the real machine. If the account needs lingering or other host administration, have the host operator establish the account's approved policy; this preparation does not change it or run privileged commands.

For reboot evidence, stop and preserve a checkpoint, record the revision, state/receipt hashes and configured ownership, reboot the chosen host under its normal procedure, then verify the service, single-worker ownership, retained state and a new current receipt. Measure and record actual restart behavior. Leave `hostReady`/durability claims open until this evidence is reviewed; a passing fixture or template syntax check cannot substitute for it.

## Selected existing Mini: macOS preparation

The existing Mac Mini is the proposed practical worker, using the normal `phill-mac` account and a separate continuation checkout. These are inspected/planned locations, not a claim that this published checkout or boot service already exists there:

| Item | Mini location |
| --- | --- |
| Continuation checkout | `/Users/phill-mac/Documents/Codex/Coastal-Assistance-20261003/work/continuation/CleanExpo247-Coastal-Pavilion` |
| Retained runner state | The continuation checkout's `work/automation` directory |
| Node executable | `/Users/phill-mac/.local/bin/node` (observed Node 22.23.1) |
| Codex | Existing normal-user CLI 0.153.3; required adapter/probe flags appear in its help |

A separate read-only Mini readiness audit returned its requested response using the existing user config. The exact committed runner's `--ignore-user-config` probe remains a distinct prerequisite after the reviewed checkout is cloned and its revision is matched. The cloud CLI's token-refresh failure does not describe the Mini's successful audit; neither result proves a complete feature build or reboot readiness.

Preserve the existing Blender checkout, worker, scene and render receipts. Clone/publish the reviewed continuation revision normally into the new location; do not overwrite the renderer's authoritative source. Under the normal Mini account, prepare the disabled worker configuration and exact work directory, then run:

```sh
/Users/phill-mac/.local/bin/node /ABSOLUTE/CONTINUATION/tools/automation/host/preflight.mjs \
  --checkout /ABSOLUTE/CONTINUATION \
  --state-dir /ABSOLUTE/CONTINUATION/work/automation
/Users/phill-mac/.local/bin/node /ABSOLUTE/CONTINUATION/tools/automation/runner.mjs validate
/Users/phill-mac/.local/bin/node /ABSOLUTE/CONTINUATION/tools/automation/runner.mjs once
```

Use the actual canonical checkout, not the placeholder. Record the matched published revision, actual preflight and bounded task receipts. A deliberate foreground watch can subsequently run while the normal account and machine remain available; that is separate from installing a boot service.

`tools/automation/host/au.cleanexpo.coastal-continuation.plist.template` is the reviewed launchd **user LaunchAgent template**. Fill these XML strings deliberately before loading it:

- `NODE_BIN`: the preflight-resolved Node executable.
- `RUNNER_PATH`: `<canonical checkout>/tools/automation/runner.mjs`.
- `CHECKOUT_ROOT`: the canonical continuation checkout, including both log paths.
- `USER_PATH`: the normal user's reviewed executable search path, for example `/Users/phill-mac/.local/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin`.

Escape XML text characters when substituting real values. Do not override `HOME` or `CODEX_HOME` or put credentials into the plist. Preflight is a separate manual step for this launchd template; launchd does not offer systemd's `ExecStartPre`. Re-run preflight after changing the checkout, storage, account, tools or configuration. The template executes the real `watch --root ... --interval-ms 30000` command with unlimited task count, never `resume` or `probe`.

`KeepAlive` restarts only unsuccessful exits and throttles launches to a minimum 300-second interval. A durable STOP makes the runner exit successfully and remains stopped; the template never clears it. A crash restarts from saved state while the user domain exists, subject to the actual mutex and source contracts. Normal successful STOP does not enter a provider/restart loop. Logs use the already prepared `work/automation` directory. Log retention/monitoring still needs an operator policy.

After the concrete plist and local evidence are reviewed, a later operator can place it under the normal account's `~/Library/LaunchAgents/`, validate it with `plutil -lint`, and bootstrap it into that user's `gui/<uid>` domain. Those installation commands were not run during this preparation. Do not bootstrap it as root or into the system domain. Stop any foreground watch first and verify mutex release; do not run two owners of the same state.

A user LaunchAgent starts when that user logs in. After reboot, FileVault disk unlock and normal account login may be required before the GUI user domain, checkout, logs and authentication become available. Logout, sleep, power loss, provider limits and networking can interrupt availability. This template changes no power policy, login policy or FileVault setting. It cannot promise unattended operation before login or during sleep. Record the actual login/unlock/restart behavior on the Mini before completing L050.

## Coding remains a separate gate

Keep `workerEnabled:false` through initial host verification. Run the exact committed `runner.mjs probe` explicitly under the selected account; its flags/provider route must work on that host, even after a separate audit has succeeded. If authentication needs repair, use the normal `codex login` flow described in [automation.md](automation.md). Do not dump credential files, copy stored tokens between accounts or add a scheduled probe.

Only after a successful current probe and reviewed task/path contracts may the operator enable the existing isolated adapter configuration. The service itself makes no authentication repair, external publishing or payment activation. Full source/worktree feature automation remains L067; isolated staged artifact production does not complete it.

## Evidence needed to finish L050

The reviewed host record needs the actual account and persistent checkout/state location, supported Node/Git, preflight report, concrete installed unit, startup/restart/STOP/mutex observations, retained receipts after logout/reboot, monitoring ownership and an operator recovery procedure. Preparation files and fixture tests establish none of those deployment facts. No unit was installed or started by this work.
