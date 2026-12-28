import { ChatResponse } from "../types/eco";

interface DemoEntry {
  topic: string;
  keywords: string[];
  response: Omit<ChatResponse, "mode">;
}

const DEMO_ENTRIES: DemoEntry[] = [
  {
    topic: "Water Conservation",
    keywords: [
      "water",
      "shower",
      "tap",
      "leak",
      "rainwater",
      "greywater",
      "irrigation",
      "drought",
      "laundry",
      "flush",
    ],
    response: {
      topic: "Water Conservation",
      is_unknown: false,
      answer:
        "Freshwater makes up only a small share of Earth's total water, so reducing waste in daily routines directly eases stress on rivers, aquifers, and municipal treatment plants.\n\n**Highest-impact everyday strategies**\n- **Stop silent leaks promptly:** A dripping faucet or continuously running toilet flapper can waste substantial water over a single month without obvious notice.\n- **Upgrade flow hardware:** Low-flow faucet aerators and efficient showerheads maintain comfortable pressure while using noticeably less water per minute.\n- **Run full appliance loads:** Dishwashers and washing machines are much more efficient per item when run full on eco or cold cycles.\n- **Reuse clean greywater thoughtfully:** Rinse water from fruits, vegetables, or cooled pasta water can nourish non-edible indoor plants or garden shrubs.",
      recommendations: [
        "Check household taps, pipe joints, and toilet tanks once a month for silent leaks.",
        "Turn off the tap while brushing teeth, lathering hands, or scrubbing dishes.",
        "Install simple faucet aerators or keep a bowl under running kitchen faucets to collect plant water.",
        "Water outdoor gardens early in the morning or after sunset to minimize evaporation.",
      ],
      sdgs: [
        {
          id: 6,
          title: "Clean Water and Sanitation",
          reason: "Reducing avoidable demand preserves safe freshwater supplies and lowers treatment burden.",
        },
        {
          id: 12,
          title: "Responsible Consumption and Production",
          reason: "Mindful household and campus water habits build resource-efficient daily lifestyles.",
        },
      ],
      sources: [
        {
          title: "UN SDG 6 — Clean Water and Sanitation",
          url: "https://sdgs.un.org/goals/goal6",
        },
      ],
      uncertainty_note:
        "Exact water savings vary widely depending on local fixture flow rates, household size, and regional climate.",
    },
  },
  {
    topic: "Climate Change",
    keywords: [
      "climate",
      "carbon",
      "co2",
      "emission",
      "methane",
      "warming",
      "greenhouse",
      "footprint",
      "heat",
      "net zero",
    ],
    response: {
      topic: "Climate Change",
      is_unknown: false,
      answer:
        "Climate change refers to long-term shifts in global temperatures and weather patterns caused mainly by greenhouse gases released from burning fossil fuels, industrial processes, and land-use change.\n\n**Where personal and community choices matter most**\n- **Home and campus electricity:** Improving insulation, cooling wisely, and switching to clean electricity lowers the emissions behind everyday power.\n- **Transportation choices:** Walking, cycling, buses, rail, and shared rides avoid tailpipe emissions from solo fuel-burning trips.\n- **Food and leftovers:** Plant-forward meals and preventing food waste reduce methane from livestock and decomposing landfill scraps.\n- **Longevity of goods:** Keeping phones, appliances, and clothes in use longer avoids the carbon embedded in manufacturing replacements.",
      recommendations: [
        "Swap short solo vehicle trips for walking, cycling, or public transit whenever safe and practical.",
        "Plan meals ahead and freeze leftovers so edible food stays out of landfills.",
        "Adjust thermostat or cooling settings by a small degree and use fans plus natural cross-ventilation.",
        "Advocate for energy audits and LED upgrades in your college dorm, office, or housing block.",
      ],
      sdgs: [
        {
          id: 13,
          title: "Climate Action",
          reason: "Direct cuts in energy, transport, and food emissions support urgent climate mitigation.",
        },
        {
          id: 11,
          title: "Sustainable Cities and Communities",
          reason: "Low-carbon mobility and shaded neighborhoods make urban areas cooler and more resilient.",
        },
      ],
      sources: [
        {
          title: "UN Climate Action Portal",
          url: "https://www.un.org/en/climatechange",
        },
        {
          title: "IPCC Assessment Reports",
          url: "https://www.ipcc.ch/",
        },
      ],
      uncertainty_note:
        "Individual carbon footprint impact depends heavily on your local electricity grid mix and available transit infrastructure.",
    },
  },
  {
    topic: "Renewable Energy",
    keywords: [
      "solar",
      "wind",
      "renewable",
      "energy",
      "electricity",
      "battery",
      "grid",
      "power",
      "led",
      "heat pump",
      "efficiency",
    ],
    response: {
      topic: "Renewable Energy",
      is_unknown: false,
      answer:
        "Transitioning to clean energy involves two linked steps: cutting wasted electricity through **energy efficiency** and replacing fossil fuel generation with **renewables** such as solar, wind, and hydro.\n\n**Practical options for homes, renters, and students**\n- **Efficiency comes first:** LED bulbs, draft sealing, and unplugging idle electronics reduce overall demand immediately at low cost.\n- **Clean power without a rooftop:** Many utilities offer green-power tariffs or community solar subscriptions so renters can support renewable generation.\n- **Smart timing:** Running laundry or charging devices during daylight hours or off-peak windows helps grids balance solar and wind output.\n- **Battery storage and grids:** Storage smooths out fluctuations when clouds pass or winds calm, improving reliability over time.",
      recommendations: [
        "Replace remaining incandescent or halogen bulbs with high-efficiency LED lighting.",
        "Use power strips with switches to turn off phantom loads from chargers and idle monitors.",
        "Check whether your local electricity provider offers a verified renewable or community solar option.",
        "Keep refrigerator coils clean and air-conditioner filters dusted to maintain peak appliance efficiency.",
      ],
      sdgs: [
        {
          id: 7,
          title: "Affordable and Clean Energy",
          reason: "Expanding renewable access and cutting waste are the twin pillars of clean energy transitions.",
        },
        {
          id: 9,
          title: "Industry, Innovation and Infrastructure",
          reason: "Smarter grids and battery storage modernize infrastructure for low-carbon reliability.",
        },
      ],
      sources: [
        {
          title: "UN SDG 7 — Affordable and Clean Energy",
          url: "https://sdgs.un.org/goals/goal7",
        },
      ],
      uncertainty_note:
        "Availability and payback timelines for solar panels or utility green tariffs vary considerably by country and policy.",
    },
  },
  {
    topic: "Waste Management",
    keywords: [
      "waste",
      "recycle",
      "recycling",
      "compost",
      "plastic",
      "trash",
      "landfill",
      "e-waste",
      "ewaste",
      "battery",
      "repair",
      "circular",
    ],
    response: {
      topic: "Waste Management",
      is_unknown: false,
      answer:
        "Effective waste management follows the **waste hierarchy**: avoid creating waste first, reuse and repair what you already own, and then recycle or compost materials correctly.\n\n**Composting & clean recycling essentials**\n- **Composting basics:** Mix nitrogen-rich 'greens' (vegetable peels, coffee grounds) with carbon-rich 'browns' (dry leaves, shredded cardboard) and keep the pile slightly damp and aerated.\n- **Avoid wish-cycling:** Putting greasy pizza boxes, soft plastic film, or food-soiled containers into recycling bins can contaminate an entire batch.\n- **E-waste safety:** Old phones, cables, and lithium batteries contain recoverable metals and hazardous materials—never place them in regular household trash.\n- **Circular habits:** Borrowing rarely used tools and repairing torn garments avoids waste before disposal is ever needed.",
      recommendations: [
        "Set up a sealed countertop scrap bin to collect fruit peels and coffee grounds for composting.",
        "Rinse and flatten recyclable jars, cans, and bottles before placing them in the recycling stream.",
        "Gather dead batteries, cables, and broken electronics for a certified local e-waste collection event.",
        "Carry a reusable bottle, cloth bag, and compact container when ordering takeaway food.",
      ],
      sdgs: [
        {
          id: 12,
          title: "Responsible Consumption and Production",
          reason: "Preventing waste and closing material loops directly cut resource extraction and landfill output.",
        },
        {
          id: 14,
          title: "Life Below Water",
          reason: "Keeping plastics out of drains and dumps prevents persistent pollution from reaching oceans.",
        },
      ],
      sources: [
        {
          title: "UNEP — Zero Waste & Circular Economy",
          url: "https://www.unep.org/",
        },
      ],
      uncertainty_note:
        "Specific accepted plastics and glass sorting rules depend on your municipality's local recycling facility.",
    },
  },
  {
    topic: "Air Pollution",
    keywords: [
      "air",
      "pollution",
      "smog",
      "pm2.5",
      "aqi",
      "smoke",
      "indoor",
      "ventilation",
      "exhaust",
      "dust",
      "filter",
    ],
    response: {
      topic: "Air Pollution",
      is_unknown: false,
      answer:
        "Air pollution combines tiny solid particles (such as **PM2.5**) and gases from vehicle exhaust, industry, wildfires, dust, and indoor fumes. Because fine particles penetrate deep into lungs, reducing both exposure and emissions protects public health.\n\n**Managing outdoor and indoor air quality**\n- **Outdoor sources:** Burning fossil fuels, diesel traffic, construction dust, and open burning of waste or crop stubble are major urban contributors.\n- **Indoor ventilation:** Cooking smoke, incense, strong chemical sprays, and damp mold can degrade indoor air faster than people expect.\n- **Smart airflow timing:** Open windows when outdoor air quality is clean; close them and run filtration during wildfire smoke or heavy traffic peaks.\n- **Green urban buffers:** Vegetated street corridors and shade trees help cool streets and modestly trap coarse dust particles.",
      recommendations: [
        "Run exhaust fans or crack a window while cooking and switch to gentler, low-fragrance cleaners.",
        "Check your local air quality index before scheduling vigorous outdoor exercise.",
        "Never burn dry leaves, plastics, or household trash in open areas.",
        "Choose walking, cycling, or public transit on lower-emission corridors to cut local tailpipe exhaust.",
      ],
      sdgs: [
        {
          id: 3,
          title: "Good Health and Well-Being",
          reason: "Cleaner indoor and ambient air significantly lowers respiratory and cardiovascular risks.",
        },
        {
          id: 11,
          title: "Sustainable Cities and Communities",
          reason: "Public transit, dust control, and green corridors make cities healthier to breathe in.",
        },
      ],
      sources: [
        {
          title: "WHO — Air Quality and Health",
          url: "https://www.who.int/health-topics/air-pollution",
        },
      ],
      uncertainty_note:
        "Indoor houseplants have very limited capacity to remove pollutants compared with proper ventilation and HEPA filtration.",
    },
  },
  {
    topic: "Deforestation",
    keywords: [
      "deforestation",
      "forest",
      "tree",
      "planting",
      "reforestation",
      "logging",
      "wood",
      "paper",
      "timber",
      "palm oil",
      "amazon",
    ],
    response: {
      topic: "Deforestation",
      is_unknown: false,
      answer:
        "Forests act as carbon sinks, protect soil from erosion, regulate regional rainfall, and shelter most land-based wildlife. Because mature forests store centuries of ecological complexity, **preventing deforestation** is far more effective than clearing land and replanting later.\n\n**Why protection and smart reforestation both matter**\n- **Drivers of forest loss:** Agricultural expansion, unsustainable logging, mining, and unmanaged wildfires are leading pressures worldwide.\n- **Avoiding monocultures:** Planting a single fast-growing tree species provides weaker habitat and disease resilience than diverse native forests.\n- **Responsible sourcing:** Certified wood, recycled paper, and transparent supply chains reduce pressure on intact forest frontiers.\n- **Long-term stewardship:** Saplings need years of watering, protection from grazing, and community monitoring to become thriving forests.",
      recommendations: [
        "Choose recycled paper products or wood items carrying recognized sustainable forestry certification.",
        "Shift routine notes, handouts, and receipts to digital formats and print double-sided only when needed.",
        "Support community conservation programs that prioritize native species and multi-year sapling care.",
        "Reduce wasted food and packaging so less farmland needs to expand into natural forest edges.",
      ],
      sdgs: [
        {
          id: 15,
          title: "Life on Land",
          reason: "Halting deforestation preserves terrestrial habitats, soils, and vital ecosystem services.",
        },
        {
          id: 13,
          title: "Climate Action",
          reason: "Intact forests retain large stores of carbon that would otherwise enter the atmosphere.",
        },
      ],
      sources: [
        {
          title: "UN SDG 15 — Life on Land",
          url: "https://sdgs.un.org/goals/goal15",
        },
      ],
      uncertainty_note:
        "Carbon sequestration rates from tree planting vary sharply based on soil type, rainfall, survival rates, and native species selection.",
    },
  },
  {
    topic: "Biodiversity",
    keywords: [
      "biodiversity",
      "species",
      "wildlife",
      "pollinator",
      "bee",
      "butterfly",
      "ecosystem",
      "habitat",
      "invasive",
      "coral",
      "ocean",
      "marine",
    ],
    response: {
      topic: "Biodiversity",
      is_unknown: false,
      answer:
        "Biodiversity is the variety of life across genes, species, and whole ecosystems. Healthy, diverse ecosystems purify water, pollinate food crops, control pests naturally, and recover more steadily from droughts or floods.\n\n**Everyday stewardship for local ecosystems**\n- **Native plants over sterile lawns:** Local wildflowers, grasses, and shrubs offer nectar and shelter that regional pollinators evolved alongside.\n- **Chemical restraint:** Unnecessary synthetic pesticides and herbicides harm beneficial bees, birds, and soil microbes alongside target pests.\n- **Habitat corridors:** Even small balcony boxes, campus rain gardens, and hedgerows act as stepping stones for insects and urban birds.\n- **Prevent invasive spread:** Never release aquarium plants, pets, or non-native seeds into wild parks or waterways.",
      recommendations: [
        "Plant a small cluster of native, pesticide-free flowering herbs or wildflowers on a balcony or garden patch.",
        "Set out a shallow dish of clean water with pebbles so local bees and birds can drink safely.",
        "Stay on marked trails in natural areas to avoid trampling delicate soil crusts and ground nests.",
        "Participate in a local citizen-science biodiversity count or riverfront cleanup event.",
      ],
      sdgs: [
        {
          id: 15,
          title: "Life on Land",
          reason: "Restoring native plant corridors helps reverse terrestrial habitat fragmentation and pollinator decline.",
        },
        {
          id: 14,
          title: "Life Below Water",
          reason: "Reducing fertilizer runoff and plastic litter safeguards freshwater and marine biodiversity.",
        },
      ],
      sources: [
        {
          title: "UNEP — Biodiversity & Nature",
          url: "https://www.unep.org/topics/biodiversity",
        },
      ],
      uncertainty_note:
        "The best native plant choices depend strictly on your local ecoregion; check a university extension or local botanical guide.",
    },
  },
  {
    topic: "Sustainable Agriculture",
    keywords: [
      "agriculture",
      "farming",
      "farm",
      "soil",
      "regenerative",
      "organic",
      "fertilizer",
      "pesticide",
      "food",
      "crop",
      "diet",
      "seasonal",
    ],
    response: {
      topic: "Sustainable Agriculture",
      is_unknown: false,
      answer:
        "Sustainable agriculture produces nutritious food while caring for living soils, protecting nearby waterways from nutrient runoff, and strengthening farm resilience against unpredictable weather.\n\n**Core practices in regenerative food systems**\n- **Living soil management:** Cover crops, compost additions, and reduced tillage keep carbon and moisture in soil and cut erosion.\n- **Water-smart irrigation:** Drip irrigation and soil moisture sensing deliver water directly to roots rather than losing it to evaporation.\n- **Balanced nutrients:** Rotating nitrogen-fixing legumes with grain crops decreases reliance on synthetic fertilizers that wash into streams.\n- **Consumer connections:** Eating seasonal, local produce and minimizing leftovers keeps farm energy and land use productive.",
      recommendations: [
        "Favor seasonal fruits, vegetables, and whole grains to lower storage and transport footprints.",
        "Include more beans, lentils, and plant-based proteins in weekly meals to diversify food demand.",
        "Store produce properly (for example, leafy greens in breathable cloths) to extend freshness and cut spoilage.",
        "Support farmers' markets or community agriculture initiatives practicing crop rotation and low-runoff farming.",
      ],
      sdgs: [
        {
          id: 2,
          title: "Zero Hunger",
          reason: "Resilient soils and diverse crops sustain reliable harvests for communities long term.",
        },
        {
          id: 12,
          title: "Responsible Consumption and Production",
          reason: "Choosing seasonal foods and wasting less dramatically lowers agricultural pressure.",
        },
      ],
      sources: [
        {
          title: "FAO — Sustainable Food and Agriculture",
          url: "https://www.fao.org/sustainability/en/",
        },
      ],
      uncertainty_note:
        "Environmental benefits of 'local' versus 'distant' food depend on how crops were grown, heated, and transported.",
    },
  },
];

