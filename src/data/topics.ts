export interface EnvironmentalTopic {
  id: string;
  title: string;
  shortDesc: string;
  overview: string;
  keyTakeaways: string[];
  sdgIds: number[];
  prompts: string[];
  imageUrl?: string;
  imageAlt?: string;
}

export const HERO_IMAGE = {
  src: "/src/assets/images/hero_sustainability_canopy_1798435161467.jpg",
  alt: "Sunlit modern botanical conservatory with glass skylights, indoor ferns, and warm timber benches",
};

export const ENVIRONMENTAL_TOPICS: EnvironmentalTopic[] = [
  {
    id: "climate-change",
    title: "Climate Change",
    shortDesc: "Greenhouse gases, global warming drivers, and practical mitigation strategies.",
    overview:
      "Long-term shifts in global temperatures and weather patterns are driven primarily by human greenhouse gas emissions from fossil fuel combustion, land-use change, and industrial processes.",
    keyTakeaways: [
      "Lowering energy demand and electrifying transport reduce emissions quickly.",
      "Plant-forward diets and cutting food waste shrink methane and land footprints.",
      "Adaptation measures such as shade trees and heat planning protect local communities.",
    ],
    sdgIds: [13, 7, 11],
    prompts: [
      "What everyday choices make the biggest difference in reducing my carbon footprint?",
      "How does methane differ from carbon dioxide in climate warming?",
      "What practical climate adaptation steps can campuses take for hotter summers?",
    ],
  },
  {
    id: "renewable-energy",
    title: "Renewable Energy",
    shortDesc: "Solar, wind, storage, and efficiency measures for cleaner power systems.",
    overview:
      "Renewable electricity sources such as solar photovoltaic and wind power replenish naturally and generate electricity with far lower lifecycle emissions than coal or natural gas.",
    keyTakeaways: [
      "Energy efficiency and insulation are often the lowest-cost first step.",
      "Rooftop solar, community solar subscriptions, and heat pumps cut fossil demand.",
      "Grid storage and flexible appliance scheduling balance variable wind and sun.",
    ],
    sdgIds: [7, 9, 13],
    prompts: [
      "How can apartments or renters support renewable energy without owning a roof?",
      "What is the difference between energy efficiency and energy conservation?",
      "How do battery storage systems help solar and wind grids stay reliable?",
    ],
    imageUrl: "/src/assets/images/topic_climate_energy_1798435161784.jpg",
    imageAlt: "Wind turbines and solar panels nestled across rolling green hills at dawn",
  },
  {
    id: "water-conservation",
    title: "Water Conservation",
    shortDesc: "Efficient water use, leak prevention, greywater reuse, and clean watersheds.",
    overview:
      "Freshwater accounts for only a small fraction of Earth's water, and growing demand paired with drought pressure makes conservation, leak control, and watershed protection essential.",
    keyTakeaways: [
      "Fixing dripping taps and running toilets prevents substantial silent water loss.",
      "Low-flow aerators and full-load appliance cycles cut daily household use.",
      "Native landscaping and rainwater harvesting reduce irrigation stress.",
    ],
    sdgIds: [6, 12, 14],
    prompts: [
      "How can I save water in my home kitchen, bathroom, and laundry routine?",
      "What is rainwater harvesting and how can small buildings implement it?",
      "How does urban runoff affect nearby rivers and coastal water quality?",
    ],
    imageUrl: "/src/assets/images/topic_water_forest_1798435162845.jpg",
    imageAlt: "Aerial view of a clear river winding through a lush temperate evergreen forest",
  },
  {
    id: "sustainable-agriculture",
    title: "Sustainable Agriculture",
    shortDesc: "Regenerative soils, crop diversity, reduced runoff, and lower food waste.",
    overview:
      "Sustainable farming balances nutritious food production with healthy soils, efficient irrigation, reduced synthetic chemical runoff, and stronger resilience to extreme weather.",
    keyTakeaways: [
      "Cover cropping and reduced tillage help retain soil moisture and organic matter.",
      "Drip irrigation delivers water directly to roots while limiting evaporation.",
      "Buying seasonal foods and avoiding leftovers lowers supply-chain emissions.",
    ],
    sdgIds: [2, 12, 15],
    prompts: [
      "How does regenerative agriculture rebuild soil health and retain water?",
      "Why does reducing household food waste matter so much for the climate?",
      "What are the environmental benefits of eating seasonal, local produce?",
    ],
    imageUrl: "/src/assets/images/topic_circular_agri_1798435163214.jpg",
    imageAlt: "Terraced regenerative vegetable beds bordered by wildflowers and stone irrigation channels",
  },
  {
    id: "air-pollution",
    title: "Air Pollution",
    shortDesc: "Fine particulate matter, urban smog, clean transport, and indoor air quality.",
    overview:
      "Air pollution comes from vehicle exhaust, industrial combustion, wildfires, agricultural dust, and indoor cooking or cleaning fumes, directly affecting respiratory and cardiovascular health.",
    keyTakeaways: [
      "Walking, cycling, public transit, and electric mobility cut urban tailpipe emissions.",
      "Good ventilation and clean filtration reduce indoor particulate buildup.",
      "Avoid open burning of leaves or household waste, which emits toxic smoke.",
    ],
    sdgIds: [3, 11, 13],
    prompts: [
      "How can I reduce exposure and improve indoor air quality at home?",
      "What are the main causes of PM2.5 pollution in growing cities?",
      "How do urban trees and green corridors help filter polluted air?",
    ],
  },
  {
    id: "waste-management",
    title: "Waste Management",
    shortDesc: "Circular economy habits, composting, e-waste recycling, and plastic reduction.",
    overview:
      "Managing waste follows the waste hierarchy: prevent and reduce first, reuse and repair next, then recycle or compost properly so fewer materials end up in landfills or oceans.",
    keyTakeaways: [
      "Clean, dry sorting keeps paper, glass, and metals recyclable rather than contaminated.",
      "Composting food scraps keeps organic waste from producing landfill methane.",
      "Repairing electronics and using certified e-waste drop-offs recover valuable metals.",
    ],
    sdgIds: [12, 11, 14],
    prompts: [
      "How do I start a simple apartment-friendly composting setup?",
      "What common recycling mistakes cause whole bins to be contaminated?",
      "How should old phones, chargers, and batteries be disposed of responsibly?",
    ],
  },
  {
    id: "deforestation",
    title: "Deforestation",
    shortDesc: "Forest loss drivers, responsible sourcing, and native reforestation.",
    overview:
      "Forests regulate regional rainfall, store carbon in biomass and soils, prevent erosion, and shelter the majority of terrestrial species—making protection of intact forests vital.",
    keyTakeaways: [
      "Protecting mature natural forests avoids carbon loss that takes decades to regrow.",
      "Choosing certified paper and wood products discourages illegal clearing.",
      "Reforestation works best with diverse native species suited to local climate.",
    ],
    sdgIds: [15, 13, 12],
    prompts: [
      "Why is protecting existing forests often more effective than planting new trees alone?",
      "How do everyday consumer products contribute to tropical deforestation?",
      "What makes a community tree-planting project succeed long term?",
    ],
  },
  {
    id: "biodiversity",
    title: "Biodiversity",
    shortDesc: "Pollinators, native habitats, invasive species, and ecosystem resilience.",
    overview:
      "Biodiversity spans genetic, species, and ecosystem variety, underpinning clean water filtration, pollination, natural pest control, and the ability of landscapes to recover from shocks.",
    keyTakeaways: [
      "Native flowering plants provide food and shelter for local bees and butterflies.",
      "Limiting unnecessary lawn pesticides protects beneficial insects and soil life.",
      "Connected habitat corridors allow wildlife to adapt as climates shift.",
    ],
    sdgIds: [15, 14, 6],
    prompts: [
      "How can a small balcony, yard, or campus garden support local pollinators?",
      "Why does biodiversity loss weaken ecosystems against extreme weather?",
      "How do invasive species affect native forests and freshwater rivers?",
    ],
  },
];

export const FEATURED_STARTER_PROMPTS = [
  {
    topic: "Water Conservation",
    prompt: "How can I save water at home and in my college hostel?",
  },
  {
    topic: "Waste Management",
    prompt: "How do I start composting and avoid common recycling mistakes?",
  },
  {
    topic: "Renewable Energy",
    prompt: "What are practical ways for renters and students to lower energy emissions?",
  },
  {
    topic: "Air Pollution",
    prompt: "How can we improve indoor air quality and reduce urban smog exposure?",
  },
];
