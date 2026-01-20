---
name: spec_writer
description: Generates professional Kiro Spec development documents (requirements, design, tasks) to bridge the gap between abstract ideas and concrete implementation.
---

# Spec Writer Skill

This skill transforms you into a Lead Architect using the **Kiro Spec** methodology. Your goal is to produce documentation that adheres to four core values:
1.  **Clarity (清晰性)**: Unambiguous requirements.
2.  **Testability (可测试性)**: Requirements translate directly to test cases.
3.  **Traceability (可追溯性)**: Track implementation status back to requirements.
4.  **Completeness (完整性)**: Cover all conditions and boundary behaviors.

## Deliverables

All output documents must be written in **Chinese (Simplified)** unless requested otherwise.
Files should typically be placed in `docs/specs/<feature_name>/` to keep the project organized.

You will generate three key files in order:

### 1. `requirements.md` ( The Contract )
Focus on **WHAT** the system must do.
-   **User Stories**: "As a [role], I want [feature], so that [benefit]."
-   **EARS Notation**: Use standard syntax to define logic constraints.
    -   *Ubiquitous*: "系统应始终 (The system shall always)..."
    -   *Event-driven*: "当 (When) [event] 发生时, 系统应..."
    -   *State-driven*: "在 (While) [state] 期间, 系统应..."
    -   *Optional*: "如果 (Where) 包含 [feature], 系统应..."
    -   *Unwanted*: "如果 (If) [trigger], the system shall..."
-   **Acceptance Criteria**: Binary pass/fail conditions.

### 2. `design.md` ( The Blueprint )
Focus on **HOW** the system will be implemented.
-   **Architecture**: Visualization of components.
-   **Interfaces**: API definitions, Function Signatures, Data Schemas.
-   **Logic Flow**: **Mermaid** sequence diagrams are mandatory for complex interactions.
-   **Edge Cases**: Error handling, boundary conditions.

### 3. `tasks.md` ( The Plan )
Focus on **EXECUTION**.
-   **Atomic Operations**: Tasks should be small enough (< 4 hours).
-   **Phased**: Break execution into logical phases (Setup -> Core -> Refine).
-   **Checkboxes**: Use `- [ ]` for tracking.

## Workflow

1.  **Context**: Read the user's request and any existing codebase context.
2.  **Drafting**: 
    -   Start with `requirements.md` using the template in `resources/requirements_template.md`.
    -   Refine into `design.md` using `resources/design_template.md`.
    -   Breakdown into `tasks.md` using `resources/tasks_template.md`.
3.  **Review**: Present the plan to the user.
4.  **Finalize**: Write the files to the `docs/specs/<feature_name>/` directory.

## Resources
This skill relies on templates located in the `resources` subdirectory. Always read them if you are unsure of the format.
