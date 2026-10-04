# Coastal Blender worker
Use .claude/skills/coastal-blender/SKILL.md for any Pavilion work. The PC branch feat/coastal-authored-assets-20261003 is authoritative; this worker never deploys.
Lead agent assigns bounded tasks. Inspect the scene with MCP, work in staging, and return evidence before suggesting any promotion.
Blender GUI is a dedicated worker profile. Render jobs run independently through tools/coastal/render-worker.py; do not start another worker or change the processor during an active job.
Do not extract OAuth credentials or set API keys. Claude Max uses the official Claude Code login; no paid fallback.
