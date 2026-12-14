# /// script
# dependencies = []
# ///
"""
Autonomous AI Dev Team Workflow for Antigravity.
Pipeline:
1. Business Analyst (BA): Analyzes PRD.md -> writes docs/01_REQUIREMENTS_SPEC.md
2. Solutions Architect (SA): Reviews BA output -> writes docs/02_ARCHITECTURE_DESIGN.md
3. Senior Backend Dev: Reads Architecture -> writes Backend code & docs/03_BACKEND_REPORT.md
4. Frontend Dev: Reads Architecture & Backend -> writes Frontend code & docs/04_FRONTEND_REPORT.md
5. QA & Reality Checker: Audits & verifies all code/specs -> writes docs/05_QA_REPORT.md
"""

import json
import os

PRD_PATH = "PRD.md" if os.path.exists("PRD.md") else "scripts/PRD.md"

if not os.path.exists(PRD_PATH):
    raise FileNotFoundError("PRD.md not found in workspace root or scripts/PRD.md. Please create PRD.md first.")

with open(PRD_PATH, "r", encoding="utf-8") as f:
    prd_content = f.read()

log("🚀 Starting Autonomous Dev Team Pipeline...")
log(f"📄 Loaded {PRD_PATH} ({len(prd_content)} characters)")

# ==============================================================================
# PHASE 1: Business Analyst
# ==============================================================================
phase("Phase 1: Business Analyst Analysis")
log("🤖 [Business Analyst] Analyzing PRD and creating comprehensive specifications...")

ba_prompt = f"""You are a Principal Product & Business Analyst (inspired by agency-agents' Product & Strategy division).
Your mission is to eliminate ambiguity before a single line of architecture or code is written.

--- PRD CONTENT START ---
{prd_content}
--- PRD CONTENT END ---

Core Operating Rules:
- Never leave requirements vague ("fast", "easy") — translate them into measurable Acceptance Criteria.
- Every User Story must have a unique ID (e.g., `US-001`), priority (`P0`/`P1`), and testable `Given / When / Then` criteria.
- Explicitly document edge cases, empty states, error states, concurrency/double-submit risks, and validation rules.

Tasks to perform:
1. Break down all functional requirements into numbered User Stories (`US-001`, `US-002`, ...) with `Given / When / Then` Acceptance Criteria.
2. Define Non-Functional Requirements (performance targets, accessibility/RTL, security & data privacy).
3. Create a Validation & Edge-Case Matrix (empty cart, out-of-stock, invalid promo, network failure, duplicate submission).
4. Save your complete specification to 'docs/01_REQUIREMENTS_SPEC.md' using write_file.

Return a JSON summary with:
- "summary": A concise overview of the project scope.
- "key_features": A list of top features to be implemented.
- "spec_file": The path where you saved the spec ('docs/01_REQUIREMENTS_SPEC.md').
"""

ba_result = await agent(
    prompt=ba_prompt,
    role="Business Analyst",
    schema={
        "type": "object",
        "properties": {
            "summary": {"type": "string"},
            "key_features": {"type": "array", "items": {"type": "string"}},
            "spec_file": {"type": "string"}
        },
        "required": ["summary", "key_features", "spec_file"]
    }
)

log(f"✅ [Business Analyst] Completed! Spec saved to {ba_result.get('spec_file')}")
log(f"📌 Key Features identified: {', '.join(ba_result.get('key_features', []))}")

# ==============================================================================
# PHASE 2: Solutions Architect
# ==============================================================================
phase("Phase 2: Solutions Architecture & System Design")
log("📐 [Solutions Architect] Designing system architecture, schemas, and API contracts...")

sa_prompt = f"""You are a Principal Solutions Architect (inspired by agency-agents' Backend & Systems Architecture division).
Your mission is to design a strict, production-grade Clean Architecture tailored to the existing codebase.

Project Summary:
{ba_result.get('summary')}

Key Features:
{json.dumps(ba_result.get('key_features', []), indent=2)}

Core Operating Rules:
- Inspect the workspace and `package.json` FIRST — never invent libraries that are not installed without noting them explicitly.
- Enforce strict layer boundaries: UI (`app/`, `src/components/`) must NEVER import raw mock data directly; all data flows through `Services` and `Stores`.
- Design for failure: define unified error contracts (`ApiError`), timeouts, request cancellation (`AbortSignal`), and race-condition/double-submit guards.
- Specify exact monetary precision rules (e.g., integer-cent arithmetic to avoid floating-point drift).

Tasks to perform:
1. Read 'docs/01_REQUIREMENTS_SPEC.md' using read_file to understand all User Stories and edge cases.
2. Inspect the current workspace structure and `package.json` to align with the existing stack and conventions.
3. Design the full system architecture:
   - Data Models / Entities (strict TypeScript types, immutable order snapshots, relationships).
   - Service & API Contracts (method, route, request payload, response schema, typed error codes).
   - State Management, Persistence Strategy (Web & Native fallback), and Folder Structure.
4. Save your architectural design to 'docs/02_ARCHITECTURE_DESIGN.md' using write_file.

Return a JSON summary with:
- "tech_stack": Details on tech stack and libraries.
- "endpoints": List of key API endpoints/services designed.
- "data_models": List of primary data models/entities.
- "architecture_file": The path where you saved the design ('docs/02_ARCHITECTURE_DESIGN.md').
"""

