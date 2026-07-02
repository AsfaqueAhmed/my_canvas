# Easy Animaker Clone — v1 Plan

## Context

Browser-based "easy Animaker" clone. Core loop: pick a template or start blank → build a sequence of Scenes → each Scene holds Objects (text, shapes, bundled icons/characters, images) → each Object gets a simple entrance/exit animation preset (no manual keyframing, to keep it "easy" for non-technical users) → scrub/play a preview → export the whole project to an MP4.

Constraints: export must be **client-side** (Canvas/WebGL → WebCodecs, with ffmpeg.wasm fallback), and the build should be **production-real but v1-scoped tight** — real auth/persistence/export, but no multi-app monorepo, admin panel, billing, teams, or server-side rendering for now. Desktop-first (Chrome/Edge), not mobile-first.

Two 2026 facts baked into this design: `mp4-muxer` is deprecated in favor of **Mediabunny** (same author, purpose-built for canvas+audio→MP4), and GSAP is fully free (Webflow-owned) with no licensing blocker for this use case.

## Architecture

**Single Next.js 14 app** (App Router, Route Handlers as the backend) — not a separate monorepo/backend service. One deployable artifact; the backend's job is just CRUD + auth + file upload bookkeeping.

- **Editor canvas**: `react-konva` (Konva.js). Chosen over PixiJS/Fabric because `Konva.Transformer` gives production-grade select/drag/resize/rotate handles out of the box, and Konva's synchronous 2D-canvas draw calls make frame-accurate export straightforward (no async WebGL command-queue timing issues). Pinned to `react-konva@18.2.16` (the React-18-compatible line — `19.x` requires React 19, which this Next.js 14 scaffold doesn't use).
- **Animation determinism**: one pure function `computeSceneStateAtTime(project, t)` computes every object's rendered style at timestamp `t`. Both the live preview (RAF loop) and the export renderer (for-loop over frames) call this *same* function — that's what makes "seek to timestamp T and get an identical frame" work. Entrance/exit presets (`fade`, `slide`, `pop`, `zoom`) are small pure functions of progress `p ∈ [0,1]` using GSAP's stateless easing functions (`gsap.parseEase`), not GSAP's stateful Timeline/ticker.
- **Export pipeline**: **Mediabunny** (`Output` + `CanvasSource` + `AudioBufferSource`) drives `VideoEncoder`/`AudioEncoder` via WebCodecs as the primary path. Feature-detect `VideoEncoder`; fall back to `ffmpeg.wasm` (PNG-sequence → MP4) for unsupported browsers (older Safari, Firefox Android) — same deterministic render loop, different backend for turning frames into a file. Audio sync is solved architecturally: one pre-decoded `AudioBuffer` sized to the same `totalDuration` as the video frame loop, not independently-timed clocks. Export runs in a Web Worker with `OffscreenCanvas` so it doesn't block the UI or die from tab-throttling.
- **Data model**: `Project → Scene[] → SceneObject[]`, one JSON shape used identically by the editor, `computeSceneStateAtTime`, and the export renderer. Each object has one `entrance` + one `exit` `AnimationConfig` (preset + duration + delay) — deliberately not a keyframe array. Stored as a single Prisma `Json` column (`Project.data`) rather than normalized tables, since the whole tree is always read/written as one unit in v1.
- **Auth**: Auth.js (NextAuth v5) Credentials provider, email/password, JWT session in an httpOnly cookie. `bcryptjs` for hashing. No social login in v1. Split into `auth.config.ts` (edge-safe: no providers, used by `middleware.ts`) and `auth.ts` (full config with the Credentials provider, used by route handlers/server components) — the Credentials provider pulls in `bcryptjs`/Prisma, which are Node-only APIs the Edge runtime middleware can't load.
- **DB**: Postgres + Prisma 7 — `User`, `Project` (JSONB `data` column), `Asset` (images/audio), `Export` (bookkeeping row; browser does the actual encoding client-side, then PUTs the finished MP4 to storage and the API flips status to `COMPLETE`), `Template` (starter projects). Prisma 7 requires a driver adapter (`@prisma/adapter-pg`) passed to the `PrismaClient` constructor, plus a `prisma.config.ts` with `datasource.url` for the CLI (migrate/generate) — the CLI and the runtime client are configured separately in this version.
- **Storage**: **local filesystem** for v1 (`src/lib/storage/local.ts`, files under `./uploads`, served via an API route) — swapped in from the original S3/R2 plan since S3 credentials aren't available yet. Kept behind a `saveFile(kind, filename, bytes)` function so it can be swapped for an S3-backed implementation later without touching callers.

### Folder structure
```
my_canvas/
  prisma/schema.prisma
  prisma.config.ts
  docker-compose.yml            # local Postgres (port 5433, avoids clashing with other projects)
  src/
    app/
      (auth)/login, signup
      (dashboard)/projects/, projects/[projectId]/   # editor lives here
      api/auth/, projects/, assets/, exports/, templates/
    components/editor/       # Stage, Transformer, ObjectRenderers/, Timeline, PlaybackControls, panels
    components/ui/           # shadcn/ui
    lib/animation/           # animation-presets.ts, computeSceneState.ts
    lib/export/              # exportViaWebCodecs.ts (Mediabunny), exportViaFfmpegWasm.ts, exportWorker.ts
    lib/db/prisma.ts
    lib/storage/local.ts     # local filesystem storage (S3-swappable later)
    lib/auth/auth.config.ts  # edge-safe config (middleware)
    lib/auth/auth.ts         # full config w/ Credentials provider (route handlers/server components)
    lib/types/project.ts     # single source of truth TS types
    templates/starter-templates.ts
  public/icons/               # bundled SVG icon/character library
```

