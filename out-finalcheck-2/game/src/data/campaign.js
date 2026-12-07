export const SYSTEMS = [
  {
    id: 'ilex',
    name: 'Ilex Anchorage',
    epithet: 'green lamps around the home pier',
    color: '#95d67b',
    accent: '#e5b75e',
    nebula: '#254d43',
    danger: 8,
    storm: 0,
    chart: { x: 0.46, y: 0.56 },
    briefing: 'A sheltered anchorage where every outbound crew leaves a lamp burning.',
    sites: [
      {
        id: 'anchorage-spindle', name: 'Anchorage Spindle', kind: 'station', biome: 'harbor mast', danger: 4,
        x: -610, y: 70, radius: 44, scanNeed: 30, dock: true, tags: ['station', 'harbor'],
        reward: { data: 10, azurite: 0 },
        text: 'The spindle is older than the charter: three rotating piers, a kiln for hull enamel, and a brass telescope chained open at the meridian.',
        consequence: 'Harbor crews will refuel, repair and refit the skiff whenever it docks here.',
      },
      {
        id: 'gullwing-shoal', name: 'Gullwing Shoal', kind: 'anomaly', biome: 'light migration', danger: 7,
        x: -170, y: -430, radius: 38, scanNeed: 50, tags: ['bio', 'light'],
        reward: { data: 22, azurite: 8 },
        text: 'Not birds but panes of polarized light, thousands of them turning together like a flock startled by the skiff’s engine note.',
        consequence: 'Their migration line points toward richer bio-luminescent contacts in nearby systems.',
      },
      {
        id: 'mossbright-moonlet', name: 'Mossbright Moonlet', kind: 'planet', biome: 'wet green regolith', danger: 10,
        x: 330, y: -230, radius: 56, scanNeed: 70, landable: true, tags: ['bio', 'surface'],
        reward: { data: 28, azurite: 12 },
        text: 'A moonlet upholstered in luminous moss. Every footstep presses out a slow green flash that takes minutes to fade.',
        consequence: 'Rover samples from its moss mats feed the Bluewake Census and store well against starvation.',
        surface: { ground: '#273322', sky: '#122019', flora: 'moss', sample: 'mossbright culture', hazard: 'spore geysers' },
      },
      {
        id: 'copper-rain-buoy', name: 'Copper Rain Buoy', kind: 'relic', biome: 'weather machine', danger: 12,
        x: 610, y: 250, radius: 35, scanNeed: 55, tags: ['relic', 'storm'],
        reward: { data: 30, azurite: 18 },
        text: 'A pre-charter weather buoy still seeding copper rain into the dark. Its tally wheel has never stopped counting.',
        consequence: 'Its pressure tables make the first red-static crossing cheaper to read, though never safe.',
      },
      {
        id: 'cinderfly-drift', name: 'Cinderfly Drift', kind: 'cache', biome: 'mineral swarm', danger: 9,
        x: -330, y: 390, radius: 34, scanNeed: 45, tags: ['cache', 'crystal'],
        reward: { data: 14, azurite: 34 },
        text: 'Azurite flecks cling to burnt insectoid shells, a glittering swarm frozen mid-evacuation around a cold seed rock.',
        consequence: 'The shells are brittle enough to strip clean: a small but immediate azurite windfall.',
      },
    ],
  },
  {
    id: 'opaline',
    name: 'Opaline Shallows',
    epithet: 'brine ice and mirror weather',
    color: '#8fd8ef',
    accent: '#f1e6c9',
    nebula: '#1c5260',
    danger: 18,
    storm: 0,
    chart: { x: 0.20, y: 0.42 },
    briefing: 'A pale system where ice reflects things that have not happened yet.',
    sites: [
      {
        id: 'mirror-reef', name: 'Mirror Reef', kind: 'anomaly', biome: 'reflective ice reef', danger: 18,
        x: -640, y: -160, radius: 46, scanNeed: 80, tags: ['ice', 'anomaly'],
        reward: { data: 38, azurite: 14 },
        text: 'The reef returns every scan seven seconds late, as if the signal first has to be argued with underwater.',
        consequence: 'Corrected for the delay, the resonator resolves distant ice contacts at longer range.',
      },
      {
        id: 'brine-comet', name: 'Brine Comet', kind: 'comet', biome: 'saltwater tail', danger: 21,
        x: -80, y: -500, radius: 39, scanNeed: 85, tags: ['ice', 'wanderer'],
        reward: { data: 42, azurite: 18 },
        text: 'Its tail tastes of ancient oceans. Frozen microfossils turn in the vapor like commas looking for a sentence.',
        consequence: 'The fossil salts refine ship stores: every future jump consumes slightly less food.',
      },
      {
        id: 'winter-aerarium', name: 'Winter Aerarium', kind: 'relic', biome: 'abandoned atmosphere garden', danger: 25,
        x: 470, y: -280, radius: 48, scanNeed: 95, tags: ['relic', 'bio', 'ice'],
        reward: { data: 48, azurite: 20 },
        text: 'A glass orchard drifting intact around a dead furnace. Inside, white flowers open only when the skiff’s shadow crosses them.',
        consequence: 'Its seed vault contains edible cultures the harbor will pay well to propagate.',
      },
      {
        id: 'opal-undertow', name: 'Opal Undertow', kind: 'anomaly', biome: 'gravity shear', danger: 28,
        x: 690, y: 230, radius: 41, scanNeed: 90, tags: ['anomaly', 'hazard'],
        reward: { data: 52, azurite: 16 },
        text: 'A narrow river of wrong gravity pulls pebbles into spirals. The skiff’s keel rings whenever the bow crosses it.',
        consequence: 'Mapping the shear reveals a safe slingshot line toward the inner relic systems.',
      },
      {
        id: 'nacre-larder', name: 'Nacre Larder', kind: 'cache', biome: 'sealed supply cache', danger: 15,
        x: -350, y: 390, radius: 34, scanNeed: 55, tags: ['cache'],
        reward: { data: 16, azurite: 46 },
        text: 'A cache sealed in nacreous wax, stamped with the blue nail-mark of a surveyor missing for forty years.',
        consequence: 'Inside are clean fuel pellets, enough azurite ore to matter, and no explanation.',
      },
    ],
  },
  {
    id: 'cinnabar',
    name: 'Cinnabar Maw',
    epithet: 'a furnace eating its own moons',
    color: '#ff745e',
    accent: '#ffd08a',
    nebula: '#5c251d',
    danger: 34,
    storm: 1,
    chart: { x: 0.24, y: 0.78 },
    briefing: 'Red-static weather hides valuable mineral seams and unpleasant decisions.',
    sites: [
      {
        id: 'red-static-kettle', name: 'Kettle of Red Static', kind: 'storm', biome: 'electrical weather', danger: 36,
        x: -590, y: -270, radius: 46, scanNeed: 110, tags: ['storm', 'hazard'],
        reward: { data: 60, azurite: 24 },
        text: 'Lightning boils upward through iron vapor. The storm makes a sound like cutlery being sharpened inside the hull.',
        consequence: 'Charting its rhythm opens short safe lanes through every red-static belt in the expanse.',
      },
      {
        id: 'brassglass-caldera', name: 'Brassglass Caldera', kind: 'planet', biome: 'volcanic glass fields', danger: 38,
        x: 90, y: -420, radius: 62, scanNeed: 120, landable: true, tags: ['volcanic', 'surface', 'crystal'],
        reward: { data: 55, azurite: 42 },
        text: 'The caldera floor is a frozen explosion: brass-colored glass folded into ropes, still warm enough to tick under the rover wheels.',
        consequence: 'Surface seams here carry dense azurite, but hot vents punish a slow extraction.',
        surface: { ground: '#45261e', sky: '#1e1110', flora: 'obsidian', sample: 'brassglass vein', hazard: 'thermal vents' },
      },
      {
        id: 'salamander-forge', name: 'Salamander Forge', kind: 'relic', biome: 'thermal machine', danger: 42,
        x: 620, y: -110, radius: 45, scanNeed: 125, tags: ['relic', 'volcanic'],
        reward: { data: 68, azurite: 36 },
        text: 'A self-repairing factory shaped like a sleeping salamander. It has been making the same bronze nail for centuries.',
        consequence: 'The nail pattern matches hull rivets in the home anchorage: someone here built the first survey skiffs.',
      },
      {
        id: 'emberkrill-bloom', name: 'Emberkrill Bloom', kind: 'anomaly', biome: 'heat-fed plankton', danger: 31,
        x: 520, y: 370, radius: 40, scanNeed: 90, tags: ['bio', 'volcanic'],
        reward: { data: 46, azurite: 18 },
        text: 'Tiny translucent creatures crowd the warm current, each carrying one coal-red point of light in its stomach.',
        consequence: 'They migrate away from lightning several seconds before it strikes: a living storm alarm.',
      },
      {
        id: 'ashpay-vault', name: 'Ashpay Vault', kind: 'cache', biome: 'buried treasury', danger: 33,
        x: -430, y: 370, radius: 35, scanNeed: 75, tags: ['cache', 'volcanic'],
        reward: { data: 18, azurite: 62 },
        text: 'A strongbox of volcano glass, filled with taxed azurite someone preferred to hide rather than surrender.',
        consequence: 'The assay is pure enough to finance a major refit without returning home.',
      },
    ],
  },
  {
    id: 'thistle',
    name: 'Thistle Bloom',
    epithet: 'pressure-green biology in open vacuum',
    color: '#9ee27f',
    accent: '#ff8fb0',
    nebula: '#2c5330',
    danger: 28,
    storm: 0,
    chart: { x: 0.55, y: 0.45 },
    briefing: 'Life here does not need a planet. It merely appreciates one.',
    sites: [
      {
        id: 'orchard-of-spines', name: 'Orchard of Spines', kind: 'planet', biome: 'vacuum fruit forest', danger: 29,
        x: -520, y: 240, radius: 63, scanNeed: 115, landable: true, tags: ['bio', 'surface'],
        reward: { data: 58, azurite: 28 },
        text: 'Black trees carry translucent fruit filled with moving seeds. The fruit ripens only when unobserved for several orbits.',
        consequence: 'Rover samples prove the seeds eat static, making them valuable storm-proofing cultures.',
        surface: { ground: '#28311d', sky: '#101b18', flora: 'orchard', sample: 'spinefruit seed', hazard: 'static thorns' },
      },
      {
        id: 'greenhouse-arcology', name: 'Greenhouse Arcology', kind: 'station', biome: 'derelict habitat', danger: 24,
        x: 20, y: -460, radius: 48, scanNeed: 100, dock: true, tags: ['station', 'bio', 'relic'],
        reward: { data: 52, azurite: 20 },
        text: 'A hollow ring of soil and glass. Its caretaker machines still argue over whether the crew is merely very late.',
        consequence: 'Its docking cradle can patch hull plates with woven cellulose, cheap and strangely resilient.',
      },
      {
        id: 'pollen-serpent', name: 'Pollen Serpent', kind: 'anomaly', biome: 'living particle chain', danger: 32,
        x: 600, y: -190, radius: 43, scanNeed: 105, tags: ['bio', 'anomaly'],
        reward: { data: 64, azurite: 22 },
        text: 'Millions of pollen grains align into a single snake-shaped decision. It inspects the resonator pulse, then politely moves aside.',
        consequence: 'The serpent’s alignment reveals hidden electrostatic lanes through the bloom.',
      },
      {
        id: 'loamwhale-nest', name: 'Loamwhale Nest', kind: 'anomaly', biome: 'vacuum megafauna nest', danger: 35,
        x: 520, y: 350, radius: 52, scanNeed: 125, tags: ['bio', 'leviathan'],
        reward: { data: 74, azurite: 25 },
        text: 'A cradle of woven asteroid roots holds three eggs the size of towers. Something enormous is circling beyond sensor range.',
        consequence: 'The shells carry pressure-proof membranes; harbor shipwrights will trade heavily for the measurements.',
      },
      {
        id: 'apothecary-cache', name: 'Apothecary Cache', kind: 'cache', biome: 'medical supply cache', danger: 22,
        x: -390, y: -330, radius: 34, scanNeed: 65, tags: ['cache', 'bio'],
        reward: { data: 20, azurite: 42 },
        text: 'Waxed bottles of green medicine and a note: FOR THE CREW WHO COMES AFTER, IF THEY ARE KIND TO THE GARDEN.',
        consequence: 'The tonic restores stores and can be sold as a rare culture base.',
      },
    ],
  },
  {
    id: 'reliquary',
    name: 'Reliquary Drift',
    epithet: 'a procession of machines remembering people',
    color: '#e6c77c',
    accent: '#67e4d7',
    nebula: '#4d3e25',
    danger: 42,
    storm: 1,
    chart: { x: 0.57, y: 0.79 },
    briefing: 'Every object here appears ceremonial until it begins calculating.',
    sites: [
      {
        id: 'cartographers-orrery', name: 'Cartographer’s Orrery', kind: 'relic', biome: 'navigational machine', danger: 40,
        x: -620, y: -130, radius: 50, scanNeed: 130, tags: ['relic', 'navigation'],
        reward: { data: 84, azurite: 36 },
        text: 'Nine brass worlds orbit a blackened lamp. None match the current sky until the skiff’s shadow becomes the tenth.',
        consequence: 'The orrery corrects all route projections, trimming fuel costs on long jumps.',
      },
      {
        id: 'bell-of-vacuum', name: 'Bell of Vacuum', kind: 'relic', biome: 'silent resonance shell', danger: 45,
        x: -80, y: -480, radius: 47, scanNeed: 140, tags: ['relic', 'anomaly'],
        reward: { data: 92, azurite: 28 },
        text: 'The bell rings only in the absence of matter. Each scan returns as a perfect silence shaped like a door.',
        consequence: 'Its silence points toward the final meridian more strongly than any visible star.',
      },
      {
        id: 'processional-masks', name: 'Processional Masks', kind: 'anomaly', biome: 'machine funeral', danger: 43,
        x: 590, y: -250, radius: 44, scanNeed: 120, tags: ['relic', 'machine'],
        reward: { data: 76, azurite: 30 },
        text: 'Thirty ceramic faces drift in single file. When scanned, each turns slightly aside, unwilling to be counted first.',
        consequence: 'Their procession encodes a safe order for crossing the drift’s mine-like debris.',
      },
      {
        id: 'choir-reliquary', name: 'Choir Reliquary', kind: 'planet', biome: 'cathedral moon', danger: 48,
        x: 450, y: 330, radius: 64, scanNeed: 150, landable: true, tags: ['relic', 'surface'],
        reward: { data: 98, azurite: 45 },
        text: 'A moon hollowed into nested chapels. The wind moving through them makes chords no throat could sustain.',
        consequence: 'The rover can recover resonance keys from the choir floor, worth both data and dangerous attention.',
        surface: { ground: '#3d3628', sky: '#14151b', flora: 'cathedral', sample: 'resonance key', hazard: 'falling bells' },
      },
      {
        id: 'tithe-vault', name: 'Tithe Vault', kind: 'cache', biome: 'sealed offering store', danger: 39,
        x: -420, y: 390, radius: 34, scanNeed: 85, tags: ['cache', 'relic'],
        reward: { data: 26, azurite: 72 },
        text: 'A black box packed with azurite tokens, each engraved with a different crew member’s last mistake.',
        consequence: 'The tokens are legal tender nowhere and valuable everywhere.',
      },
    ],
  },
  {
    id: 'glasswound',
    name: 'Glasswound Expanse',
    epithet: 'the bright debris of an unfinished collision',
    color: '#a7e8ff',
    accent: '#ff7868',
    nebula: '#24445a',
    danger: 48,
    storm: 2,
    chart: { x: 0.73, y: 0.34 },
    briefing: 'Beautiful, lucrative, and full of edges.',
    sites: [
      {
        id: 'splintered-lens', name: 'Splintered Lens', kind: 'relic', biome: 'broken observatory', danger: 47,
        x: -620, y: -250, radius: 49, scanNeed: 145, tags: ['relic', 'crystal'],
        reward: { data: 105, azurite: 46 },
        text: 'A lens larger than a city cracked without falling apart. Every fragment still shows the same star, but from different centuries.',
        consequence: 'The oldest image contains the exact shape of the Azurite Meridian before it dimmed.',
      },
      {
        id: 'quartz-menagerie', name: 'Quartz Menagerie', kind: 'anomaly', biome: 'crystal life', danger: 44,
        x: 40, y: -480, radius: 45, scanNeed: 125, tags: ['crystal', 'bio'],
        reward: { data: 84, azurite: 38 },
        text: 'Transparent creatures with mineral bones graze on charged dust. Their hearts are visible, slow and blue.',
        consequence: 'Their grazing trails outline safe passages through razor debris.',
      },
      {
        id: 'white-harrow', name: 'White Static Harrow', kind: 'storm', biome: 'charged crystal storm', danger: 52,
        x: 620, y: -180, radius: 47, scanNeed: 155, tags: ['storm', 'crystal', 'hazard'],
        reward: { data: 112, azurite: 52 },
        text: 'The harrow is white because it is every color arriving late. It shaves metal without touching it.',
        consequence: 'Timing its pulses is the only reliable way to survive the outer meridian corridor.',
      },
      {
        id: 'azurite-motherlode', name: 'Azurite Motherlode', kind: 'cache', biome: 'dense mineral seam', danger: 49,
        x: 540, y: 340, radius: 42, scanNeed: 130, tags: ['cache', 'crystal'],
        reward: { data: 34, azurite: 108 },
        text: 'A blue seam so dense it warps compass needles and dental fillings. The mine markings are recent and terrified.',
        consequence: 'Enough azurite for a full refit, if the hull survives carrying it out.',
      },
      {
        id: 'knife-moon', name: 'Knife Moon', kind: 'planet', biome: 'shattered silica crust', danger: 50,
        x: -430, y: 360, radius: 58, scanNeed: 135, landable: true, tags: ['crystal', 'surface'],
        reward: { data: 92, azurite: 48 },
        text: 'The whole moon rings like a blade when its star rises. Its valleys are filled with transparent sand sharp enough to cut light.',
        consequence: 'Surface samples can be honed into resonator prisms worth a small fortune in data.',
        surface: { ground: '#28394a', sky: '#07111c', flora: 'crystal', sample: 'honed silica prism', hazard: 'glass shard squalls' },
      },
    ],
  },
  {
    id: 'midden',
    name: 'Leviathan Midden',
    epithet: 'where the large old things came to finish',
    color: '#b69cff',
    accent: '#67e4d7',
    nebula: '#312646',
    danger: 55,
    storm: 2,
    chart: { x: 0.48, y: 0.17 },
    briefing: 'The further map is written in bone, memory and appetite.',
    sites: [
      {
        id: 'ribcage-continent', name: 'Ribcage Continent', kind: 'planet', biome: 'fossil megastructure', danger: 54,
        x: -580, y: 250, radius: 66, scanNeed: 150, landable: true, tags: ['leviathan', 'surface'],
        reward: { data: 118, azurite: 58 },
        text: 'A dead creature so large its ribs weathered into mountain ranges. Lichen farms glow in the marrow valleys.',
        consequence: 'The rover can cross the fossil plain and recover marrow-light cultures found nowhere else.',
        surface: { ground: '#302a38', sky: '#100d18', flora: 'bones', sample: 'marrow-light lichen', hazard: 'scavenger swarms' },
      },
      {
        id: 'beached-horizon', name: 'Beached Horizon', kind: 'anomaly', biome: 'dead sky object', danger: 57,
        x: 20, y: -500, radius: 50, scanNeed: 150, tags: ['leviathan', 'anomaly'],
        reward: { data: 126, azurite: 44 },
        text: 'An impossible curved object blocks the stars. It is not big; it is simply nearer than distance allows.',
        consequence: 'Approaching it teaches the crew how little they understand scale, and improves every subsequent deep scan.',
      },
      {
        id: 'lanternfish-cathedral', name: 'Lanternfish Cathedral', kind: 'anomaly', biome: 'living congregation', danger: 52,
        x: 620, y: -230, radius: 48, scanNeed: 140, tags: ['bio', 'leviathan', 'light'],
        reward: { data: 108, azurite: 48 },
        text: 'Huge blind fish drift nose to nose, their forehead lamps spelling out intervals older than music.',
        consequence: 'The light intervals match the Bell of Vacuum. Together they form directions to Choir’s End.',
      },
      {
        id: 'mourning-krill', name: 'Mourning Krill', kind: 'anomaly', biome: 'grieving swarm', danger: 49,
        x: 540, y: 330, radius: 43, scanNeed: 125, tags: ['bio', 'leviathan'],
        reward: { data: 92, azurite: 30 },
        text: 'The krill gather in slow black ribbons around nothing visible. Their shells click in patterns too regular for feeding.',
        consequence: 'They are mourning a predator that may still be present. The log recommends leaving quickly.',
      },
      {
        id: 'toothsome-cache', name: 'Toothsome Cache', kind: 'cache', biome: 'bitten supply pod', danger: 51,
        x: -410, y: -360, radius: 35, scanNeed: 90, tags: ['cache', 'leviathan'],
        reward: { data: 32, azurite: 82 },
        text: 'Half the pod has been bitten away. The remaining half is packed with untouched azurite and one clean human tooth.',
        consequence: 'The crew votes not to discuss the tooth and divides the azurite carefully.',
      },
    ],
  },
  {
    id: 'choir',
    name: 'Choir’s End',
    epithet: 'the dim terminal of the meridian',
    color: '#67e4d7',
    accent: '#ff665f',
    nebula: '#173e48',
    danger: 64,
    storm: 3,
    chart: { x: 0.84, y: 0.62 },
    briefing: 'Every route in the expanse eventually stops pretending it does not lead here.',
    sites: [
      {
        id: 'listening-gate', name: 'The Listening Gate', kind: 'relic', biome: 'meridian threshold', danger: 66,
        x: -570, y: -210, radius: 55, scanNeed: 170, tags: ['relic', 'meridian', 'anomaly'],
        reward: { data: 140, azurite: 70 },
        text: 'A gate that does not open. Instead it listens, and the part of the skiff that answers is not a machine.',
        consequence: 'The gate’s answer is a coordinate hidden inside the crew’s own engine noise.',
      },
      {
        id: 'starless-orchard', name: 'Starless Orchard', kind: 'planet', biome: 'dark biosphere', danger: 61,
        x: -80, y: -480, radius: 63, scanNeed: 155, landable: true, tags: ['bio', 'surface', 'meridian'],
        reward: { data: 126, azurite: 54 },
        text: 'No sunlight reaches the orchard, yet its trees flower. Each blossom is lit by a tiny fossilized star trapped in amber.',
        consequence: 'Its fruit contains enough chemical light to keep the expedition stores alive on the long return.',
        surface: { ground: '#1c2630', sky: '#050a11', flora: 'starless', sample: 'fossil-star fruit', hazard: 'unlit predator roots' },
      },
      {
        id: 'palimpsest-sun', name: 'Palimpsest Sun', kind: 'star', biome: 'rewritten star', danger: 69,
        x: 630, y: -250, radius: 50, scanNeed: 175, tags: ['star', 'meridian', 'anomaly'],
        reward: { data: 158, azurite: 72 },
        text: 'The sun has been edited. Beneath its current light are older instructions, partially burned through but still legible.',
        consequence: 'The oldest instruction is simply RETURN WITH THE MAP ALIVE.',
      },
      {
        id: 'azurite-meridian', name: 'Azurite Meridian', kind: 'anomaly', biome: 'terminal current', danger: 72,
        x: 560, y: 310, radius: 58, scanNeed: 190, tags: ['meridian', 'crystal', 'storm'],
        reward: { data: 220, azurite: 110 },
        text: 'A blue current running through nothing, connecting every scan the expedition has ever made. It recognizes the skiff by name.',
        consequence: 'Charting it completes the deep atlas and makes the home route visible through any storm.',
      },
      {
        id: 'last-cache', name: 'Last Cache of the Survey', kind: 'cache', biome: 'forward depot', danger: 58,
        x: -470, y: 390, radius: 35, scanNeed: 95, tags: ['cache', 'meridian'],
        reward: { data: 38, azurite: 96 },
        text: 'A depot stocked before the expedition began, in handwriting the pilot does not remember learning.',
        consequence: 'Inside is exactly what the return journey requires, plus one extra day of stores labelled DOUBT.',
      },
    ],
  },
];

