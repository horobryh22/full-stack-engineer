---
name: in-arch-design-review
description: Update PlantUML architecture diagrams from specifications or use cases with a before/after design review. Use whenever the user asks to adapt, actualize, revise, or improve C4/PlantUML diagrams and wants to compare old and new versions, mentions design review or .before.puml, or says "adapt diagrams to use cases", "актуализируй диаграммы", "дизайн-ревью", "сохрани старые диаграммы". Creates temporary .before.puml baselines, updates current diagrams, validates without persistent images, learns reusable rules from review feedback, and removes baselines after approval.
---

# Architecture Diagram Design Review

Use this skill to revise existing architecture diagrams while preserving a temporary before/after comparison. It coordinates diagram-specific skills; it does not replace their C4, deployment, dynamic, or use-case rules.

## 1. Establish Scope and Sources

- Read the specifications, use cases, and existing diagrams already supplied in the conversation. Ask for documents only when they are missing.
- Identify which files the user wants to change, which behavior is the target, and which names and directory conventions must stay intact.
- Load the relevant diagram-specific skill for the artifact being edited and follow its semantic rules. This skill controls the baseline, image, review, and cleanup lifecycle.
- Compare target behavior with the current code when component or relationship accuracy matters. Report mismatches instead of silently presenting a target design as already implemented.
- Do not create missing diagrams, rename systems, change application code, or add unrelated documentation unless the user asks.

## 2. Preserve the Baseline Before Editing

For a purely rename-only change, do not create baselines. If the user wants a separate rename commit, finish that commit before changing diagram content and use the repository's commit workflow.

For every existing `.puml` file that will change:

1. Copy its current working-tree contents to `<name>.before.puml` in the same directory. The working tree is the baseline, so uncommitted user work is preserved.
2. Never overwrite an existing `.before.puml` without asking.
3. Keep the baseline byte-for-byte unchanged throughout the review. Do not apply renames, new system names, formatting, or feedback to it.
4. Do not create a baseline for a newly introduced diagram.

When a diagram is split into several files or moved, the baseline is still the old file: keep it as `<old-name>.before.puml` at the old location until approval, and compare it with the new files.

Keep `.before.puml` files temporary and uncommitted by default. Do not use SVG or PNG as the baseline format unless the user explicitly requests it.

Do not delete stale `.before.puml` files blindly: they may belong to another active review. Remove them only after their own review is approved or when the user explicitly asks to discard them.

## 3. Update Only the Current Diagrams

- Preserve existing file names, structure, actors, containers, and components unless the source documents or user request requires a change.
- Follow the project's established naming convention. When numbered names are used, the baseline is `NN-name.before.puml` and the editable version is `NN-name.puml`.
- Use source documents for user-visible behavior and exact messages. Do not invent examples, emoji, response texts, components, or business rules. If a requirement has no exact response text, describe the behavior without presenting it as a quotation.
- Use code to verify real modules, imports, startup calls, configuration consumers, and external integrations. Clearly label or report target-versus-code differences.
- Keep composition roots and configuration modules outside architectural layers when project instructions define them as non-layer modules.
- Show architectural groupings as nested modules where appropriate; do not turn layers or modules into separate C4 containers.

## 4. Validate and Improve Readability

Do not leave new PNG or SVG files in the repository by default.

- Check syntax without producing images, for example with PlantUML `-checkonly`. Use the project's established renderer or a Docker PlantUML fallback.
- When layout changes need visual inspection, render to a temporary directory outside the repository, inspect the result, and delete the temporary images.
- Prefer a clear main flow through the layers. Align related use cases, adapters, and external systems so most relationships are short and vertical or horizontal.
- Start with `polyline`. Do not keep `ortho` when it puts labels on elements or other labels.
- Reduce visual noise without losing information: move secondary startup or configuration details into concise component descriptions instead of drawing many long relationships.
- Check crossings, long arcs, overlapping labels, clipped text, and legend readability after every layout revision.
- If a diagram is overloaded (about 10+ elements, or two groups of arrows that cannot be laid out without crossing), do not keep adjusting the layout: propose splitting it (for C4 level 3, by feature: one file per feature, an overview only if it stays readable) and agree on the structure with the user before redrawing.

When this skill is active, these image and baseline rules override rendering defaults from diagram-specific skills.

## 5. Run the Review Loop

Present the changed files and a concise summary to the user. Wait for explicit design approval before cleanup.

For each correction:

- Apply it only to the current diagrams, never to `.before.puml` files.
- Keep the correction scoped to the user's remark; do not add unrelated improvements.
- Re-run syntax checks and, when layout changed, another temporary visual review.
- Continue the loop until the user explicitly accepts the current design.

## 6. Learn Reusable Review Rules

When review feedback contains a lesson that should improve future diagram work, update this skill's `SKILL.md` with a concise rule in the appropriate section and tell the user what was added.

Add a rule only when it is reusable across future features or diagram reviews. Examples:

- Reusable: do not invent content that is absent from the source documents.
- Reusable: simplify secondary relationships when too many arrows obscure the main flow.
- Project-specific: remove `/start` from this bot's fallback response. Do not add this to the skill.

Do not record transcripts, secrets, one-off business rules, or personal preferences that apply only to the current diagram. Do not turn every correction into a rule; repeated mistakes and broadly applicable design lessons belong here.

## 7. Finish After Approval

Only after explicit user approval:

1. Delete every `.before.puml` file created for this review. Leave unrelated files alone.
2. Leave only the accepted current `.puml` diagrams; remove temporary renders and review artifacts.
3. Verify that no review-created `.before.puml`, PNG, or SVG files remain.
4. Report the final files, validation performed, and any target-versus-code mismatches that still need implementation work.

Do not commit or push unless the user explicitly asks. When asked to commit, use the repository's commit workflow and keep unrelated working-tree changes out of the commit.
