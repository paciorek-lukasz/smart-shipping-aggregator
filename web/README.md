# Smart Shipping Aggregator – web

React + TypeScript frontend for the aggregator API. It walks through four steps (delivery type,
sender, recipient, quotes), validates the forms with the same rules as the API and lists the
quotes returned by `POST /api/quotes`.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

The app calls the relative path `/api/quotes`. In development Vite forwards `/api` to the Go
server on `http://localhost:8090` (start it with `go run ./cmd/server` from the repository root).
To use another backend, set `API_PROXY_TARGET`:

```bash
API_PROXY_TARGET=http://localhost:9000 npm run dev
```

In production, serve the built files and route `/api/` to the Go server from the same host
(for example with Caddy or nginx), so the browser sees a single origin and no CORS is needed.

## Scripts

| Command             | What it does                              |
| ------------------- | ----------------------------------------- |
| `npm run dev`       | Vite dev server with the `/api` proxy     |
| `npm run build`     | Type-checks and builds into `dist/`       |
| `npm run typecheck` | `tsc --noEmit` (strict mode)              |
| `npm run lint`      | ESLint                                    |
| `npm test`          | Vitest and React Testing Library (once)   |

## Structure

- `src/domain/` – party validation, the wizard state machine and the map URL (pure, unit tested)
- `src/api/` – request and response types and the quotes client
- `src/hooks/` – `useQuotes`, loading state and retry
- `src/components/` – one component per step plus the header, stepper and pickup point dialog
- `src/styles.css` – design tokens and styles (plain CSS, light and dark theme)

## Theme

Colours are CSS variables (`--page`, `--surface`, `--ink`, `--muted`, `--line`, `--accent`), the
same names the other portfolio apps use. The theme follows the system setting; the button in the
header overrides it and the choice is remembered in `localStorage`.