export const ROUTES = [
  ['ilex', 'opaline', 11, 1.0],
  ['ilex', 'cinnabar', 15, 1.4],
  ['ilex', 'thistle', 15, 1.4],
  ['opaline', 'thistle', 14, 1.2],
  ['cinnabar', 'reliquary', 14, 1.3],
  ['thistle', 'reliquary', 11, 1.0],
  ['thistle', 'glasswound', 18, 1.7],
  ['reliquary', 'glasswound', 13, 1.1],
  ['glasswound', 'midden', 15, 1.2],
  ['midden', 'choir', 22, 1.9],
  ['glasswound', 'choir', 19, 1.8],
  ['reliquary', 'choir', 24, 2.2],
];

export const STORM_FRONTS = [
  {
    id: 'red-static', name: 'Red Static Front', color: '#ff665f',
    chart: { x: 0.48, y: 0.72 }, radius: 0.115,
    text: 'iron lightning; raises fuel costs and hull risk in the southern lanes',
  },
  {
    id: 'white-harrow-front', name: 'White Harrow Front', color: '#d8f3ff',
    chart: { x: 0.69, y: 0.35 }, radius: 0.105,
    text: 'crystal charge; scan ghosts appear before real contacts',
  },
  {
    id: 'choir-pressure', name: 'Choir Pressure Front', color: '#67e4d7',
    chart: { x: 0.77, y: 0.59 }, radius: 0.125,
    text: 'the terminal current pushing back against every route home',
  },
];

