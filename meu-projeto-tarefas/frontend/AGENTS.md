# AGENTS.md

- All task data comes from the external REST API via fetch in src/services/api.ts (no mocks/localStorage) — user requirement.
- Tasks are fetched client-side with useQuery (not SSR loader) because the API lives on the user's localhost.
