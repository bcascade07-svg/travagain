/* ============================================================
   TravAgain — seed data
   This is the "been there before" knowledge that makes the app
   feel real on day one. Annecy is fully fleshed out from the
   founder's own notes; the others are lighter starters.
   ============================================================ */

const VIBES = [
  { id: "adventure",   label: "Adventure",   emoji: "🧗" },
  { id: "relaxation",  label: "Relaxation",  emoji: "🌅" },
  { id: "culture",     label: "Culture",     emoji: "🏛️" },
  { id: "food",        label: "Food & wine", emoji: "🍷" },
  { id: "nature",      label: "Nature",      emoji: "🏔️" },
  { id: "romance",     label: "Romance",     emoji: "💞" },
  { id: "family",      label: "With kids",   emoji: "👨‍👩‍👧" },
  { id: "nightlife",   label: "Nightlife",   emoji: "🎉" },
];

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const DESTINATIONS = [
  /* ---------------------------------------------------------- */
  {
    id: "annecy",
    name: "Lake Annecy",
    country: "France",
    region: "French Alps",
    gradient: "linear-gradient(135deg,#2a9d8f,#264653)",
    emoji: "🏞️",
    tagline: "An alpine lake town most people fly right past — turquoise water, paragliders, and the best market food in the Alps.",
    vibes: ["nature","food","romance","relaxation","adventure"],
    bestMonths: ["May","Jun","Jul","Aug","Sep"],
    budget: "$$$",
    travelType: ["fly"],
    offBeaten: true,
    flightFrom: "Geneva (45 min drive) or Lyon",
    summary:
      "Often called the 'Venice of the Alps,' Annecy sits on the clearest lake in Europe. Old Town is a maze of canals and pastel buildings; the surrounding mountains are full of hikes with paragliders launching overhead. It rewards people who slow down — picnics, markets, and long mornings.",
    stays: [
      { name: "Auberge du Père Bise – Jean Sulpice", area: "Talloires", note: "Lakeside, special-occasion. Founder stayed here. Walk up the hill (tucked to the left) for the best croissants, then around the corner for great coffee — bring breakfast back to a balcony over the lake." },
      { name: "Imperial Palace", area: "Annecy waterfront", note: "Grand hotel right on the lake near the casino, walkable to Old Town." },
      { name: "Old Town apartment rental", area: "Vieille Ville", note: "Best for first-timers who want to walk to the market and canals." },
    ],
    fiveStar: [
      "Jean Sulpice at Auberge du Père Bise (2 Michelin stars, on the lake in Talloires)",
      "Le Clos des Sens (Annecy-le-Vieux)",
      "A picnic on the northeast docks at sunset (free, and somehow still five-star)",
    ],
    activities: [
      {
        id: "annecy-market",
        name: "Old Town Food Market",
        type: "food",
        area: "Vieille Ville, Annecy",
        duration: "2-3 hrs",
        bestTime: "Arrive by 10:30am",
        mapsQuery: "Marché Vieille Ville Annecy",
        parking: "Parking Hôtel de Ville or Parking Bonlieu, then walk in — Old Town is pedestrian.",
        note: "Tuesday, Friday & Sunday mornings. Walk around tasting and buying everything. Do NOT skip the big rotisserie chicken vendor. It ends promptly at 1pm, so get there a couple of hours early.",
        wants: ["photos","parking"],
      },
      {
        id: "annecy-picnic",
        name: "Sunset picnic on the NE docks",
        type: "relaxation",
        area: "Northeast corner of the lake",
        duration: "Evening",
        bestTime: "Late afternoon into sunset",
        mapsQuery: "Annecy lake northeast docks Albigny",
        parking: "Park near Plage d'Albigny and walk along the water.",
        note: "Informal, inexpensive, and beautiful. Buy wine, cheese, and meats, bring music, and sit on the docks. Locals do the same — make your own party. Great for sunset. Limited shade midday, but you can cool off in the lake.",
        wants: ["photos","parking"],
      },
      {
        id: "annecy-roux",
        name: "Rocher du Roux hike + fondue lunch",
        type: "adventure",
        area: "Above the lake",
        duration: "Half day (~5k hike)",
        bestTime: "Get there by 10am before crowds",
        mapsQuery: "Rocher du Roux Annecy hike",
        parking: "Park at the trailhead near the paragliding launch.",
        note: "Download the app 'ViAnnecy' before you go. First walk to the paragliders' launch spot and just watch — it's incredible. Then do the 5k hike. At the end, two restaurants with stunning views of the whole area and the paragliders. Get the fondue.",
        wants: ["photos","startpoint","links"],
      },
      {
        id: "annecy-sandwich",
        name: "Les Caprices d'Émilie sandwiches",
        type: "food",
        area: "Old Annecy",
        duration: "Quick stop",
        bestTime: "Lunch",
        mapsQuery: "Les Caprices d'Emilie Annecy",
        parking: "Use Old Town parking and walk.",
        note: "Take-away, and worth it. They have cheese melters — they scrape the melted cheese onto your sandwich, then toast the whole thing. Great experience.",
        wants: ["photos"],
      },
      {
        id: "annecy-bakery",
        name: "Talloires morning: bakery + coffee",
        type: "relaxation",
        area: "Talloires",
        duration: "Morning",
        bestTime: "Early",
        mapsQuery: "boulangerie Talloires",
        parking: "Walkable from Auberge du Père Bise.",
        note: "Incredible bakery just up the hill, tucked away to the left (easy to miss). Get fresh croissants, then around the corner is a café with amazing coffee. Bring it back and surprise someone with balcony breakfast over the lake.",
        wants: ["photos","parking"],
      },
      {
        id: "annecy-run",
        name: "Lakefront running route",
        type: "adventure",
        area: "Annecy waterfront",
        duration: "30-60 min",
        bestTime: "Early morning",
        mapsQuery: "Annecy lake cycle path Voie Verte",
        parking: "N/A — start from town.",
        note: "The Voie Verte paved path hugs the lake for miles — flat, scenic, and car-free. Head out and back as far as you like.",
        wants: ["photos"],
      },
    ],
    tips: [
      "The market closes at 1pm sharp — treat it like a morning plan, not a lazy afternoon one.",
      "Most of the magic here is free: picnics, swimming, the paragliders, the canals.",
      "Talloires (across the lake) is quieter and more romantic than Annecy town itself.",
    ],
  },

  /* ---------------------------------------------------------- */
  {
    id: "costa-rica",
    name: "Costa Rica",
    country: "Costa Rica",
    region: "Central America",
    gradient: "linear-gradient(135deg,#43aa8b,#277da1)",
    emoji: "🌋",
    tagline: "Rainforest, waterfalls, and adrenaline — the classic 'pura vida' adventure trip.",
    vibes: ["adventure","nature","family","relaxation"],
    bestMonths: ["Dec","Jan","Feb","Mar","Apr"],
    budget: "$$",
    travelType: ["fly"],
    offBeaten: false,
    flightFrom: "San José (SJO) or Liberia (LIR)",
    summary:
      "Two coasts, volcanoes, cloud forest, and some of the best wildlife watching anywhere. Great for first-time adventurers and families — well set up for tourism but still wild.",
    stays: [
      { name: "La Fortuna eco-lodges", area: "Arenal", note: "Base for waterfalls, hot springs, and the volcano." },
      { name: "Monteverde cabins", area: "Cloud forest", note: "Cooler, misty, famous hanging-bridge canopy walks." },
    ],
    fiveStar: [
      "A guided night walk in the rainforest — you will not believe what comes out after dark",
      "Hot springs after a hard hike day",
    ],
    activities: [
      {
        id: "cr-waterfall",
        name: "Waterfall excursion + cliff jump",
        type: "adventure",
        area: "Near La Fortuna",
        duration: "Half day",
        bestTime: "Morning",
        mapsQuery: "La Fortuna waterfall Costa Rica",
        parking: "Lot at the trailhead.",
        note: "If you're into adventure, book a guided waterfall trip. Some let you scale the front of the falls and jump from ~30 ft up — a waterfall excursion you won't find comparable anywhere.",
        wants: ["photos","links"],
      },
    ],
    tips: ["'Pura vida' is hello, goodbye, and a way of life. Slow down.", "Dry season (Dec–Apr) is the safe bet for sun."],
  },

  /* ---------------------------------------------------------- */
  {
    id: "antigua",
    name: "Antigua",
    country: "Antigua & Barbuda",
    region: "Caribbean",
    gradient: "linear-gradient(135deg,#f9c74f,#f8961e)",
    emoji: "🏝️",
    tagline: "365 beaches and a local culture worth stepping into — especially at the holidays.",
    vibes: ["relaxation","culture","food","nightlife","family"],
    bestMonths: ["Dec","Jan","Feb","Mar","Apr"],
    budget: "$$$",
    travelType: ["fly"],
    offBeaten: false,
    flightFrom: "St. John's (ANU)",
    summary:
      "Famous for a beach for every day of the year. Beyond the resorts, the local scene — especially around the holidays — is where the real fun is.",
    stays: [
      { name: "English Harbour area", area: "South coast", note: "Historic, sailing crowd, great restaurants." },
    ],
    fiveStar: [
      "Jerk chicken from a local spot beats any resort buffet",
    ],
    activities: [
      {
        id: "antigua-xmas",
        name: "Christmas Eve in town with the locals",
        type: "culture",
        area: "St. John's",
        duration: "Evening",
        bestTime: "Christmas Eve",
        mapsQuery: "St John's Antigua",
        parking: "Park in town and walk.",
        note: "If you're here on Christmas Eve and you like local culture, grab drinks and stroll the main street — most of the island is out shopping, hanging out, and partying. Try the jerk chicken.",
        wants: ["photos"],
      },
    ],
    tips: ["The holidays are peak local-culture season here — lean into it, not away from it."],
  },

  /* ---------------------------------------------------------- */
  {
    id: "adirondacks",
    name: "The Adirondacks",
    country: "USA",
    region: "Upstate New York",
    gradient: "linear-gradient(135deg,#577590,#43aa8b)",
    emoji: "🌲",
    tagline: "Six million acres of lakes and peaks — a drivable, no-passport mountain escape.",
    vibes: ["nature","adventure","relaxation","family"],
    bestMonths: ["Jun","Jul","Aug","Sep","Oct"],
    budget: "$$",
    travelType: ["drive"],
    offBeaten: true,
    flightFrom: "Drivable from NYC / Boston / Montreal",
    summary:
      "The biggest protected area in the lower 48. Hiking, paddling, and quiet lake towns. Great for a drive trip when you don't want the hassle of flying.",
    stays: [
      { name: "Lake Placid", area: "High Peaks", note: "Olympic town, walkable, good base for hikes." },
    ],
    fiveStar: ["Sunrise from a fire tower summit"],
    activities: [
      {
        id: "adk-hike",
        name: "High Peaks day hike",
        type: "adventure",
        area: "Near Lake Placid",
        duration: "Full day",
        bestTime: "Start early — lots fill up.",
        mapsQuery: "High Peaks Wilderness trailhead Adirondacks",
        parking: "Trailhead lots fill by 7am on weekends — get there early or you won't park.",
        note: "Know exactly where to park before you go — popular trailheads are tiny and fill at dawn.",
        wants: ["photos","parking","startpoint"],
      },
    ],
    tips: ["Parking is the whole game at popular trailheads — arrive at dawn."],
  },

  /* ---------------------------------------------------------- */
  {
    id: "lisbon",
    name: "Lisbon",
    country: "Portugal",
    region: "Iberia",
    gradient: "linear-gradient(135deg,#f94144,#f3722c)",
    emoji: "🚋",
    tagline: "Hills, tiles, trams, and pastéis de nata — Europe's best value city break.",
    vibes: ["culture","food","nightlife","romance","relaxation"],
    bestMonths: ["Apr","May","Jun","Sep","Oct"],
    budget: "$$",
    travelType: ["fly"],
    offBeaten: false,
    flightFrom: "Lisbon (LIS)",
    summary:
      "Sun-soaked, affordable, and walkable (if hilly). Incredible food, miradouros (viewpoints) at every turn, and day trips to Sintra.",
    stays: [
      { name: "Alfama / Príncipe Real", area: "Central", note: "Atmospheric old neighborhoods, walkable to everything." },
    ],
    fiveStar: ["A pastel de nata fresh and warm at a real pastelaria", "Sunset from a miradouro with a glass of vinho verde"],
    activities: [
      {
        id: "lisbon-natas",
        name: "Pastéis + miradouro crawl",
        type: "food",
        area: "Alfama / Bairro Alto",
        duration: "Afternoon",
        bestTime: "Late afternoon",
        mapsQuery: "miradouro Lisbon",
        parking: "Don't drive — use trams and walk.",
        note: "Hop between viewpoints (miradouros), each with a kiosk café. Warm custard tarts between stops.",
        wants: ["photos"],
      },
    ],
    tips: ["Skip the rental car in the city — it's all trams, walking, and Ubers."],
  },
];

/* Helper: flatten all activities with their destination attached */
function allActivities() {
  const out = [];
  DESTINATIONS.forEach(d => (d.activities || []).forEach(a => out.push({ ...a, destId: d.id, destName: d.name })));
  return out;
}