export const CONTRACTS = [
  {
    id: 'bluewake-census', name: 'Bluewake Census', patron: 'The Nacre Botanicals',
    stages: [
      { type: 'chartTag', tag: 'bio', count: 3, label: 'Chart 3 living phenomena' },
      { type: 'chartTag', tag: 'bio', count: 6, label: 'Chart 6 living phenomena' },
    ],
    reward: { azurite: 90, data: 70 },
    text: 'Prove that vacuum is not empty; it is merely difficult to interview.',
  },
  {
    id: 'red-weatherline', name: 'Red Static Weatherline', patron: 'Harbor insurance office',
    stages: [
      { type: 'chartTag', tag: 'storm', count: 1, label: 'Chart 1 storm phenomenon' },
      { type: 'chartDanger', danger: 45, count: 2, label: 'Chart 2 contacts at danger 45+' },
    ],
    reward: { azurite: 110, data: 60 },
    text: 'The office sells fewer funerals when the weather is honest.',
  },
  {
    id: 'reliquary-tithe', name: 'The Reliquary Tithe', patron: 'Archivist-under-Glass',
    stages: [
      { type: 'chartTag', tag: 'relic', count: 2, label: 'Chart 2 relic machines' },
      { type: 'enterSystem', system: 'reliquary', count: 1, label: 'Enter the Reliquary Drift' },
    ],
    reward: { azurite: 95, data: 105 },
    text: 'Bring back evidence that the machines remember correctly.',
  },
  {
    id: 'practical-hunger', name: 'A Practical Hunger', patron: 'The shipwright cooperative',
    stages: [
      { type: 'cache', count: 2, label: 'Recover 2 supply caches' },
      { type: 'cache', count: 4, label: 'Recover 4 supply caches' },
    ],
    reward: { azurite: 105, data: 35 },
    text: 'Exploration is a noble word for logistics with better scenery.',
  },
  {
    id: 'moons-underfoot', name: 'Moons Underfoot', patron: 'Rover guild of Ilex',
    stages: [
      { type: 'sample', count: 2, label: 'Extract 2 rover samples' },
      { type: 'sample', count: 5, label: 'Extract 5 rover samples' },
    ],
    reward: { azurite: 125, data: 75 },
    text: 'Orbital scans are opinions. Samples are facts with dirt on them.',
  },
  {
    id: 'cartographers-wager', name: 'Cartographer’s Wager', patron: 'The open atlas table',
    stages: [
      { type: 'systems', count: 3, label: 'Enter 3 systems' },
      { type: 'systems', count: 6, label: 'Enter 6 systems' },
    ],
    reward: { azurite: 100, data: 100 },
    text: 'The table bets nobody can hold the whole expanse in one head.',
  },
  {
    id: 'no-empty-hands', name: 'No Empty Hands', patron: 'Azurite exchange',
    stages: [
      { type: 'azuriteEarned', count: 260, label: 'Earn 260 azurite' },
      { type: 'azuriteEarned', count: 620, label: 'Earn 620 azurite' },
    ],
    reward: { azurite: 80, data: 50 },
    text: 'Profit is not the mission. Profit is how the mission keeps breathing.',
  },
  {
    id: 'deep-route', name: 'The Deep Route', patron: 'The unnamed listener',
    stages: [
      { type: 'chartSystem', system: 'midden', count: 2, label: 'Chart 2 Midden phenomena' },
      { type: 'chartSite', site: 'azurite-meridian', count: 1, label: 'Chart the Azurite Meridian' },
    ],
    reward: { azurite: 160, data: 160 },
    text: 'Go far enough that the map starts looking back.',
  },
  {
    id: 'home-before-dark', name: 'Home Before the Long Dark', patron: 'The lamp keepers',
    stages: [
      { type: 'charted', count: 16, label: 'Chart 16 phenomena' },
      { type: 'homecoming', count: 1, label: 'Return to Ilex after 24 charts' },
    ],
    reward: { azurite: 150, data: 150 },
    text: 'A discovery is not finished until someone survives to tell it badly in a warm room.',
  },
];

