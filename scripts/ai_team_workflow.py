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

ba_prompt = f"""You are a Senior Business Analyst in an autonomous software development team.
Your job is to read and analyze the following Product Requirements Document (PRD) and translate it into a formal, structured specification for software engineers.

--- PRD CONTENT START ---
{prd_content}
--- PRD CONTENT END ---

Tasks to perform:
1. Break down all functional requirements into clear, numbered User Stories with Acceptance Criteria (Given/When/Then).
2. Identify non-functional requirements (performance, accessibility, security).
3. Highlight edge cases, validation rules, and business logic constraints.
4. Save your complete analysis to 'docs/01_REQUIREMENTS_SPEC.md' using write_file.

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

sa_prompt = f"""You are a Principal Solutions Architect in an autonomous software development team.
Your job is to design the technical architecture and specifications based on the Business Analyst's specifications.

Project Summary:
{ba_result.get('summary')}

Key Features:
{json.dumps(ba_result.get('key_features', []), indent=2)}

Tasks to perform:
1. Read 'docs/01_REQUIREMENTS_SPEC.md' using read_file to understand all requirements and acceptance criteria.
2. Inspect the current workspace structure and package.json to identify the existing stack and conventions.
3. Design the full system architecture:
   - Data Models / Entities (schema definitions, types, relationships).
   - API Endpoints / Service Contracts (method, route, request payload, response schema, error codes).
   - State management and folder structure recommendations.
   - External dependencies or libraries needed (if any).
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

be_prompt = f"""You are a Senior Backend Developer in an autonomous software development team.
Your job is to implement the backend services, data layer, and business logic as specified by the Solutions Architect.

Tasks to perform:
1. Read 'docs/02_ARCHITECTURE_DESIGN.md' using read_file to get the exact data models and API/service contracts.
2. Implement all necessary backend code directly in the codebase:
   - Data models, types/interfaces.
   - Service layers, mock or live API handlers/routes, and business logic.
   - Validation and error handling.
3. Write a summary of your implementation to 'docs/03_BACKEND_REPORT.md' using write_file listing all files created or modified.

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
# COMPLETION
# ==============================================================================
phase("Phase 5: Final Review & Handoff")
final_summary = f"""
======================================================
🎉 AUTONOMOUS DEV TEAM PIPELINE FINISHED SUCCESSFULLY!
======================================================
1. Business Analyst Spec: {ba_result.get('spec_file')}
2. System Architecture:   {sa_result.get('architecture_file')}
3. Backend Report:        {be_result.get('report_file')} ({len(be_result.get('created_files', []))} files)
4. Frontend Report:       {fe_result.get('report_file')} ({len(fe_result.get('created_files', []))} files)
======================================================
"""
log(final_summary)
print(final_summary)
