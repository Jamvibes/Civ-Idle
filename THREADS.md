# Threads of Civilisation

Threads is an optional expanded campaign for Civ Idle. Classic stays available and keeps its original save. The expansion runs from one local HTML file with no network dependencies.

## Play

With Node 22.13 or newer, run `node scripts/threads.mjs` and open `public/Threads.html`. Running `npm run dev` or `npm run build` also generates this page. Use **Play Threads** on the classic page. The desktop package opens Threads by default and accepts `--classic` for the original campaign.

The expansion stores a separate world in local storage under `threads.v2`. Desktop also writes to the threads directory in Electron user data. Choose **Settings → Copy classic save** in the same browser and origin or on desktop. You can import an exported JSON record on another device. Importing makes a backup of the active world. Browser storage may be disabled in previews and local file viewers. Use **Export** to keep an independent copy. Keep one running tab per save.

## First campaign

- Select the Hunter and Gatherer circles and assign your first five people by hand. Press **Play**. Give new arrivals jobs collecting stone and timber, making tools, preparing hides and building shelters.
- Select a job to see its materials and priority target. Drag the village nodes or collapse branches. **Arrange** restores the default layout.
- The council unlocks food reserves. Discover record keeping and assign scribes. Once the village has reached 25 people and made 60 tablets, Village stewards unlocks optional automatic staffing in **Workforce**. Switch it on to fill targets in entry order and release workers at stock ceilings. Switch it off to resume manual assignments. New settlements start on manual staffing even when they inherit the discovery.
- Check **Land** to see which work fits the environment. Extra workers have diminishing returns. A mastered profession confers a tradition. Explore with both starting professions even after farming appears.
- Use **Projects** to direct resources. Stone tools stop production at a modest reserve. Increase the number of tool users or let construction draw from stores. The marketplace cycles between timber, stone and off. Each campsite maintains its own stock.
- Train fishers and make spears, tablets and copper to develop navigation and build a harbour. Five free residents, 100 food and 50 timber can establish a settlement. Each new town inherits technology, its founding tradition and, after apprenticeships, some experience.
- A market lets you send goods above a reserve to other settlements. The Land tab handles settlement switching, migration and routes. Bring three settlements together and complete the Hall of Histories. You can continue after earning Legacy.

## Implementation and verification

The TypeScript core exposes the one-second step to the expanded simulation. The expansion registers additional jobs, materials and technologies in its own module graph. Never load that registry into the Classic renderer. Desktop staging generates separate simulation modules for the two save validators.

Run `npm test` for node tests. The controller test uses a simulated DOM. For release testing, check the rendered layout on a phone and a desktop, long-idle returns, import/export, keyboard operation and native packaging. Pacing is provisional. The automated route deliberately makes the full economy reachable in one session.

## Optional Steam achievements

Local achievements work without Steam. For a Steam build, stage the desktop app using `npm run desktop:build`. Install a tested version of `@hagicode/steamworks.js` in `work/desktop-app` for the target OS and CPU. Package the staged app with `node scripts/desktop-package.mjs` so the native dependency is retained. Run from Steam or supply the registered numeric app ID as CIV_STEAM_APP_ID for development. The main process accepts only the achievement IDs below. Native initialization is disabled in smoke mode. Failure to load Steam leaves local play available.

| API name | Unlock |
| --- | --- |
| ROOTS | Complete a shelter |
| FLAME | Discover fire |
| MASTER | Form a tradition |
| COUNCIL | Organise households |
| COPPER | Produce copper |
| SAIL | Establish a second settlement |
| EXCHANGE | Transfer 100 goods |
| LEGACY | Complete the Hall with three settlements |

Configure these IDs in Steamworks before testing. The repository contains neither Steam credentials nor a registered app ID. Native packaging, live achievement verification, store setup, signing and publication remain release work.
