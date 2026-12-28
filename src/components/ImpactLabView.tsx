import React, { useMemo, useState } from "react";
import { ArrowUpRight, Bookmark, BookmarkCheck, RotateCcw } from "lucide-react";

interface ImpactLabViewProps {
  onAskPersonalized: (prompt: string) => void;
  isActionSaved: (text: string) => boolean;
  onToggleSaveAction: (text: string, topic: string, sdgIds: number[]) => void;
}

type CommuteMode = "walk_bike" | "public_transit" | "two_wheeler" | "car_petrol" | "ev";
type DietType = "plant_based" | "vegetarian" | "mixed" | "meat_heavy";
type WasteHabit = "compost_recycle" | "recycle_mostly" | "minimal";

const COMMUTE_FACTORS: Record<CommuteMode, { label: string; kgPerKm: number }> = {
  walk_bike: { label: "Walk / Cycle", kgPerKm: 0 },
  public_transit: { label: "Bus / Rail", kgPerKm: 0.065 },
  two_wheeler: { label: "Scooter / Bike (petrol)", kgPerKm: 0.085 },
  ev: { label: "Electric Vehicle", kgPerKm: 0.06 },
  car_petrol: { label: "Petrol Car (solo)", kgPerKm: 0.19 },
};

const DIET_FACTORS: Record<DietType, { label: string; kgPerYear: number; waterLPerDay: number }> = {
  plant_based: { label: "Mostly plant-based", kgPerYear: 950, waterLPerDay: 20 },
  vegetarian: { label: "Vegetarian", kgPerYear: 1250, waterLPerDay: 25 },
  mixed: { label: "Balanced mixed", kgPerYear: 1750, waterLPerDay: 35 },
  meat_heavy: { label: "Frequent red meat", kgPerYear: 2550, waterLPerDay: 45 },
};

const WASTE_FACTORS: Record<WasteHabit, { label: string; kgPerYear: number }> = {
  compost_recycle: { label: "Compost & recycle regularly", kgPerYear: 140 },
  recycle_mostly: { label: "Sort dry recyclables", kgPerYear: 280 },
  minimal: { label: "Mostly mixed trash", kgPerYear: 460 },
};

// Illustrative mid-range grid intensity (kg CO2e per kWh)
const GRID_KG_PER_KWH = 0.55;