const GENERAL_SUSTAINABILITY_KEYWORDS = [
  "sustainab",
  "environment",
  "eco",
  "green",
  "planet",
  "earth",
  "sdg",
  "campus",
  "hostel",
  "college",
  "nature",
  "conserv",
  "clean",
  "footprint",
  "pollution",
  "zero waste",
  "transit",
  "bike",
  "bicycle",
  "bus",
  "rail",
];

const TOPIC_FOLLOW_UPS: Record<string, string[]> = {
  "Water Conservation": [
    "How can a college hostel implement simple rainwater harvesting?",
    "Which daily household activity usually wastes the most water?",
  ],
  "Climate Change": [
    "What is the difference between climate mitigation and adaptation?",
    "How does reducing food waste lower methane emissions?",
  ],
  "Renewable Energy": [
    "How do battery storage systems balance solar and wind power?",
    "What is the difference between energy efficiency and conservation?",
  ],
  "Waste Management": [
    "Which plastics are hardest to recycle and should be avoided first?",
    "How do I prevent odors in a small indoor compost bin?",
  ],
  "Air Pollution": [
    "How do PM2.5 particles compare with PM10 for respiratory health?",
    "Which transport swaps lower urban air pollution fastest?",
  ],
  "Deforestation": [
    "How can I tell if paper or wood products are responsibly sourced?",
    "Why are diverse native forests stronger than single-species plantations?",
  ],
  "Biodiversity": [
    "Which simple plants help urban pollinators on a small balcony?",
    "How does fertilizer runoff harm freshwater and ocean ecosystems?",
  ],
  "Sustainable Agriculture": [
    "How does drip irrigation save water compared with flood irrigation?",
    "What simple steps reduce kitchen vegetable spoilage?",
  ],
};