export const UPGRADES = [
  { id: 'efficient-thrusters', name: 'Efficient Thrusters', cost: 140, tagline: 'burn less azurite fuel for the same push', detail: '-22% thrust fuel use, +18 max fuel' },
  { id: 'wideband-resonator', name: 'Wideband Resonator', cost: 115, tagline: 'the scan answers farther and faster', detail: '+28% scan range, +24% scan speed' },
  { id: 'lattice-hull', name: 'Lattice Hull', cost: 150, tagline: 'woven cellulose and brass over the ribs', detail: '+30 max hull, collisions hurt less' },
  { id: 'cold-larder', name: 'Cold Larder', cost: 90, tagline: 'brine-ice lockers below the cockpit', detail: '+8 max stores, slower store decay' },
  { id: 'survey-winch', name: 'Survey Winch', cost: 130, tagline: 'a capstan cable built for impatient geology', detail: 'surface extraction 35% faster' },
  { id: 'storm-vanes', name: 'Storm Vanes', cost: 170, tagline: 'black fins that spill charged weather', detail: '-40% storm and debris damage' },
  { id: 'deepcharts', name: 'Deepcharts', cost: 120, tagline: 'old routes annotated in three kinds of ink', detail: '+20% data from every charted site' },
  { id: 'reserve-tanks', name: 'Reserve Tanks', cost: 105, tagline: 'two blue bladders slung beneath the keel', detail: '+30 max fuel' },
];