export function ImpactLabView({
  onAskPersonalized,
  isActionSaved,
  onToggleSaveAction,
}: ImpactLabViewProps) {
  const [commuteMode, setCommuteMode] = useState<CommuteMode>("public_transit");
  const [dailyKm, setDailyKm] = useState<number>(14);
  const [monthlyKwh, setMonthlyKwh] = useState<number>(180);
  const [renewableShare, setRenewableShare] = useState<number>(15);
  const [diet, setDiet] = useState<DietType>("vegetarian");
  const [waste, setWaste] = useState<WasteHabit>("recycle_mostly");
  const [showerMinutes, setShowerMinutes] = useState<number>(8);
  const [laundryPerWeek, setLaundryPerWeek] = useState<number>(3);

  const handleReset = () => {
    setCommuteMode("public_transit");
    setDailyKm(14);
    setMonthlyKwh(180);
    setRenewableShare(15);
    setDiet("vegetarian");
    setWaste("recycle_mostly");
    setShowerMinutes(8);
    setLaundryPerWeek(3);
  };

  const results = useMemo(() => {
    // Annual commute CO2e (300 active commuting days/year)
    const transportKg = Math.round(dailyKm * 300 * COMMUTE_FACTORS[commuteMode].kgPerKm);

    // Annual electricity CO2e adjusted for clean energy share
    const gridFraction = 1 - Math.min(100, Math.max(0, renewableShare)) / 100;
    const electricityKg = Math.round(monthlyKwh * 12 * GRID_KG_PER_KWH * gridFraction);

    const foodKg = DIET_FACTORS[diet].kgPerYear;
    const wasteKg = WASTE_FACTORS[waste].kgPerYear;

    const totalKg = transportKg + electricityKg + foodKg + wasteKg;

    // Direct household water estimate (L/month): shower ~9 L/min, laundry ~55 L/load, daily tap/kitchen ~40 L
    const showerLMonth = Math.round(showerMinutes * 9 * 30);
    const laundryLMonth = Math.round(laundryPerWeek * 55 * 4.3);
    const kitchenTapLMonth = 40 * 30 + DIET_FACTORS[diet].waterLPerDay * 30;
    const totalWaterLMonth = showerLMonth + laundryLMonth + kitchenTapLMonth;

    const breakdown = [
      { key: "Food & Diet", kg: foodKg, color: "#56A366" },
      { key: "Electricity", kg: electricityKg, color: "#1B4D3E" },
      { key: "Transport", kg: transportKg, color: "#357A60" },
      { key: "Waste", kg: wasteKg, color: "#9C7B32" },
    ].sort((a, b) => b.kg - a.kg);

    const hotspot = breakdown[0];

    // Practical targeted recommendation based on biggest category
    let topTip = "";
    let tipTopic = "Climate Change";
    let tipSdgs = [13, 12];

    if (hotspot.key === "Transport" && commuteMode !== "walk_bike") {
      topTip =
        "Replace 2–3 solo commute trips per week with public transit, cycling, or carpooling to cut annual transport emissions.";
      tipTopic = "Air Pollution";
      tipSdgs = [13, 11];
    } else if (hotspot.key === "Electricity") {
      topTip =
        "Switch remaining bulbs to LEDs, turn off idle power strips, and shift cooling settings slightly to cut monthly electricity use.";
      tipTopic = "Renewable Energy";
      tipSdgs = [7, 13];
    } else if (hotspot.key === "Food & Diet") {
      topTip =
        "Add two extra plant-based meals each week and plan groceries ahead to minimize food waste.";
      tipTopic = "Sustainable Agriculture";
      tipSdgs = [2, 12, 13];
    } else {
      topTip =
        "Start sorting wet organic scraps for composting and rinse dry recyclables to keep waste out of landfills.";
      tipTopic = "Waste Management";
      tipSdgs = [12, 11];
    }

    // Illustrative potential annual savings (~18% targeted shift estimate)
    const potentialSavingsKg = Math.round(
      Math.max(120, hotspot.kg * 0.22 + (showerMinutes > 6 ? 60 : 0))
    );
    const potentialWaterSaveLMonth =
      showerMinutes > 6 ? Math.round((showerMinutes - 5) * 9 * 30) : 240;

    return {
      totalKg,
      totalWaterLMonth,
      showerLMonth,
      laundryLMonth,
      kitchenTapLMonth,
      breakdown,
      hotspot,
      topTip,
      tipTopic,
      tipSdgs,
      potentialSavingsKg,
      potentialWaterSaveLMonth,
    };
  }, [
    commuteMode,
    dailyKm,
    monthlyKwh,
    renewableShare,
    diet,
    waste,
    showerMinutes,
    laundryPerWeek,
  ]);

  const saved = isActionSaved(results.topTip);

  const handleAskCoach = () => {
    const prompt = `Based on my estimate in EcoAssist Impact Lab (~${results.totalKg.toLocaleString()} kg CO2e/year and ~${results.totalWaterLMonth.toLocaleString()} L water/month), my largest emissions category is ${results.hotspot.key} (${results.hotspot.kg.toLocaleString()} kg/year). Inputs: ${COMMUTE_FACTORS[commuteMode].label} (${dailyKm} km/day), ${monthlyKwh} kWh/month electricity (${renewableShare}% renewable), ${DIET_FACTORS[diet].label} diet, ${showerMinutes}-min showers, ${laundryPerWeek} laundry loads/week, waste habit: ${WASTE_FACTORS[waste].label}. Give me a practical 30-day plan to lower this footprint efficiently.`;
    onAskPersonalized(prompt);
  };

  return (
    <div className="eco-scroll h-full overflow-y-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
      <div className="mx-auto max-w-5xl space-y-6 animate-eco-in">
        {/* Heading */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2 max-w-2xl">
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#16221C] text-balance">
              Impact Lab Estimator
            </h1>
            <p className="text-[15px] leading-relaxed text-[#4B5D52]">
              Adjust your everyday routines to spot your largest carbon and water hotspots, then send a tailored plan directly to the Assistant.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE2D5] bg-white px-3.5 py-2 text-xs font-medium text-[#16221C] hover:bg-[#FAFBF8] transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset defaults</span>
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Controls Column */}
          <section className="lg:col-span-7 rounded-2xl border border-[#DCE2D5] bg-white p-5 sm:p-6 space-y-6">
            {/* Transport */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-sans text-sm font-semibold text-[#16221C]">
                  Daily commute
                </h2>
                <span className="font-mono text-xs tabular-nums text-[#4B5D52]">
                  {dailyKm} km / day
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(COMMUTE_FACTORS) as CommuteMode[]).map((modeKey) => (
                  <button
                    key={modeKey}
                    type="button"
                    onClick={() => setCommuteMode(modeKey)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      commuteMode === modeKey
                        ? "border-[#1B4D3E] bg-[#1B4D3E] text-white"
                        : "border-[#DCE2D5] bg-[#FAFBF8] text-[#24342C] hover:border-[#B9C5AD]"
                    }`}
                  >
                    {COMMUTE_FACTORS[modeKey].label}
                  </button>
                ))}
              </div>
              <input
                type="range"
                min={0}
                max={60}
                step={2}
                value={dailyKm}
                onChange={(e) => setDailyKm(Number(e.target.value))}
                aria-label="Daily commute distance in kilometers"
                className="w-full accent-[#1B4D3E]"
              />
            </div>

            <div className="border-t border-[#E7ECE2]" />

            {/* Electricity */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="kwh-slider" className="text-sm font-semibold text-[#16221C]">
                    Monthly electricity
                  </label>
                  <span className="font-mono text-xs tabular-nums text-[#4B5D52]">
                    {monthlyKwh} kWh
                  </span>
                </div>
                <input
                  id="kwh-slider"
                  type="range"
                  min={40}
                  max={600}
                  step={10}
                  value={monthlyKwh}
                  onChange={(e) => setMonthlyKwh(Number(e.target.value))}
                  className="w-full accent-[#1B4D3E]"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="renew-slider" className="text-sm font-semibold text-[#16221C]">
                    Renewable share
                  </label>
                  <span className="font-mono text-xs tabular-nums text-[#4B5D52]">
                    {renewableShare}%
                  </span>
                </div>
                <input
                  id="renew-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={renewableShare}
                  onChange={(e) => setRenewableShare(Number(e.target.value))}
                  className="w-full accent-[#1B4D3E]"
                />
              </div>
            </div>

            <div className="border-t border-[#E7ECE2]" />

            {/* Diet & Waste */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="diet-select" className="block text-sm font-semibold text-[#16221C]">
                  Typical diet
                </label>
                <select
                  id="diet-select"
                  value={diet}
                  onChange={(e) => setDiet(e.target.value as DietType)}
                  className="w-full rounded-lg border border-[#DCE2D5] bg-[#FAFBF8] px-3 py-2 text-sm text-[#16221C] focus:border-[#1B4D3E] focus:outline-none"
                >
                  {(Object.keys(DIET_FACTORS) as DietType[]).map((key) => (
                    <option key={key} value={key}>
                      {DIET_FACTORS[key].label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="waste-select" className="block text-sm font-semibold text-[#16221C]">
                  Waste &amp; recycling habit
                </label>
                <select
                  id="waste-select"
                  value={waste}
                  onChange={(e) => setWaste(e.target.value as WasteHabit)}
                  className="w-full rounded-lg border border-[#DCE2D5] bg-[#FAFBF8] px-3 py-2 text-sm text-[#16221C] focus:border-[#1B4D3E] focus:outline-none"
                >
                  {(Object.keys(WASTE_FACTORS) as WasteHabit[]).map((key) => (
                    <option key={key} value={key}>
                      {WASTE_FACTORS[key].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="border-t border-[#E7ECE2]" />

            {/* Water */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="shower-slider" className="text-sm font-semibold text-[#16221C]">
                    Average shower
                  </label>
                  <span className="font-mono text-xs tabular-nums text-[#4B5D52]">
                    {showerMinutes} min / day
                  </span>
                </div>
                <input
                  id="shower-slider"
                  type="range"
                  min={2}
                  max={25}
                  step={1}
                  value={showerMinutes}
                  onChange={(e) => setShowerMinutes(Number(e.target.value))}
                  className="w-full accent-[#1B4D3E]"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="laundry-slider" className="text-sm font-semibold text-[#16221C]">
                    Laundry loads
                  </label>
                  <span className="font-mono text-xs tabular-nums text-[#4B5D52]">
                    {laundryPerWeek} / week
                  </span>
                </div>
                <input
                  id="laundry-slider"
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={laundryPerWeek}
                  onChange={(e) => setLaundryPerWeek(Number(e.target.value))}
                  className="w-full accent-[#1B4D3E]"
                />
              </div>
            </div>
          </section>

          {/* Results Summary Column */}
          <section className="lg:col-span-5 space-y-4">
            {/* Primary Metrics */}
            <div className="rounded-2xl border border-[#DCE2D5] bg-white p-5 sm:p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-[#E7ECE2]">
                <div>
                  <p className="text-xs text-[#64756A]">Estimated CO₂e / year</p>
                  <p className="mt-1 font-mono text-2xl sm:text-3xl font-medium text-[#16221C] tabular-nums">
                    {(results.totalKg / 1000).toFixed(2)}t
                  </p>
                  <p className="text-[11px] font-mono tabular-nums text-[#64756A]">
                    {results.totalKg.toLocaleString()} kg
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#64756A]">Direct water / month</p>
                  <p className="mt-1 font-mono text-2xl sm:text-3xl font-medium text-[#1B4D3E] tabular-nums">
                    {results.totalWaterLMonth.toLocaleString()} L
                  </p>
                  <p className="text-[11px] text-[#64756A]">
                    Shower, laundry &amp; kitchen
                  </p>
                </div>
              </div>

              {/* Clean Horizontal Breakdown */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#16221C]">
                    Emissions breakdown
                  </span>
                  <span className="text-[#64756A]">
                    Top hotspot: {results.hotspot.key}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {results.breakdown.map((item) => {
                    const pct =
                      results.totalKg > 0
                        ? Math.round((item.kg / results.totalKg) * 100)
                        : 0;
                    return (
                      <div key={item.key} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#24342C]">{item.key}</span>
                          <span className="font-mono tabular-nums text-[#4B5D52]">
                            {item.kg.toLocaleString()} kg · {pct}%
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#EDF1E7]">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: item.color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Potential savings */}
              <div className="rounded-xl border border-[#DCE2D5] bg-[#F4F7F2] p-3.5 text-xs leading-relaxed text-[#24342C]">
                <p className="font-semibold text-[#16221C]">
                  Achievable reduction potential
                </p>
                <p className="mt-1">
                  Targeted habits around{" "}
                  <span className="font-medium">{results.hotspot.key.toLowerCase()}</span>{" "}
                  and shorter showers could save roughly{" "}
                  <span className="font-mono font-medium tabular-nums">
                    {results.potentialSavingsKg.toLocaleString()} kg CO₂e/yr
                  </span>{" "}
                  and{" "}
                  <span className="font-mono font-medium tabular-nums">
                    {results.potentialWaterSaveLMonth.toLocaleString()} L/mo
                  </span>
                  .
                </p>
              </div>
            </div>

            {/* Recommended Next Action */}
            <div className="rounded-2xl border border-[#DCE2D5] bg-white p-5 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#64756A]">
                  Highest-leverage action
                </p>
                <p className="text-[14px] leading-relaxed text-[#16221C]">
                  {results.topTip}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleAskCoach}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1B4D3E] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#143B2F] transition-colors whitespace-nowrap"
                >
                  <span>Build 30-day plan with AI</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onToggleSaveAction(
                      results.topTip,
                      results.tipTopic,
                      results.tipSdgs
                    )
                  }
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    saved
                      ? "border-[#1B4D3E] bg-[#E6EEE8] text-[#1B4D3E]"
                      : "border-[#DCE2D5] bg-white text-[#16221C] hover:bg-[#FAFBF8]"
                  }`}
                >
                  {saved ? (
                    <>
                      <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Save</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="px-1 text-[11.5px] leading-relaxed text-[#64756A]">
              Note: Values are illustrative educational estimates using mid-range global emission factors; actual impacts vary by regional power grid, climate, and local supply chains.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
