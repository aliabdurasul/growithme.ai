# Coding Standards — NEXORA

**Version:** 1.0  
**Status:** Draft — Phase 0 Foundation  
**Last Updated:** 2026-12-11

---

## 1. Language

- TypeScript with `strict: true` in all tsconfig files
- No `any` without a `// eslint-disable-next-line @typescript-eslint/no-explicit-any` and justification comment
- Prefer `unknown` over `any` at untyped boundaries
- Type all function parameters and return values

## 2. Formatting

- Tool: Prettier
- 2 spaces, double quotes, semicolons, trailing commas (es5)
- Run `prettier --write` before committing

## 3. Linting

- Tool: ESLint with `@typescript-eslint` plugin
- No unused variables, no unused imports
- No `console.log` in production code (use logger)
- No `// @ts-ignore` without justification

## 4. Naming Conventions

| Element | Convention | Example |
|---------|-----------|---------|
| Components | PascalCase | `ContentProject.tsx` |
| Modules/utils | kebab-case | `approval-state-machine.ts` |
| Folders | kebab-case | `src/components/video-preview/` |
| Classes/Interfaces/Types | PascalCase | `ContentProject`, `IVideoRenderer` |
| Functions/methods | camelCase | `generateVideo()`, `approveContent()` |
| Constants | UPPER_SNAKE_CASE | `MAX_FILE_SIZE_MB` |
| Enum members | PascalCase | `VideoStatus.Generated` |
| DB tables | snake_case plural | `content_projects` |
| DB columns | snake_case | `created_at`, `organization_id` |
| Env vars | UPPER_SNAKE_CASE | `NEXORA_SUPABASE_URL` |
| ADR files | `ADR-NNN.md` | `ADR-001.md` |

## 5. Comments

- Explain *why*, not *what*
- Every public API function: JSDoc comment
- Unverified assumptions: `// ASSUMPTION:` prefix
- TODOs: `// TODO:` prefix, linked to issue if available
- Deprecated: `// DEPRECATED:` prefix with removal date

## 6. File Organization

```
src/
  components/     # UI components (web only)
  pages/          # Route pages (web only)
  hooks/          # Custom React hooks (web only)
  services/       # External service adapters
  lib/            # Utility libraries
  types/          # Local type definitions
  __tests__/      # Co-located tests
```

Shared packages follow:
```
src/
  index.ts        # Public exports
  domain/         # Domain logic
  adapters/       # Infrastructure adapters
  __tests__/      # Tests
```

## 7. Error Handling

- Domain errors: typed classes (`ValidationError`, `NotFoundError`, `ForbiddenError`, `ConflictError`)
- Application layer maps domain errors to HTTP responses
- Infrastructure errors wrapped with context, not leaked raw
- Unhandled errors: audit event + generic client message

## 8. Imports

- Relative imports for local files: `./components/Button`
- Package imports for shared packages: `@nexora/domain`
- No barrel exports from deep folders (prefer explicit)
- No circular dependencies

## 9. Testing Naming

- Test files: `*.test.ts` or `*.test.tsx`
- Co-located with source in `__tests__/` folder
- Test descriptions: `describe('ComponentName', ...)` / `it('should ...', ...)`
