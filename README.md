# Civ Idle

A browser idle game focused entirely on the dawn of civilization.

Start paused with five people and no food. Assign hunters and gatherers, then unpause to discover resources, professions and early technologies through normal gameplay. Organise a draggable network of connected concepts as your settlement grows.

- Gathering, hunting, fishing, farming, crafts, shelters and animal keeping.
- Tools and clothing improve production; pottery expands storage.
- Automatic population growth; non-food workers need positive food production.
- Device-local autosave and up to eight hours of offline progress.

## Development

Use Node.js 22 (22.17.0 tested). Node 24 on Windows currently encounters a native shutdown error in the build tool after prerendering.

```sh
npm ci
npm run dev
npm run build
npm test
npx tsc --noEmit
```

`lib/game.ts` holds the data-driven economy and deterministic simulation. `app/page.tsx` holds the interface. Build output is `dist/client`.

## Hosting

The GitHub Pages workflow builds the same game under `/Civ-Idle/`. Set repository Settings → Pages → Source to **GitHub Actions**. Sites deployment uses the root path.

Saves are separate for each site/browser. Clearing browser data removes the save. Balancing is prototype-level; the entire chapter is playable.

## Desktop / future Steam release

The browser game now also has a standalone desktop packaging path. Run `npm run desktop:build`, then `npm run desktop:play` with Node 22. `npm run desktop:package` creates a local distributable folder. See [desktop/README.md](desktop/README.md) for architecture, saves, packaging, and the remaining Steam release work. This does not publish anything.

Discoveries emerge from exploration, production and activity milestones, including offline work. Undiscovered concepts remain hidden. Tools are permanent discoveries for particular jobs. Older saves preserve unlocks and basket storage. Former equipment workers become unassigned.

## Hunter-gatherer update

- Select a profession to inspect base output, bonuses, actual gross rates and accumulated practice. New people always wait for manual assignment.
- Wildlife, plants, fish and timber recover when pressure drops. The panel shows how many workers the habitat can sustain. Excess workers temporarily raise output before resources thin out.
- Gather grain and locate fresh water. Continued gathering unlocks cultivation at 600 worker-seconds. Fields support a fixed number of efficient farmers. Experience, irrigation and managed herds improve farming.
- Keep hunting for hides and exploring for clay. Collect 10 stone and 3 hides to learn knife use and hide preparation. Tools need no upkeep.
