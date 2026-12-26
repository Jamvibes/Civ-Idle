# Civ Idle

A browser idle game that follows a settlement from a five-person camp to a settlement around another star.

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

Run `node --experimental-strip-types scripts/campaign-balance.mjs` with Node 22.13+ to simulate eight starts. The script staffs food jobs, frees workers for shelter trades, expands teams after the charter and staffs Mars. It reports seconds to reach 50 residents and the population after 30 minutes. Add `--shelters-first` to prioritise shelters until 50 residents. This measures a scripted path, not typical human playtime.

## Modern campaign preview

After the charter, staff three miners together for two productive minutes. Ironworking, roads and freight open up education, market exchange and mechanisation. Keep clay and tablets flowing to scholars. Industry competes with electricity for coal. The orbital observatory needs steel, stored energy, circuits and computation. The observatory opens the space programme.

The Census unlocks job targets in each profession panel. Accounting adds stock ceilings. Targets restart below 80% of the ceiling. Administration lets idle workers take temporary work under Public works. Bureaucracy adds percentage targets, rounded down. Computing checks minimum input stocks. AI planning can optionally staff missing project inputs. Set a positive target if you want a paused job to resume automatically. Earlier orders take priority when labour is scarce.

Select any stockpile item to open the settlement map. Amber outlines mark sources, green outlines mark users and dashed lines mark bonuses. Select a name above the map to locate it. Connected groups open temporarily, preserving the layout.

Use the industry buttons to fold groups into summary circles. Searching temporarily expands groups. Folding does not affect production.

## Interstellar campaign preview

The campaign has 13 chapters and 92 technologies. The original circles, passive tools and manual start remain. Clues appear during experiments. Three hunters, two smelters, stored food and stored energy can lead to new discoveries.

- Population grows through migration and natural increase. The Population ring tracks the next arrival. Both clocks pause at capacity, during food shortages or when automatic growth is switched off. Old settlements begin with empty clocks and retain their existing food settings. New arrivals are idle unless a profession has been chosen after Village stewards.
- Keep enough production before cooking to feed the new residents with 0.15 food/s left over. Cities keep at least 20% of current upkeep or 1 food/s, whichever is larger. Arrivals leave stored food intact. Five seconds of upkeep in storage attracts parties of up to two and ten seconds attracts up to three. A surplus, fire, shelters and farming speed up migration. Migration slows as population increases.
- Natural growth starts at 3.2% per game minute, with additive bonuses to this rate from Controlled fire (+10%), the first shelter (+15%), Agriculture (+30%), Grain preservation (+15%), Pottery (+5%) and Herbal remedies (+30%). Controlled fire also opens two camp spaces. These rates are tuned for gameplay.
- The Stone circle unlocks Early astronomy and gives land surveys +25% travel speed. Keep a farmer working for two minutes after the discovery to unlock the Seasonal calendar. Progress is cumulative and visible in Farmers and Completed works. The calendar adds 20% of base harvest before hand processing.
- The civic square, roads, great library, cathedral, railway, grid and national network raise regional housing capacity. Ten billion is the Earth population ceiling. Food and labour still constrain growth. A small population can finish the campaign.
- Choose a method on the farmer, ironworker, carter or grid operator circle. Inputs replace the original recipe. Farmers revert to hand work for any shortfall. Other jobs can stall if their suppliers depend on their outputs. Switch methods to restart production. A change clears the input minimum.
- Build a spaceport and launch a crewed capsule to complete Earth. Fuel engineers and flight crews supply the Mars expedition. The expedition and the generation ship each depart with 100 idle residents from Earth. Keep five more people at home.
- Allocate local workers on Mars. Solar power runs ice extraction, oxygen and greenhouses. Empty reserves pause research and construction. Imports cost orbital cargo. Accumulate five minutes of self-sufficiency with imports off to unlock the generation ship. Habitats and research enable shielding and terraforming. The second colony operates independently. Research from both worlds boosts computation on Earth.
- Progress continues for up to eight hours away, including construction, trade and colony production. Existing save fields are preserved. Older saves initialise new resources at zero. Living standards and new Earth population needs are excluded.

