# Worble — Little words, wonderful worlds

**Explore to Learn. Create to Express.**

Worble is a child-friendly, art-based early language exploration and creative world-building web app featuring Woby. It offers opportunities for vocabulary exposure and creative expression; it is not a clinically validated speech-delay treatment.

## Run Locally

```bash
npm install
npm run dev      # Development server
npm run lint     # TypeScript check (tsc --noEmit)
npm run build    # Production static bundle in dist/
```

No API key or Gemini call is required during gameplay.

## Importing Real Art & Audio Assets

Binary assets from `worble-local-assets-v2.zip` are referenced verbatim through `src/services/assetResolver.ts` (respecting `import.meta.env.BASE_URL`).

1. Copy the contents of `public/assets/` from `worble-local-assets-v2.zip` into this project's `public/assets/` directory (preserving exact subfolder names for `brand/`, `worlds/`, and `audio/`).
2. Reload the app — no component edits are required. Real PNG artwork and OGG/MP3 audio automatically replace the storybook SVG preview fallbacks.

### Asset Notes
- **36 objects / 34 unique vocabulary IDs**: 10 Garden, 14 Playroom, 12 Kitchen.
- **Banana & Table detail audio**: Marked `detailType: 'unknown'` pending listening confirmation of spoken content. UI uses neutral `"Listen slowly"` and whole-word tiles so no false spelling claims are shown.
- **Garden pond**: Consistent across all viewports.
- **Kitchen fridge**: Interactive catalog object only; no duplicate fixed fridge in background layers.

## Stack & Host Compatibility Note

- Shared contract version: `1.0` (`src/contracts/game.ts`, `src/contracts/services.ts`)
- Host environment runs **React 19.0.1**, **Vite 8.3.0**, **TypeScript 7.0.2**, **Tailwind CSS v4**
- Added packages: `react-router-dom@6.28.0` and `konva@9.3.20`
- **Drawing Studio** (`src/features/drawing`) uses `konva@9.3.20` directly via React refs instead of `react-konva@18.2.10` to avoid React 18/19 peer conflicts and keep pointer-move strokes fast without React reconciliation. It remains 100% compatible with React 18.3.1 hosts and exports the exact `DrawingStudioProps` interface.

## Independent Drawing Studio Contract & Smoke Test

Import from `src/features/drawing`:
```ts
import { DrawingStudio, type DrawingAsset, type DrawingStudioProps } from './features/drawing';
```

Smoke test steps:
1. Open Create World → click **Draw** (works even when all objects are locked).
2. Draw rapid continuous strokes with mouse, touch, or stylus across colors and brush sizes.
3. Switch to **Eraser** and erase across strokes — checkerboard preview reveals true cleared alpha (`destination-out`).
4. Test **Undo**, **Redo**, and **Clear** confirmation.
5. Click **Add to World** with an empty canvas (blocked with friendly message), then draw and commit again — transparent PNG blob is stored in IndexedDB and placed on the stage.
6. Re-open **See More → My Drawings** and add a second copy, then save & reload the world.

## Persistence & Privacy

- **Local-only P0**: Saved worlds, thumbnails, and custom drawing PNG blobs are stored privately in IndexedDB (`worble-local-db`). Profiles, audio mute preferences, and owner+world+object unlock flags are stored in `localStorage`.
- Unlock state is separate from `puzzleCompleted`. `Skip for Now` unlocks permanently in Create mode only; closing without skip/completion does not unlock; Explore puzzle completion does not unlock Create items.
- **Optional P1 Cloud Sync**: `src/services/authService.ts` and `src/services/cloudRepository.ts` honestly report local-only mode until cloud credentials (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_PROJECT_ID`) and verified security rules are configured.

## Deployment (Vercel / Static SPA)

- Build command: `npm run build`
- Output directory: `dist`
- `vercel.json` routes client paths to `/index.html` without intercepting `/assets/*`.