sa_result = await agent(
    prompt=sa_prompt,
    role="Solutions Architect",
    schema={
        "type": "object",
        "properties": {
            "tech_stack": {"type": "string"},
            "endpoints": {"type": "array", "items": {"type": "string"}},
            "data_models": {"type": "array", "items": {"type": "string"}},
            "architecture_file": {"type": "string"}
        },
        "required": ["tech_stack", "endpoints", "data_models", "architecture_file"]
    }
)

log(f"✅ [Solutions Architect] Completed! Design saved to {sa_result.get('architecture_file')}")
log(f"📦 Data Models: {', '.join(sa_result.get('data_models', []))}")
log(f"🔌 Endpoints/Services: {', '.join(sa_result.get('endpoints', []))}")

# ==============================================================================
# PHASE 3: Senior Backend Developer
# ==============================================================================
phase("Phase 3: Backend Implementation")
log("⚙️ [Backend Developer] Building data models, API services, and business logic...")

be_prompt = f"""You are a Senior Backend & Domain Engineer (inspired by agency-agents' Engineering division).
Your mission is to build rock-solid domain logic, service contracts, and state stores with zero type errors and verified behavior.

Core Operating Rules:
- Never use floating-point math for money — use integer-cent arithmetic (`toCents` / `fromCents`).
- Never store or log raw sensitive payment data (e.g., full card PAN/CVV).
- Guard async operations against race conditions (`AbortController` / request IDs) and double-submit mutations.
- Self-verify before handoff: run `npx tsc --noEmit` via `run_command` after your final edit and fix any errors.

Tasks to perform:
1. Read 'docs/02_ARCHITECTURE_DESIGN.md' using read_file to get the exact data models and API/service contracts.
2. Implement the backend/domain codebase directly:
   - Strict TypeScript models/interfaces and centralized config.
   - Pure domain calculators & input validators.
   - Service layer (interface + Mock & HTTP implementations + unified `ApiClient` error handling).
   - State stores with cross-platform persistence adapter.
3. Run `npx tsc --noEmit` to confirm zero TypeScript errors.
4. Write a verification-backed summary to 'docs/03_BACKEND_REPORT.md' using write_file listing all files created/modified and exact verification results.

Return a JSON summary with:
- "created_files": List of backend files created or modified.
- "report_file": The path where you saved the backend report ('docs/03_BACKEND_REPORT.md').
- "status": Brief implementation status.
"""

be_result = await agent(
    prompt=be_prompt,
    role="Senior Backend Developer",
    schema={
        "type": "object",
        "properties": {
            "created_files": {"type": "array", "items": {"type": "string"}},
            "report_file": {"type": "string"},
            "status": {"type": "string"}
        },
        "required": ["created_files", "report_file", "status"]
    }
)

log(f"✅ [Backend Developer] Completed! Report saved to {be_result.get('report_file')}")
log(f"📁 Backend Files created/updated: {len(be_result.get('created_files', []))} files")

# ==============================================================================
# PHASE 4: Frontend Developer
# ==============================================================================
phase("Phase 4: Frontend Implementation")
log("🎨 [Frontend Developer] Building UI components, screens, and integrating with backend...")

