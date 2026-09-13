# NewCasa AI Project Guidelines

## Project overview

This is a TanStack Start application for AI-assisted interior design. It helps users explore improvements to their rooms through realistic generated images, saved design refinements, style suggestions, indicative cost estimates, and optional flythrough videos.

## Architecture

- Follow TanStack Start and TanStack Router conventions already established in the project.
- Keep components small, focused, and clearly separated by responsibility.
- Split distinct UI sections into separate component files instead of building large route components.
- Keep reusable presentation components separate from feature logic, data access, and AI-generation logic.
- Prefer feature-oriented organization when a group of components, hooks, types, and utilities belongs to one workflow.
- Keep route files focused on route composition, loading, and orchestration. Move substantial UI and business logic into dedicated modules.

## Forms

- Use TanStack Form (`@tanstack/react-form-start`) for every form, including multi-step flows and settings screens. Do not introduce another form library or manage form state with ad hoc `useState`.
- Validate forms with Zod. Keep schemas and default values in a dedicated schema module next to the feature, then pass the schema to TanStack Form `validators`.
- Parse submitted values with the same Zod schema before sending them to Convex or other APIs.

## Naming conventions

- Use `camelCase` for every React component filename (for example, `designChat.tsx` and `interiorSidebar.tsx`).
- Use `camelCase` wherever the language or framework allows, including variables, functions, hooks, object properties, and utility modules.
- Use `PascalCase` for React component identifiers, classes, and type or interface names; this does not apply to their filenames.
- Use the required naming conventions for TanStack route files and other framework-controlled files.
- Choose descriptive names that reflect a module's single responsibility.

## AI designs

- Preserve the user's room geometry and follow their requested scope, style, budget, and renovation flexibility.
- Use the selected saved image as the source for refinements and preserve unrelated parts of the room.
- Present generated images as visual planning aids and cost estimates as indicative rather than guaranteed prices.

## Convex organization

- Keep `convex/schema.ts` as the single schema entry point passed to `defineSchema`.
- Define each table in its own file under `convex/schema/`, export its `defineTable` result, and import it into `convex/schema.ts` for inclusion in the root schema.
- Keep table validators, indexes, and search or vector indexes beside that table's definition. Shared validators may live in a clearly named shared schema module when genuinely reused.
- Organize backend operations by table or domain. Each table should have its own folder under `convex/`, with `queries/` and `mutations/` subfolders as needed.
- Add `actions/` for external or long-running work and `functions/` for table-specific shared or internal business logic only when those folders are needed.
- Put each query, mutation, action, or substantial helper in its own descriptively named `camelCase` file. Avoid large catch-all files such as `queries.ts` or `mutations.ts`.
- Prefer one registered Convex operation per file so authorization, validation, and behavior remain easy to find and review.
- Keep cross-table or genuinely shared code in a clearly named shared module instead of duplicating it inside table folders.
- Remember that nested Convex files produce nested generated API paths. Move or rename them deliberately and update all callers when their paths change.

Use this structure as the default:

```text
convex/
  schema.ts
  schema/
    users.ts
    rooms.ts
  users/
    queries/
      getCurrentUser.ts
    mutations/
      createUser.ts
    functions/
      requireUser.ts
  rooms/
    queries/
      getRoom.ts
      listRooms.ts
    mutations/
      createRoom.ts
      updateRoom.ts
```

The root schema should only compose the separate table definitions:

```ts
import { defineSchema } from 'convex/server'
import { rooms } from './schema/rooms'
import { users } from './schema/users'

export default defineSchema({
  rooms,
  users,
})
```

## Commit messages

- Use Conventional Commits syntax for every generated commit: `type(scope): description`, with the scope omitted when it does not add useful context.
- Use standard abbreviated types such as `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`, `perf:`, `build:`, `ci:`, `style:`, and `revert:`.
- Keep the description concise, lowercase, imperative, and without a trailing period so it passes standard commit-message linting.
- Mark breaking changes with `!` before the colon and include a `BREAKING CHANGE:` footer when additional explanation is needed.

## Working agreement

- Do not run builds. The user will test builds and package-related changes themselves.
- Do not create or add tests while developing unless the user explicitly requests them.
- Keep changes scoped and avoid unnecessary package or dependency modifications.

<!-- convex-ai-start -->

This project uses [Convex](https://convex.dev) as its backend.

When working on Convex code, **always read
`convex/_generated/ai/guidelines.md` first** for important guidelines on
how to correctly use Convex APIs and patterns. The file contains rules that
override what you may have learned about Convex from training data.

Convex agent skills for common tasks can be installed by running
`npx convex ai-files install`.

<!-- convex-ai-end -->