Key packages: `next@14`, `react-konva@18.2.16`, `konva`, `gsap`, `mediabunny`, `@ffmpeg/ffmpeg` + `@ffmpeg/core`, `prisma`/`@prisma/client`/`@prisma/adapter-pg`/`pg`, `next-auth@beta` (v5), `bcryptjs`, `zod`, `zustand`, Tailwind.

## Data Model (core shape)

```ts
type AnimationPreset = 'fade' | 'slide' | 'pop' | 'zoom' | 'none';
interface AnimationConfig { preset: AnimationPreset; durationMs: number; delayMs: number }

interface BaseObject {
  id: string; type: 'text' | 'image' | 'shape' | 'icon';
  x: number; y: number; width: number; height: number;
  rotationDeg: number; zIndex: number; opacity: number;
  entrance: AnimationConfig; exit: AnimationConfig;
}
// TextObject, ImageObject, ShapeObject, IconObject extend BaseObject with type-specific fields

interface Scene {
  id: string; order: number; durationMs: number; backgroundColor: string;
  objects: SceneObject[]; transitionOut?: 'cut' | 'fade';
}

interface Project {
  id: string; ownerId: string; title: string;
  widthPx: number; heightPx: number; fps: 30;
  scenes: Scene[]; audioTrack?: { assetId: string; volume: number; loop: boolean };
}
```

Implemented at [src/lib/types/project.ts](src/lib/types/project.ts).

## V1 Scope

- Email/password auth (Auth.js Credentials + JWT) — **done**
- Project CRUD (blank or from starter template)
- Scene editor: add/remove/reorder scenes, duration, background color
- Object library: text, basic shapes, bundled SVG icons/characters, user-uploaded images
- Object manipulation: drag/resize/rotate (Konva Transformer), z-index reorder, delete
- Animation presets: entrance + exit from {fade, slide, pop, zoom, none}, duration/delay
- Timeline: scene strip, playhead scrub, play/pause preview
- Single background audio track: upload, volume, loop
- Export to MP4: Mediabunny/WebCodecs primary, ffmpeg.wasm fallback, progress UI, downloadable + persisted
- 4–6 hardcoded starter templates
- Desktop-targeted UI (Chrome/Edge)

**Explicitly deferred (Phase 2+):** full keyframe editor, multi-track audio/voiceover/TTS, real-time collaboration, billing, admin panel, server-side rendering, character rigging/lip-sync, template marketplace, social login, video/animated backgrounds, richer transitions, mobile-optimized editor. S3/R2 storage migration also belongs here once credentials are available.

## Build Order

1. **M0 — Skeleton** ✅ *done*: Next.js scaffold, Prisma+Postgres, Auth.js login/signup working, protected empty `/projects` page. Verified live: signup → auto-login → protected page → logout → middleware redirect → login-with-callback.
2. **M1 — Static scene render**: hardcoded `Scene` rendered read-only via react-konva — proves data model → canvas path.
3. **M2 — Object manipulation**: `Konva.Transformer`, object library panel, layers panel, local/Zustand state only.
4. **M3 — Animation presets**: `animation-presets.ts` + `computeSceneStateAtTime`, per-object preset UI, RAF-driven play/pause.
5. **M4 — Multi-scene timeline**: scene list panel, cross-scene scrubber, playback continuity.
6. **M5 — Export (highest risk)**: `exportViaWebCodecs.ts` via Mediabunny against a headless export-mode stage, driven by the same `computeSceneStateAtTime`; verify output matches live preview at sampled timestamps; add audio mixing; add ffmpeg.wasm fallback second.
7. **M6 — Persistence**: Project CRUD API routes, autosave, local asset uploads (`src/lib/storage/local.ts`), `Export` bookkeeping.
8. **M7 — Templates + polish**: seed starter templates, error/edge-case handling, unsupported-browser messaging.

Export (M5) is deliberately sequenced right after the core editor/animation slice, before persistence — it's the feature most likely to force a rework of the data model or animation approach, so it should fail fast if something's wrong rather than surface late.

## Verification

- After M1–M4: manually exercise the editor in-browser (add/move/animate objects, scrub timeline) via the dev server.
- After M5: export a short test project, play the resulting MP4, and spot-check frames against the live preview at matching timestamps to confirm the shared `computeSceneStateAtTime` produces identical output in both paths.
- After M6: full signup → create project → edit → save → reload → export → download round trip.
- Test in both a WebCodecs-capable browser (Chrome) and a fallback path (force-disable `VideoEncoder` or test on an older Safari) to confirm the ffmpeg.wasm path also produces a correct MP4.

## Local Dev Setup

- `docker compose up -d db` — starts Postgres on `localhost:5433` (user/pass/db: `canvas`/`canvas`/`my_canvas`; port offset from 5432 to avoid clashing with other projects' Postgres containers).
- Copy `.env.example` → `.env`, generate `AUTH_SECRET` with `openssl rand -base64 32`.
- `pnpm install`
- `npx prisma migrate dev` — applies migrations.
- `pnpm dev` — starts the app (see `.claude/launch.json`; falls back to an alternate port via `autoPort` if 3000 is taken).