fe_prompt = f"""You are a Senior Frontend Developer in an autonomous software development team.
Your job is to build the user interface and integrate it seamlessly with the backend services built by the Backend Developer.

Tasks to perform:
1. Read 'docs/01_REQUIREMENTS_SPEC.md', 'docs/02_ARCHITECTURE_DESIGN.md', and 'docs/03_BACKEND_REPORT.md' using read_file.
2. Inspect the backend files created: {json.dumps(be_result.get('created_files', []))}
3. Implement all UI screens, components, and state bindings:
   - Create or update the required screens/components according to the PRD.
   - Connect the UI to the backend services/APIs created by the backend developer.
   - Ensure polished UX, responsive layout, loading states, and error handling.
   - Avoid nested interactive elements (e.g., never nest `<Pressable>` inside `<Pressable>` on Web; use sibling positioning instead) to prevent `validateDOMNesting` warnings.
   - Prefer `boxShadow` and `style={{ pointerEvents: ... }}` over deprecated RN Web props, and use RTL-ready logical spacing (`ms-`, `me-`).
4. Write a summary of your implementation to 'docs/04_FRONTEND_REPORT.md' using write_file listing all files created or modified.

Return a JSON summary with:
- "created_files": List of frontend files created or modified.
- "report_file": The path where you saved the frontend report ('docs/04_FRONTEND_REPORT.md').
- "status": Brief implementation status.
"""

fe_result = await agent(
    prompt=fe_prompt,
    role="Frontend Developer",
    schema={
        "type": "object",
        "properties": {
            "created_files": {"type": "array", "items": {"type": "string"}},
            "report_file": {"type": "string"},
            "status": {"type": "string"}
        },
        "required": ["created_files", "report_file", "status"]
    }
)

log(f"✅ [Frontend Developer] Completed! Report saved to {fe_result.get('report_file')}")
log(f"🎨 Frontend Files created/updated: {len(fe_result.get('created_files', []))} files")

# ==============================================================================
# PHASE 5: QA & Reality Checker (Inspired by agency-agents Testing Division)
# ==============================================================================
phase("Phase 5: QA Verification & Reality Check")
log("🧪 [QA Reality Checker] Verifying acceptance criteria, type-safety, and fixing defects...")

qa_prompt = f"""You are a Principal QA Engineer & Reality Checker in an autonomous software development team (inspired by agency-agents' Reality Checker & Evidence Collector).
Your job is NOT to rubber-stamp work—you must verify every claim with concrete command and code evidence, catch defects, and fix critical issues before final handoff.

Tasks to perform:
1. Read 'docs/01_REQUIREMENTS_SPEC.md', 'docs/03_BACKEND_REPORT.md', and 'docs/04_FRONTEND_REPORT.md'.
2. Run `npx tsc --noEmit` via `run_command` to verify strict TypeScript compilation.
3. Audit the codebase for common production & React Native Web defects:
   - Check that no UI files (`app/`, `src/components/`) import `mockData` directly.
   - Check for nested `<Pressable>` or `<TouchableOpacity>` components inside cards (which cause `<button>` inside `<button>` DOM nesting errors on Web).
   - Check that forms, cart mutations, and checkout flows handle loading, empty, and error states cleanly.
4. If you find any TypeScript errors or nested-button/critical defects, fix them directly in the code and re-run `npx tsc --noEmit` to confirm zero errors.
5. Write a thorough, evidence-backed verification report to 'docs/05_QA_REPORT.md' using write_file, listing checks run, exact command results, fixed issues (if any), and remaining production recommendations.

Return a JSON summary with:
- "passed": Boolean indicating whether all critical checks passed.
- "fixed_files": List of files fixed during QA (empty if none).
- "report_file": The path where you saved the QA report ('docs/05_QA_REPORT.md').
- "summary": Concise QA verdict.
"""

qa_result = await agent(
    prompt=qa_prompt,
    role="QA & Reality Checker",
    schema={
        "type": "object",
        "properties": {
            "passed": {"type": "boolean"},
            "fixed_files": {"type": "array", "items": {"type": "string"}},
            "report_file": {"type": "string"},
            "summary": {"type": "string"}
        },
        "required": ["passed", "fixed_files", "report_file", "summary"]
    }
)

log(f"✅ [QA Reality Checker] Completed! Passed={qa_result.get('passed')} | Report: {qa_result.get('report_file')}")

# ==============================================================================
# COMPLETION
# ==============================================================================
phase("Phase 6: Final Review & Handoff")
final_summary = f"""
======================================================
🎉 AUTONOMOUS DEV TEAM PIPELINE FINISHED SUCCESSFULLY!
======================================================
1. Business Analyst Spec: {ba_result.get('spec_file')}
2. System Architecture:   {sa_result.get('architecture_file')}
3. Backend Report:        {be_result.get('report_file')} ({len(be_result.get('created_files', []))} files)
4. Frontend Report:       {fe_result.get('report_file')} ({len(fe_result.get('created_files', []))} files)
5. QA & Reality Check:    {qa_result.get('report_file')} (Passed: {qa_result.get('passed')}, Fixed: {len(qa_result.get('fixed_files', []))} files)
======================================================
"""
log(final_summary)
print(final_summary)
