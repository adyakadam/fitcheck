import { useState, useEffect } from "react";

export default function OutfitBuilder({ wardrobeItems, collectionId, onOutfitSaved, compact }) {
  const [savedOutfits, setSavedOutfits] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [outfitName, setOutfitName] = useState("");
  const [saving, setSaving] = useState(false);
  const [view, setView] = useState("builder"); // "builder" | "saved"

  useEffect(() => {
    fetch("/api/saved-outfits")
      .then((r) => r.json())
      .then(setSavedOutfits)
      .catch(console.error);
  }, []);

  function toggleItem(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  }

  async function handleSave() {
    if (!outfitName.trim() || selectedIds.length === 0) return;
    setSaving(true);
    try {
      const res = await fetch("/api/saved-outfits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: outfitName, itemIds: selectedIds }),
      });
      const saved = await res.json();
      setSavedOutfits((prev) => [saved, ...prev]);

      // If we're building within a collection, auto-add to it
      if (collectionId) {
        await fetch(`/api/collections/${collectionId}/outfits`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ outfitId: saved.id }),
        });
        if (onOutfitSaved) onOutfitSaved(saved);
      }

      setSelectedIds([]);
      setOutfitName("");
      if (!collectionId) setView("saved");
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    await fetch(`/api/saved-outfits/${id}`, { method: "DELETE" });
    setSavedOutfits((prev) => prev.filter((o) => o.id !== id));
  }

  const selectedItems = wardrobeItems.filter((item) => selectedIds.includes(item.id));

  return (
    <div>
      {/* Sub-nav */}
      <div className="flex gap-4 mb-8">
        <button
          onClick={() => setView("builder")}
          className="text-sm font-medium pb-1 border-b-2 transition-all"
          style={{
            borderColor: view === "builder" ? "#3d3028" : "transparent",
            color: view === "builder" ? "#3d3028" : "#9c8878",
          }}
        >
          Build an outfit
        </button>
        <button
          onClick={() => setView("saved")}
          className="text-sm font-medium pb-1 border-b-2 transition-all"
          style={{
            borderColor: view === "saved" ? "#3d3028" : "transparent",
            color: view === "saved" ? "#3d3028" : "#9c8878",
          }}
        >
          Saved outfits {savedOutfits.length > 0 && `(${savedOutfits.length})`}
        </button>
      </div>

      {view === "builder" && (
        <div className="flex gap-8 items-start">

          {/* Left — wardrobe picker */}
          <div className="flex-1 min-w-0">
            <p className="text-sm mb-4" style={{ color: "#9c8878" }}>
              Click items to add them to your outfit
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {wardrobeItems.map((item) => {
                const selected = selectedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => toggleItem(item.id)}
                    className="rounded-2xl overflow-hidden border-2 transition-all text-left relative"
                    style={{
                      borderColor: selected ? "#8b6f47" : "#e8e0d5",
                      transform: selected ? "scale(0.97)" : "scale(1)",
                    }}
                  >
                    <div className="aspect-square overflow-hidden" style={{ backgroundColor: "#ede8e1" }}>
                      <img
                        src={item.imageUrl}
                        alt={`${item.tags.color} ${item.tags.type}`}
                        className="w-full h-full object-cover transition-opacity"
                        style={{ opacity: selected ? 1 : 0.75 }}
                      />
                    </div>

                    {/* Checkmark when selected */}
                    {selected && (
                      <div className="absolute top-2 left-2 w-6 h-6 rounded-full flex items-center justify-center text-xs"
                        style={{ backgroundColor: "#8b6f47", color: "white" }}>
                        ✓
                      </div>
                    )}

                    <div className="p-2">
                      <p className="text-xs capitalize truncate" style={{ color: "#3d3028" }}>
                        {item.tags.color} {item.tags.type}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right — outfit preview + save */}
          <div className="w-72 shrink-0">
            <div className="rounded-2xl border p-5 sticky top-6"
              style={{ backgroundColor: "#faf8f5", borderColor: "#e8e0d5" }}>
              <p className="text-lg font-medium mb-4"
                style={{ fontFamily: "'Cormorant Garamond', serif", color: "#3d3028" }}>
                Your Outfit
              </p>

              {selectedItems.length === 0 ? (
                <div className="rounded-xl border-2 border-dashed flex items-center justify-center h-40 mb-4"
                  style={{ borderColor: "#e8e0d5" }}>
                  <p className="text-xs text-center px-4" style={{ color: "#9c8878" }}>
                    Select items from your wardrobe to build an outfit
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {selectedItems.map((item) => (
                    <div key={item.id} className="relative group/sel">
                      <img
                        src={item.imageUrl}
                        alt={`${item.tags.color} ${item.tags.type}`}
                        className="w-full aspect-square object-cover rounded-xl"
                      />
                      {/* Remove button */}
                      <button
                        onClick={() => toggleItem(item.id)}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs opacity-0 group-hover/sel:opacity-100 transition-opacity"
                        style={{ backgroundColor: "#3d3028", color: "white" }}
                      >
                        ✕
                      </button>
                      <p className="text-xs mt-1 capitalize truncate" style={{ color: "#9c8878" }}>
                        {item.tags.type}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Name + save */}
              <input
                type="text"
                placeholder="Name this outfit..."
                value={outfitName}
                onChange={(e) => setOutfitName(e.target.value)}
                className="w-full rounded-xl border px-3 py-2.5 text-sm mb-3 outline-none"
                style={{ borderColor: "#e8e0d5", backgroundColor: "white", color: "#3d3028" }}
              />
              <button
                onClick={handleSave}
                disabled={selectedIds.length === 0 || !outfitName.trim() || saving}
                className="w-full py-2.5 rounded-xl text-sm font-medium transition-all disabled:opacity-40"
                style={{ backgroundColor: "#3d3028", color: "white" }}
              >
                {saving ? "Saving..." : `Save Outfit (${selectedIds.length} items)`}
              </button>
            </div>
          </div>
        </div>
      )}

      {view === "saved" && (
        <div>
          {savedOutfits.length === 0 ? (
            <div className="text-center py-16" style={{ color: "#9c8878" }}>
              <p className="text-4xl mb-3">👔</p>
              <p className="text-sm">No saved outfits yet — build your first one!</p>
              <button
                onClick={() => setView("builder")}
                className="mt-4 text-sm px-4 py-2 rounded-xl"
                style={{ backgroundColor: "#3d3028", color: "white" }}
              >
                Build an outfit
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {savedOutfits.map((outfit) => {
                const outfitItems = wardrobeItems.filter((item) =>
                  outfit.itemIds.includes(item.id)
                );
                return (
                  <div key={outfit.id} className="rounded-2xl border overflow-hidden"
                    style={{ backgroundColor: "#faf8f5", borderColor: "#e8e0d5" }}>

                    {/* Outfit image grid */}
                    <div className={`grid gap-0.5 ${outfitItems.length === 1 ? "grid-cols-1" : outfitItems.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}
                      style={{ backgroundColor: "#e8e0d5" }}>
                      {outfitItems.slice(0, 6).map((item) => (
                        <div key={item.id} className="aspect-square overflow-hidden">
                          <img
                            src={item.imageUrl}
                            alt={`${item.tags.color} ${item.tags.type}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="p-4 flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm" style={{ color: "#3d3028" }}>{outfit.name}</p>
                        <p className="text-xs mt-0.5" style={{ color: "#9c8878" }}>
                          {outfitItems.length} pieces
                        </p>
                      </div>
                      <button
                        onClick={() => handleDelete(outfit.id)}
                        className="text-xs px-2.5 py-1 rounded-lg border"
                        style={{ color: "#b87171", borderColor: "#f5d6d6" }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
