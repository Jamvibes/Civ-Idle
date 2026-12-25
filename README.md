# Civ Idle

A browser idle game that follows a settlement from a five-person camp to an orbital observatory.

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

- Select a profession to inspect base output, bonuses, actual gross rates and accumulated practice. New people wait for manual assignment unless you enable a staffing rule.
- Wildlife, plants, fish and timber recover when pressure drops. The panel shows how many workers the habitat can sustain. Excess workers temporarily raise output before resources thin out.
- Gather grain and locate fresh water. Continued gathering unlocks cultivation at 600 worker-seconds. Fields support a fixed number of efficient farmers. Experience, irrigation and managed herds improve farming.
- Keep hunting for hides and exploring for clay. Collect 10 stone and 3 hides to learn knife use and hide preparation. Tools need no upkeep.

## First cities · prototype 0.3

This branch continues the original circular map. The city charter opens the second half of the campaign.

- Follow the clue above the map. Cultivation reveals Public works. Choose a granary early for storage or leave timber and stone available for other uses.
- Village traditions, axes and experienced stone collectors reveal copper. Charcoal pits compete with cooking and housing for wood. The shaft furnace gives 50% more copper per load.
- Irrigation and mining experience lead to tin washing. Bronze casting takes copper, tin and charcoal. Scribes need clay, which potters also use.
- Build a hall of records, produce 60 tablets and reach 25 residents to discover village stewards. Choose a job for future arrivals under Public works or keep staffing manually. No existing workers move.
- Complete the granary and civic square, discover bronze blades and reach 40 residents for a charter. The village remains playable afterwards.

Projects draw materials gradually while the simulation runs. Switching preserves deliveries. A completed project cannot consume further supplies. New industries use the same production, offline, preview and discovery code as the original jobs.

Run `node --experimental-strip-types scripts/campaign-balance.mjs` with Node 22.13+ to simulate eight starts. The script starts with one person per new profession and expands teams after the charter, starts eligible projects in order and reports elapsed seconds at milestones. This measures a scripted path, not typical human playtime.

## Modern campaign preview

After the charter, staff three miners together for two productive minutes. Ironworking, roads and freight open up education, market exchange and mechanisation. Keep clay and tablets flowing to scholars. Industry competes with electricity for coal. The final observatory needs steel, stored energy, circuits and computation. Play continues after completion. Off-world settlements are outside this preview.

The Census unlocks job targets in each profession panel. Accounting adds stock ceilings. Targets restart below 80% of the ceiling. Administration lets idle workers take temporary work under Public works. Bureaucracy adds percentage targets, rounded down. Computing checks minimum input stocks. AI planning can optionally staff missing project inputs. Set a positive target if you want a paused job to resume automatically. Earlier orders take priority when labour is scarce.

Use the industry buttons to fold groups into summary circles. Searching temporarily expands groups. Folding does not affect production.