## Scouting update

Opening goals track lifetime production and practice. Spending supplies leaves progress intact. Discoveries are listed newest first, with timestamps for discoveries made after this update.

Tracking or 100 gatherer worker-seconds opens scouting. A survey records a find and brings back a single cargo up to available storage. The settlement gets no survey production multiplier. Outpost workers use the local yield of their chosen resource. Deposits such as coal only become identifiable with the relevant discovery.

## Builders

Choose Builders on the settlement map. Shelter-making unlocks basic shelters, animal keeping unlocks enclosures, dwellings unlocks housing upgrades and early cultivation unlocks public works. One crew splits its time across enabled tasks. Select Off, Low, Normal or High for weights of 0, 1, 2 or 4. With twelve builders and High, Normal, Normal priorities the tasks receive six, three and three builders' worth of labour. Turning a task off preserves its progress. Builders need a food surplus and materials.

Shelters, upgrades and enclosures cost 100 labour each. Each public project costs three labour per unit of material. Select one public project at a time. Passive construction bonuses apply to the whole crew. With Village stewards, set a total number of buildings or maintain spare beds and goat spaces. Administration automatically redirects labour from stalled tasks to other enabled work. This never moves workers between professions.

Older saves merge the three crews. Relative staffing sets the initial priorities. Mixed percentage and fixed staffing orders become one headcount based on the saved population. Partial projects retain their materials, and the crew stays assigned when work stops.

Reopening an active save after a minute shows the simulated duration, largest stock changes, new discoveries and construction progress. Paused saves remain paused.

## World map preview

Choose World beside Settlement map. Tracking or 100 gatherer worker-seconds reveals initial paths. The terrain seed persists independently of hunting rolls. Ten home territories have seeded positions, names, terrain, finds and deposits. Essential river, grain, fibre, clay and goat routes are guaranteed. Older surveyed worlds keep their original home layout, finds, yields and active expeditions, with additional deposits and a new overseas chart. Explorers are temporarily assigned in groups of two to six. Travel time scales with party size. Send as many parties as idle people and supplies allow, one per destination. Select a travelling group to see its progress or recall that group only.

Survey the reed beds and discover Village traditions to reach the coast. Sailing requires Canoes, Cordage, Writing and 50 lifetime cordage. With Sailing and a surveyed coast, the Overseas chart opens three nearby destinations. Each opens a farther voyage with Ocean navigation (Sailing, Engineering and 150 lifetime freight). Upgrade ocean transport with ships. At a market, one gold buys four units, one silver buys two and one spice buys one. Imports still require freight and obey the reserve and throughput limits.

With Village traditions and 30 residents, five idle people can establish an outpost in a surveyed territory. Founding spends 100 timber, 60 food and 20 stone per stage. Outpost residents count towards the existing population. Recalling everyone preserves buildings and local inventory. Villages and towns add beds, production bonuses and storage. Discoveries unlock additional minerals and local processing. A processing specialisation combines gathering with processing in one job.

The capital supplies food and receives exports over the same connection, with separate capacity each way. Food settlements contribute to the shared food supply. Overland tracks and paved roads, waterfront canals and railways increase carrying capacity. Surplus waits locally up to the storage limit. A relay can use spare room at a neighbouring settlement. Administration enables optional porter assignment and automatic relay use. Routes only hides unused territory. The full settlement economy remains playable without regional expansion.

Run `node --experimental-strip-types scripts/campaign-balance.mjs --world` and repeat without the flag for eight matched starts. The regional script staffs extra woodcutters, surveys the frontier, founds four outposts, improves roads, uses local managers and crosses the ocean. This measures a scripted path. Player pacing and very large regional economies need further playtesting.
