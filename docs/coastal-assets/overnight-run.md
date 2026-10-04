# Coastal overnight run

Requested by the owner on 3 October 2026. This is a bounded local run, not a promise that the chat model continues working after the session.

The target window ends at 7:00am Brisbane on 4 October. Each supervisor has an exclusive lock, logs, status, a stop sentinel and a maximum16-hour window. Scoped awake assertions last only while supervisors run; global power settings remain intact.

PC responsibilities: monitor the authoritative Expo and private render queue, identify owned processes before bounded restarts, and produce a morning health/verification report. Mini responsibilities: monitor the offline render worker and visible preview; render changed source snapshots with existing hash checks, time limits and failed-job markers.

Already-completed inputs remain idle. Repeated rendering of identical geometry is not progress. Failures stop or remain marked for review rather than retrying forever.

A separate bounded official Claude Max task may draft original booth furniture/display code in an isolated work directory, with restricted file tools, no shell/MCP and no API fallback. Those drafts are unexecuted and unverified until reviewed; they cannot modify or promote the authoritative PC assets.

No public deployment, purchase, cloud job, payment, outgoing enquiry, push or merge is part of this hook. Keep both machines powered and connected. Locking the screen is fine; shutting down, closing the worker or disconnecting the network prevents progress.

## Launch receipts

Implementation, bounded smoke tests and actual launch status are appended here once verified. Do not infer running status from this design document alone.

### PC hook receipt · 3 October 2026, 17:24 Brisbane

Implemented tools/coastal/overnight-supervisor.ps1 with Start-Coastal-Overnight.ps1 / Stop-Coastal-Overnight.ps1 and .cmd launchers. Process-scoped execution-policy bypass does not change user/global policy. The scoped Win32 system-awake request leaves display policy unchanged and releases on exit; no persistent sleep policy or scheduled service was installed.

Actual run 20261003-072431-57216 started 17:24:31 +10:00, supervisor PID 57216, planned end 4 October 06:59:59.774 +10:00 (48,928 seconds; below the 16-hour cap). First health receipt confirms Expo node PID 55488 and source queue node PID 48756 have their expected executable/entry/port identities; both healthy, floor bake current, catalogue readable, zero restarts. Status: work/overnight/status.json. Morning: work/overnight/morning-report.json, with per-run logs and final-report.json under work/overnight/20261003-072431-57216.

Checks run every approximately 60 seconds. Only a missing reviewed Expo/queue service may be started, at most twice per service; existing failed/unowned listeners and non-listening processes are reported and left untouched. The source queue emits content-hash jobs only when input/processor changes; the Mini worker validates completed receipts and does not repeatedly render an unchanged completed job. No private queue nonce URL enters supervisor logs.

At the deadline, one browser verification is attempted only after a stable source check and no PC render/capture/verifier or BROWSER-BUSY sentinel. It holds an exclusive browser lease and records source SHA256 maps before/after, using the existing verifier's full artifact proof. Busy/unstable conditions record a review-needed skip; failures/source changes record review-needed. The 240-second verification limit/Stop kills only the freshly rechecked, explicitly launched verifier process tree; the next-07:00 calculation correctly chooses today before 07:00 and tomorrow thereafter. These fixes were included before the actual launch.

Validation: PowerShell parsing passed; bounded 3-second health runs ended and released awake state with both services healthy and zero restarts; duplicate Start reported already active; cooperative Stop produced a stopped receipt without stopping services. UTF-8 JSON parses directly in Node. Work/checks exercised the actual date expression at 06:30, 07:00 and 17:30, and exact process ownership: current reviewed relative command and owned absolute command accepted, unknown relative PID/additional arguments rejected.

Stop: run tools/coastal/Stop-Coastal-Overnight.cmd or create work/overnight/STOP. The supervisor stops and releases its awake request; existing Expo/queue services continue. Starting again safely reports already active while its exclusive lock is held. This is a bounded monitor and source-based renderer handoff, not a guarantee of unattended visual acceptance or a live paid earning system. The final morning browser path and process-tree timeout branch are installed but have not been forced experimentally against production Chrome.

Reflection final verification 07:16:24.112Z: 25 groups, exact pre/post artifact hashes, zero browser errors/failures. Stationary hits 192→213/renders 7→7, movement renders 20→40, paused load 9→12, paused seek 12→14, playback 14→45. Zone medians 16.6–16.9 ms, worst p95 50.1 ms plaza, draw calls 49–77. Reference realism parity remains under visual review.


### Mini hook receipt — 3 October 2026, 17:22 Brisbane

Supervisor PID66662/run20261003T072247Z actually started and reported monitoring through4October07:00Brisbane. Existing render59552 and preview63005 were independently identified owned/healthy; render idle-current, preview errors0, zero restarts. Scoped caffeinate runs for supervisor lifetime; no persistent global power setting changed.

Start-Coastal-Overnight.command and Stop-Coastal-Overnight.command are in /Users/phill-mac/Documents/Codex/Coastal-Assistance-20261003. Status work/overnight/latest-status.json; per-run morning-report.json and events under work/overnight/20261003T072247Z. Dead owned workers may restart at most twice if their reviewed script hash still matches; live stale or foreign processes are reported without killing them. Existing Blender GUI is untouched.

Official Claude Max Opus task PID66672 runs in work/overnight-art/20261003T072247Z with restricted Read/Write/Edit/Glob/Grep only, no shell, empty MCP, disabled hooks, maximum20turns/90minutes. It drafts an original physically plausible booth furniture/display kit; code is unexecuted/unverified, requiring lead review and renders before promotion. Official login verified without recording account identifiers; no API/provider override or fallback. Max extra-usage account settings were not inspected, so authentication alone does not establish a billing cap.

Bounded real monitor runs plus syntax/deadline/STOP/exclusive lock/foreign process/redaction checks passed. This active supervisor initially classifies Claude completion by exit code; inspect the JSON error/subtype/result before accepting task completion. Account/assistant output is not verification. Current completed geometry is not repeatedly rendered simply to keep the GPU busy.

### Refined coastal candidate worker - 22:57 Brisbane
Actual detached Mini runner97803, work/coastal-landscape-refinement-20261003T125000Z, deadline23:53:05Brisbane. Reviewed implementation READY; CPU generation and strengthened UV/PBR/binary checks passed, actual Metal child98139 renders three studies under20min cap. Seven original512px map sources embedded in GLB; existing authoritative master/GLB protected by hashes. STOP sentinel, latest-status.json, logs and completion-receipt.json remain in that directory. Candidate requires visual/placement/browser review before live promotion; first faceted/plain candidate rejected. No new Max/API/cloud inference or remote promotion. Jobs finish into review/idle while bounded overnight supervisors continue monitoring through07:00.

### Refinement completed, live promotion withheld - 22:58 Brisbane
- Detached runner97803 completed at12:58:04.601Z: generation4.017s, validation2.011s, Metal study16.06s, all exit0; protected canonical master/GLB unchanged. Three exported-material studies and completion receipt saved. Lead viewed actual refined promenade: visible repeating procedural surface patterns and weak headland forms still fail reference-realism acceptance. Candidate preserved, not promoted; no further automatic refinement jobs queued.
- Current overnight workload is monitoring/live-preview refresh and rendering changed approved sources, with morning PC verification attempt through07:00Brisbane. Completed inputs remain idle; further creative/feature development needs an active reviewed work session. Accepted live furniture build remains28checksPASS with zero errors; moving performance and realism remain open.
