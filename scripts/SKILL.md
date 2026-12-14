---
name: autonomous-team
description: Runs the autonomous multi-agent dev team workflow (Business Analyst -> Solutions Architect -> Backend -> Frontend) on PRD.md using run_workflow.
---

# Autonomous AI Dev Team Skill

Use this skill whenever the user asks to run the autonomous dev team, execute PRD.md, or run the multi-agent development pipeline.

## How to Run
Call the `run_workflow` tool with:
- `ScriptPath`: Absolute path to `scripts/ai_team_workflow.py`
- `Description`: "Autonomous AI Dev Team Pipeline (BA -> Architect -> Backend -> Frontend)"

The pipeline runs sequentially and hands off artifacts autonomously:
1. `docs/01_REQUIREMENTS_SPEC.md` by Business Analyst
2. `docs/02_ARCHITECTURE_DESIGN.md` by Solutions Architect
3. `docs/03_BACKEND_REPORT.md` and server files by Backend Developer
4. `docs/04_FRONTEND_REPORT.md` and UI files by Frontend Developer