export const COMMENDATIONS = [
  { id: 'first-light', name: 'first light', text: 'chart a first phenomenon' },
  { id: 'surface-dancer', name: 'surface dancer', text: 'extract a rover sample' },
  { id: 'deep-jumper', name: 'deep jumper', text: 'enter Choir’s End' },
  { id: 'stormreader', name: 'stormreader', text: 'chart two storm phenomena' },
  { id: 'contract-hand', name: 'contract hand', text: 'seal three contracts' },
  { id: 'shipwright', name: 'shipwright', text: 'install four refits' },
  { id: 'meridian-witness', name: 'meridian witness', text: 'chart the Azurite Meridian' },
  { id: 'homecoming', name: 'homecoming', text: 'bring the atlas home' },
];

export function systemById(id) {
  return SYSTEMS.find((system) => system.id === id);
}

export function siteById(id) {
  for (const system of SYSTEMS) {
    const found = system.sites.find((site) => site.id === id);
    if (found) return { system, site: found };
  }
  return null;
}

export function allSites() {
  return SYSTEMS.flatMap((system) => system.sites.map((site) => ({ system, site })));
}

export function routeBetween(a, b) {
  return ROUTES.find((route) => (route[0] === a && route[1] === b) || (route[0] === b && route[1] === a));
}
