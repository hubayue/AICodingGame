---
name: spec-writer
description: Generates professional development requirement documents (requirements.md, design.md, tasks.md) from raw requirements, following Kiro Spec standards. Invoke when user needs to formalize requirements or create a dev spec.
---

# Spec Writer Skill

This skill translates user requirements into professional development requirement documents, following the Kiro Spec methodology. This structure ensures clarity, testability, traceability, and completeness.

## Language Requirement
**IMPORTANT**: All generated documents (`requirements.md`, `design.md`, `tasks.md`) MUST be written in **Chinese (Simplified)**, unless the user explicitly requests another language.

## Output Deliverables

You will generate three key files that form the foundation of the specification:

1.  **requirements.md**: Captures user stories and acceptance criteria.
2.  **design.md**: Documents technical architecture and implementation details.
3.  **tasks.md**: Provides a detailed implementation plan.

## Detailed Guidelines

### 1. requirements.md (Requirements)
Focus on **what** the system needs to do, not how.
- **User Stories**: Use the standard format: "作为[角色], 我想要[功能], 以便[收益]." (As a [role], I want [feature] so that [benefit].)
- **EARS Notation**: Use EARS (Easy Approach to Requirements Syntax) for specific requirements where applicable:
    - *Ubiquitous*: "系统应始终..." (The system shall always...)
    - *Event-driven*: "当[事件]发生时, 系统应..." (When [event] occurs, the system shall...)
    - *State-driven*: "在[状态]期间, 系统应..." (While [state], the system shall...)
    - *Optional*: "如果包含[特性], 系统应..." (Where [feature] is included, the system shall...)
- **Acceptance Criteria**: Define clear, binary (pass/fail) conditions for verification.

### 2. design.md (Design)
Focus on **how** the system will be implemented.
- **Architecture**: High-level overview of components and their interactions.
- **Data Models**: Define schemas, database tables, or key data structures.
- **Interfaces/API**: Define endpoints, function signatures, or contract definitions.
- **Sequence Diagrams**: Use Mermaid.js syntax to visualize complex logic or data flows.
- **Implementation Considerations**: Address security, performance, error handling, and edge cases.

### 3. tasks.md (Tasks)
Focus on the **plan** of execution.
- **Phased Approach**: Break down implementation into logical phases (e.g., Phase 1: Setup, Phase 2: Core Features).
- **Discrete Tasks**: Each task should be small enough to be completed in a single work session.
- **Trackable**: Use markdown checkboxes (`- [ ]`) for all tasks.
- **Verification Steps**: Briefly mention how to verify each major task (e.g., "Add unit test for X").

## Workflow

1.  **Analyze**: Read the user's raw requirements carefully.
2.  **Clarify**: If critical information is missing, ask the user.
3.  **Generate**: Create the content for the three files in **Chinese**.
    - Start with `requirements.md` to lock down scope.
    - Proceed to `design.md` to solve technical challenges.
    - Finish with `tasks.md` to map out the work.
4.  **Review**: Present the plan to the user for confirmation before (optionally) writing the files to disk.
