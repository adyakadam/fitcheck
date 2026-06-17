import { useState, useEffect } from "react";
import UploadForm from "./components/UploadForm";
import WardrobeGrid from "./components/WardrobeGrid";
import OutfitMatcher from "./components/OutfitMatcher";
import MatchHistory from "./components/MatchHistory";
import DonateSection from "./components/DonateSection";
import Collections from "./components/Collections";
import OutfitBuilder from "./components/OutfitBuilder";

const TABS = ["Wardrobe", "Matches", "To Donate"];

// Earthy color palette used throughout the app
// bark:    #3d3028  — dark warm brown, primary text + header bg
// clay:    #8b6f47  — mid brown, accents + buttons
// sage:    #6b7c5c  — muted olive green, secondary accents
// sand:    #e8e0d5  — warm light border
// linen:   #f7f4ef  — page background
// cream:   #faf8f5  — card background

export default function App() {
  const [activeTab, setActiveTab] = useState("Wardrobe");
  const [items, setItems] = useState([]);
  const [donateItems, setDonateItems] = useState([]);
  const [matchHistory, setMatchHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [groupBy, setGroupBy] = useState(null); // null = no grouping
  const [wardrobeSubTab, setWardrobeSubTab] = useState("all"); // "all" | "collections" | "outfits"

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    try {
      // Fetch all three collections in parallel for speed
      const [wardrobeRes, matchesRes, donationsRes] = await Promise.all([
        fetch("/api/wardrobe"),
        fetch("/api/matches"),
        fetch("/api/donations"),
      ]);
      const [wardrobeData, matchesData, donationsData] = await Promise.all([
        wardrobeRes.json(),
        matchesRes.json(),
        donationsRes.json(),
      ]);
      setItems(Array.isArray(wardrobeData) ? wardrobeData : []);
      setMatchHistory(Array.isArray(matchesData) ? matchesData : []);
      setDonateItems(Array.isArray(donationsData) ? donationsData : []);
    } catch (err) {
      console.error("Failed to fetch data:", err);
    } finally {
      setLoading(false);
    }
  }

  function handleNewItem(newItem) {
    setItems((prev) => [newItem, ...prev]);
  }

  function handleDeleteItem(id) {
    setItems((prev) => prev.filter((item) => item.id !== id));
    fetch(`/api/wardrobe/${id}`, { method: "DELETE" }).catch(console.error);
  }

  async function handleDonateItem(id) {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
    // Save to MongoDB donations collection
    const res = await fetch("/api/donations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    const saved = await res.json();
    setDonateItems((prev) => [saved, ...prev]);
    // Remove from wardrobe in DB too
    fetch(`/api/wardrobe/${id}`, { method: "DELETE" }).catch(console.error);
  }

  function handleRemoveDonate(id) {
    setDonateItems((prev) => prev.filter((i) => i.id !== id));
    fetch(`/api/donations/${id}`, { method: "DELETE" }).catch(console.error);
  }

  async function handleReclaimItem(id) {
    const item = donateItems.find((i) => i.id === id);
    if (!item) return;
    setDonateItems((prev) => prev.filter((i) => i.id !== id));
    // Move back to wardrobe — save to wardrobe collection, remove from donations
    const { id: _id, ...itemData } = item;
    const res = await fetch("/api/wardrobe/reclaim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(itemData),
    });
    const saved = await res.json();
    setItems((prev) => [saved, ...prev]);
    fetch(`/api/donations/${id}`, { method: "DELETE" }).catch(console.error);
  }

  async function handleNewMatch(inspirationPreview, suggestions, missingPieces) {
    // Save match to MongoDB
    const res = await fetch("/api/matches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inspirationPreview, suggestions, missingPieces }),
    });
    const saved = await res.json();
    setMatchHistory((prev) => [saved, ...prev]);
    setActiveTab("Matches");
  }

  const filteredItems = filter === "all"
    ? items
    : items.filter((item) => item.tags.type === filter);

  const types = ["all", ...new Set(items.map((item) => item.tags.type))];

  // Collect every item ID that has appeared in at least one outfit match
  const usedItemIds = new Set(
    matchHistory.flatMap((match) =>
      match.suggestions.flatMap((s) => s.itemIds)
    )
  );

  // Items that have never been suggested in any outfit match
  const unusedItems = items.filter((item) => !usedItemIds.has(item.id));

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#f7f4ef" }}>

      {/* Header */}
      <header style={{ backgroundColor: "#3d3028" }} className="px-8 py-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">

          {/* Left — title */}
          <div>
            <h1 className="text-4xl font-medium text-white" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
              FitCheck
            </h1>
            <p className="text-xs italic mt-0.5" style={{ color: "#9c8878" }}>
              Make do with what you have
            </p>
          </div>

          {/* Center — stat buttons that switch tabs */}
          <div className="flex gap-6">
            <StatTab
              label="in wardrobe"
              value={items.length}
              active={activeTab === "Wardrobe"}
              onClick={() => setActiveTab("Wardrobe")}
            />
            <StatTab
              label="matches"
              value={matchHistory.length}
              active={activeTab === "Matches"}
              onClick={() => setActiveTab("Matches")}
            />
            <StatTab
              label="to donate"
              value={donateItems.length}
              active={activeTab === "Donate"}
              onClick={() => setActiveTab("Donate")}
              badge={donateItems.length > 0}
            />
          </div>
        </div>
      </header>

      {/* Page content */}
      <main className="max-w-7xl mx-auto px-6 py-10">

        {/* WARDROBE TAB */}
        {activeTab === "Wardrobe" && (
          <div>
          <div className="flex gap-10 items-start">

            {/* Left — wardrobe grid */}
            <div className="flex-1 min-w-0">

              {/* Sub-tab row */}
              <div className="flex gap-1 mb-6 border-b" style={{ borderColor: "#e8e0d5" }}>
                {[["all", "All Items"], ["collections", "Collections"], ["outfits", "Build Outfit"]].map(([val, label]) => (
                  <button
                    key={val}
                    onClick={() => setWardrobeSubTab(val)}
                    className="px-4 py-2 text-sm font-medium transition-all -mb-px border-b-2"
                    style={{
                      borderColor: wardrobeSubTab === val ? "#3d3028" : "transparent",
                      color: wardrobeSubTab === val ? "#3d3028" : "#9c8878",
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {wardrobeSubTab === "collections" && (
                <Collections wardrobeItems={items} />
              )}

              {wardrobeSubTab === "outfits" && (
                <OutfitBuilder wardrobeItems={items} />
              )}

              {wardrobeSubTab === "all" && (
                <div>
                  <div className="mb-6">
                    <h2 className="text-3xl font-medium mb-4" style={{ color: "#3d3028" }}>
                      My Wardrobe
                    </h2>
                    {items.length > 0 && (
                      <div className="flex items-center justify-between flex-wrap gap-3">
                        <div className="flex gap-2 flex-wrap">
                          {types.map((type) => (
                            <button
                              key={type}
                              onClick={() => setFilter(type)}
                              className="text-xs px-4 py-1.5 rounded-full capitalize border transition-all"
                              style={{
                                backgroundColor: filter === type ? "#8b6f47" : "white",
                                color: filter === type ? "white" : "#8b6f47",
                                borderColor: filter === type ? "#8b6f47" : "#e8e0d5",
                              }}
                            >
                              {type}
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs" style={{ color: "#9c8878" }}>Group by</span>
                          {["occasion", "destination", "season", "style"].map((g) => (
                            <button
                              key={g}
                              onClick={() => setGroupBy(groupBy === g ? null : g)}
                              className="text-xs px-3 py-1.5 rounded-full capitalize border transition-all"
                              style={{
                                backgroundColor: groupBy === g ? "#3d3028" : "white",
                                color: groupBy === g ? "white" : "#3d3028",
                                borderColor: groupBy === g ? "#3d3028" : "#e8e0d5",
                              }}
                            >
                              {g}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  {loading ? <WardrobeSkeleton /> : (
                    <WardrobeGrid
                      items={filteredItems}
                      onDelete={handleDeleteItem}
                      onDonate={handleDonateItem}
                      groupBy={groupBy}
                    />
                  )}
                </div>
              )}
            </div>

            {/* Right sidebar */}
            <aside className="w-72 shrink-0 flex flex-col gap-5">
              <SidebarCard title="Add to Wardrobe">
                <UploadForm onNewItem={handleNewItem} />
              </SidebarCard>

              {unusedItems.length > 0 && (
                <OutWithTheOld
                  unusedItems={unusedItems}
                  onDonate={handleDonateItem}
                />
              )}
            </aside>
          </div>
          </div>
        )}

        {/* MATCHES TAB */}
        {activeTab === "Matches" && (
          <div className="flex gap-10 items-start">
            {/* Left — match history */}
            <div className="flex-1 min-w-0">
              <MatchHistory history={matchHistory} wardrobeItems={items} />
            </div>

            {/* Right — outfit matcher */}
            <aside className="w-72 shrink-0">
              <SidebarCard title="Outfit Matcher" subtitle="Upload an inspo photo — we'll build outfits from what you own.">
                <OutfitMatcher onNewMatch={handleNewMatch} />
              </SidebarCard>
            </aside>
          </div>
        )}

        {/* DONATE TAB */}
        {activeTab === "To Donate" && (
          <DonateSection
            items={donateItems}
            onRemove={handleRemoveDonate}
            onReclaim={handleReclaimItem}
          />
        )}
      </main>
    </div>
  );
}

function StatTab({ label, value, active, onClick, badge }) {
  return (
    <button
      onClick={onClick}
      className="text-center transition-all hover:opacity-100 group"
      style={{ opacity: active ? 1 : 0.5 }}
    >
      <p className="text-2xl font-semibold text-white group-hover:text-white"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}>
        {value}
        {badge && (
          <span className="ml-1 text-xs rounded-full px-1.5 py-0.5 align-middle"
            style={{ backgroundColor: "#6b7c5c", color: "white", fontSize: "10px" }}>
            ●
          </span>
        )}
      </p>
      <p className="text-xs" style={{ color: active ? "#e8d5c0" : "#9c8878" }}>{label}</p>
      {active && (
        <div className="mt-1 h-0.5 rounded-full" style={{ backgroundColor: "#e8d5c0" }} />
      )}
    </button>
  );
}

function OutWithTheOld({ unusedItems, onDonate }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-2xl border-2 border-dashed overflow-hidden"
      style={{ borderColor: "#c4b49e" }}>
      {/* The button */}
      <button
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full p-5 text-left transition-all"
        style={{ backgroundColor: expanded ? "#faf8f5" : "transparent" }}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-base font-medium" style={{ fontFamily: "'Cormorant Garamond', serif", color: "#3d3028" }}>
              Out with the old 🍂
            </p>
            <p className="text-xs mt-0.5" style={{ color: "#9c8878" }}>
              {unusedItems.length} unmatched {unusedItems.length === 1 ? "item" : "items"}
            </p>
          </div>
          <span style={{ color: "#9c8878", transform: expanded ? "rotate(180deg)" : "none", display: "inline-block", transition: "transform 0.2s" }}>↓</span>
        </div>
      </button>

      {/* Expanded panel */}
      {expanded && (
        <div className="p-4 border-t" style={{ backgroundColor: "#faf8f5", borderColor: "#e8e0d5" }}>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs" style={{ color: "#9c8878" }}>
              Never been matched
            </p>
            <button
              onClick={() => unusedItems.forEach((item) => onDonate(item.id))}
              className="text-xs px-3 py-1.5 rounded-lg"
              style={{ backgroundColor: "#6b7c5c", color: "white" }}
            >
              Donate all
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {unusedItems.map((item) => (
              <div key={item.id} className="rounded-xl overflow-hidden border"
                style={{ borderColor: "#e8e0d5" }}>
                <div className="aspect-square overflow-hidden" style={{ backgroundColor: "#ede8e1" }}>
                  <img
                    src={item.imageUrl}
                    alt={`${item.tags.color} ${item.tags.type}`}
                    className="w-full h-full object-cover opacity-75"
                  />
                </div>
                <div className="p-2">
                  <p className="text-xs font-medium capitalize truncate" style={{ color: "#3d3028" }}>
                    {item.tags.color} {item.tags.type}
                  </p>
                  <button
                    onClick={() => onDonate(item.id)}
                    className="mt-1.5 w-full text-xs py-1 rounded-lg transition-colors"
                    style={{ backgroundColor: "#f0ece5", color: "#8b6f47" }}
                  >
                    Donate ♻️
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SidebarCard({ title, subtitle, children }) {
  return (
    <div className="rounded-2xl p-5 border" style={{ backgroundColor: "#faf8f5", borderColor: "#e8e0d5" }}>
      <h3 className="text-xl font-medium mb-1" style={{ color: "#3d3028" }}>{title}</h3>
      {subtitle && <p className="text-xs mb-4" style={{ color: "#9c8878" }}>{subtitle}</p>}
      {!subtitle && <div className="mb-4" />}
      {children}
    </div>
  );
}

function WardrobeSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="rounded-2xl overflow-hidden animate-pulse border"
          style={{ backgroundColor: "#faf8f5", borderColor: "#e8e0d5" }}>
          <div className="aspect-square" style={{ backgroundColor: "#e8e0d5" }} />
          <div className="p-3 space-y-2">
            <div className="h-3 rounded w-3/4" style={{ backgroundColor: "#e8e0d5" }} />
            <div className="h-3 rounded w-1/2" style={{ backgroundColor: "#e8e0d5" }} />
          </div>
        </div>
      ))}
    </div>
  );
}