export async function generateDemoResponse(
  message: string,
  options?: { hasImage?: boolean; language?: string; depth?: string }
): Promise<ChatResponse> {
  await new Promise((resolve) => setTimeout(resolve, 600));

  if (options?.hasImage) {
    return {
      topic: "Waste Management",
      is_unknown: false,
      answer:
        "You attached an image while **Demonstration Mode** is active. Real visual identification of plastics, recyclables, electronics, or plants requires the live Gemini backend.\n\n**How to inspect photos effectively**\n- **Look for resin or recycling symbols:** Check the bottom of containers for numbered recycling marks and rinse away food residue.\n- **Separate mixed materials:** Detach caps, foil liners, or batteries before sorting.\n- **Switch to Live Backend API** in the API & Backend panel to analyze this photo automatically.",
      recommendations: [
        "Switch to Live Backend API with GEMINI_API_KEY configured to analyze uploaded photos.",
        "Rinse and dry plastic or glass containers before placing them in clean recycling bins.",
        "Drop off electronics, chargers, and batteries at a certified e-waste center instead of household trash.",
      ],
      sdgs: [
        {
          id: 12,
          title: "Responsible Consumption and Production",
          reason: "Accurate sorting improves recycling quality and reduces landfill waste.",
        },
      ],
      sources: [],
      follow_ups: [
        "What common recycling mistakes contaminate an entire bin?",
        "How should old phones and batteries be disposed of safely?",
      ],
      uncertainty_note:
        "Demonstration mode cannot inspect image pixels directly. Connect the live Gemini backend for photo analysis.",
      mode: "demo",
    };
  }

  const lower = message.toLowerCase();

  // Score keyword matches across the 8 core domains
  let bestMatch: DemoEntry | null = null;
  let bestScore = 0;

  for (const entry of DEMO_ENTRIES) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (lower.includes(kw)) {
        score += 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = entry;
    }
  }

  const langNote =
    options?.language && options.language !== "en"
      ? " (Demonstration mode replies are in English; connect the live backend for Telugu or Hindi responses.)"
      : "";

  if (bestMatch && bestScore > 0) {
    return {
      ...bestMatch.response,
      uncertainty_note: `${bestMatch.response.uncertainty_note ?? ""}${langNote}`.trim(),
      follow_ups: TOPIC_FOLLOW_UPS[bestMatch.topic] ?? [
        "How does this connect to the UN SDGs?",
        "What can students do on campus about this topic?",
      ],
      mode: "demo",
    };
  }

  // Broad general sustainability question fallback
  const isGeneralEco = GENERAL_SUSTAINABILITY_KEYWORDS.some((kw) =>
    lower.includes(kw)
  );

  if (isGeneralEco) {
    return {
      topic: "General Sustainability",
      is_unknown: false,
      answer:
        "Building sustainable habits works best when you focus on high-impact changes you can keep up consistently—across energy, water, transport, food, and waste.\n\n**A practical starting framework**\n- **Audit daily routines:** Notice where electricity, water, or single-use packaging slip away unnoticed.\n- **Prioritize reduction over perfection:** Cutting demand first (less driving, less wasted food, fewer disposable items) delivers bigger benefits than perfect recycling alone.\n- **Connect individual habits to collective action:** Campus clubs, shared gardens, and local utility programs multiply what one person can achieve.",
      recommendations: [
        "Pick one focus area this week—water, waste, transit, or electricity—and track one concrete habit change.",
        "Team up with classmates, roommates, or neighbors on a repair swap, carpool, or energy-saving challenge.",
        "Use the Impact Lab estimator in the sidebar to see where your biggest savings come from.",
      ],
      sdgs: [
        {
          id: 12,
          title: "Responsible Consumption and Production",
          reason: "Practical daily habits reduce material, food, and energy waste.",
        },
        {
          id: 13,
          title: "Climate Action",
          reason: "Sustained community shifts lower collective greenhouse gas emissions.",
        },
      ],
      sources: [
        {
          title: "United Nations — 17 Sustainable Development Goals",
          url: "https://sdgs.un.org/goals",
        },
      ],
      follow_ups: [
        "How can I save water in my home kitchen and laundry?",
        "What are easy first steps for reducing electricity waste?",
      ],
      uncertainty_note:
        `Demonstration mode uses curated educational guidance. Connect the live Gemini backend for tailored answers to nuanced questions.${langNote}`,
      mode: "demo",
    };
  }

  // Out-of-domain / unknown query handling
  return {
    topic: "Out of Scope",
    is_unknown: true,
    answer:
      "I don't have reliable environmental sustainability information to answer that question, as EcoAssist AI focuses specifically on climate, clean energy, water, air quality, waste reduction, forests, biodiversity, and sustainable food systems.\n\n**Questions you can explore here instead**\n- How can I conserve water and reduce electricity waste at home or on campus?\n- What is the best way to start composting and avoid recycling contamination?\n- How do renewable energy, forests, and biodiversity connect to the UN SDGs?",
    recommendations: [],
    sdgs: [],
    sources: [],
    follow_ups: [
      "How can I save water daily?",
      "How do I start composting?",
    ],
    uncertainty_note:
      `Out-of-domain queries are declined deliberately rather than generating speculative or unrelated answers.${langNote}`,
    mode: "demo",
  };
}
