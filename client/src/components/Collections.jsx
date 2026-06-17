import { useState, useEffect } from "react";
import OutfitBuilder from "./OutfitBuilder";

export default function Collections({ wardrobeItems }) {
  const [collections, setCollections] = useState([]);
  const [activeCollection, setActiveCollection] = useState(null);
  const [savedOutfits, setSavedOutfits] = useState([]);
  const [collectionTab, setCollectionTab] = useState("items"); // "items" | "outfits" | "build"

  useEffect(() => {
    fetch("/api/saved-outfits")
      .then((r) => r.json())
      .then(setSavedOutfits)
      .catch(console.error);
  }, []);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");

  useEffect(() => {
    fetch("/api/collections")
      .then((r) => r.json())
      .then(setCollections)
      .catch(console.error);
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!newName.trim()) return;

    const res = await fetch("/api/collections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName, description: newDesc }),
    });
    const saved = await res.json();
    setCollections((prev) => [saved, ...prev]);
    setNewName("");
    setNewDesc("");
    setCreating(false);
    setActiveCollection(saved); // open the new collection immediately
  }

  async function handleDelete(id) {
    await fetch(`/api/collections/${id}`, { method: "DELETE" });
    setCollections((prev) => prev.filter((c) => c.id !== id));
    if (activeCollection?.id === id) setActiveCollection(null);
  }

  async function handleAddItem(collectionId, itemId) {
    await fetch(`/api/collections/${collectionId}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId }),
    });
    setCollections((prev) =>
      prev.map((c) =>
        c.id === collectionId
          ? { ...c, itemIds: [...new Set([...c.itemIds, itemId])] }
          : c
      )
    );
    // Update activeCollection too so the UI reflects the change immediately
    if (activeCollection?.id === collectionId) {
      setActiveCollection((prev) => ({
        ...prev,
        itemIds: [...new Set([...prev.itemIds, itemId])],
      }));
    }
  }

  async function handleRemoveItem(collectionId, itemId) {
    await fetch(`/api/collections/${collectionId}/items/${itemId}`, { method: "DELETE" });
    setCollections((prev) =>
      prev.map((c) =>
        c.id === collectionId
          ? { ...c, itemIds: c.itemIds.filter((id) => id !== itemId) }
          : c
      )
    );
    if (activeCollection?.id === collectionId) {
      setActiveCollection((prev) => ({
        ...prev,
        itemIds: prev.itemIds.filter((id) => id !== itemId),
      }));
    }
  }

  async function handleAddOutfit(collectionId, outfitId) {
    await fetch(`/api/collections/${collectionId}/outfits`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ outfitId }),
    });
    setCollections((prev) =>
      prev.map((c) => c.id === collectionId
        ? { ...c, outfitIds: [...new Set([...(c.outfitIds || []), outfitId])] }
        : c
      )
    );
    if (activeCollection?.id === collectionId) {
      setActiveCollection((prev) => ({
        ...prev,
        outfitIds: [...new Set([...(prev.outfitIds || []), outfitId])],
      }));
    }
  }

  async function handleRemoveOutfit(collectionId, outfitId) {
    await fetch(`/api/collections/${collectionId}/outfits/${outfitId}`, { method: "DELETE" });
    setCollections((prev) =>
      prev.map((c) => c.id === collectionId
        ? { ...c, outfitIds: (c.outfitIds || []).filter((id) => id !== outfitId) }
        : c
      )
    );
    if (activeCollection?.id === collectionId) {
      setActiveCollection((prev) => ({
        ...prev,
        outfitIds: (prev.outfitIds || []).filter((id) => id !== outfitId),
      }));
    }
  }

  // Show a single open collection
  if (activeCollection) {
    const collectionItems = wardrobeItems.filter((item) =>
      activeCollection.itemIds.includes(item.id)
    );
    const notInCollection = wardrobeItems.filter(
      (item) => !activeCollection.itemIds.includes(item.id)
    );
    const collectionOutfitIds = activeCollection.outfitIds || [];
    const collectionOutfits = savedOutfits.filter((o) => collectionOutfitIds.includes(o.id));
    const outfitsNotInCollection = savedOutfits.filter((o) => !collectionOutfitIds.includes(o.id));

    return (
      <div>
        {/* Back button */}
        <button
          onClick={() => { setActiveCollection(null); setCollectionTab("items"); }}
          className="text-sm mb-6 flex items-center gap-2 transition-opacity hover:opacity-70"
          style={{ color: "#8b6f47" }}
        >
          ← All collections
        </button>

        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="text-3xl font-medium" style={{ fontFamily: "'Cormorant Garamond', serif", color: "#3d3028" }}>
              {activeCollection.name}
            </h3>
            {activeCollection.description && (
              <p className="text-sm mt-1" style={{ color: "#9c8878" }}>{activeCollection.description}</p>
            )}
          </div>
          <button
            onClick={() => handleDelete(activeCollection.id)}
            className="text-xs px-3 py-1.5 rounded-lg border"
            style={{ color: "#b87171", borderColor: "#f5d6d6" }}
          >
            Delete
          </button>
        </div>

        {/* Inner tabs */}
        <div className="flex gap-1 mb-6 border-b" style={{ borderColor: "#e8e0d5" }}>
          {[
            ["items", `Items (${collectionItems.length})`],
            ["outfits", `Outfits (${collectionOutfits.length})`],
            ["build", "Build Outfit"],
          ].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setCollectionTab(val)}
              className="px-4 py-2 text-sm font-medium transition-all -mb-px border-b-2"
              style={{
                borderColor: collectionTab === val ? "#3d3028" : "transparent",
                color: collectionTab === val ? "#3d3028" : "#9c8878",
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ITEMS tab */}
        {collectionTab === "items" && (
          <div>
            {collectionItems.length === 0 ? (
              <div className="text-center py-10 rounded-2xl border-2 border-dashed mb-8"
                style={{ borderColor: "#e8e0d5" }}>
                <p className="text-3xl mb-2">🧳</p>
                <p className="text-sm" style={{ color: "#9c8878" }}>No items yet — add some from your wardrobe below!</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-10">
                {collectionItems.map((item) => (
                  <CollectionItem key={item.id} item={item} inCollection={true}
                    onToggle={() => handleRemoveItem(activeCollection.id, item.id)} />
                ))}
              </div>
            )}
            {notInCollection.length > 0 && (
              <>
                <p className="text-sm font-medium mb-4" style={{ color: "#3d3028" }}>Add from wardrobe</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {notInCollection.map((item) => (
                    <CollectionItem key={item.id} item={item} inCollection={false}
                      onToggle={() => handleAddItem(activeCollection.id, item.id)} />
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* OUTFITS tab */}
        {collectionTab === "outfits" && (
          <div>
            {collectionOutfits.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
                {collectionOutfits.map((outfit) => {
                  const outfitItems = wardrobeItems.filter((item) => outfit.itemIds.includes(item.id));
                  return (
                    <div key={outfit.id} className="rounded-2xl border overflow-hidden"
                      style={{ backgroundColor: "#faf8f5", borderColor: "#8b6f47" }}>
                      <div className={`grid gap-0.5 ${outfitItems.length <= 2 ? "grid-cols-2" : "grid-cols-3"}`}
                        style={{ backgroundColor: "#e8e0d5" }}>
                        {outfitItems.slice(0, 6).map((item) => (
                          <div key={item.id} className="aspect-square overflow-hidden">
                            <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
                          </div>
                        ))}
                      </div>
                      <div className="p-3 flex items-center justify-between">
                        <p className="text-sm font-medium" style={{ color: "#3d3028" }}>{outfit.name}</p>
                        <button onClick={() => handleRemoveOutfit(activeCollection.id, outfit.id)}
                          className="text-xs" style={{ color: "#b87171" }}>✕</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {outfitsNotInCollection.length > 0 && (
              <>
                <p className="text-sm font-medium mb-4" style={{ color: "#3d3028" }}>Add a saved outfit</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {outfitsNotInCollection.map((outfit) => {
                    const outfitItems = wardrobeItems.filter((item) => outfit.itemIds.includes(item.id));
                    return (
                      <button key={outfit.id} onClick={() => handleAddOutfit(activeCollection.id, outfit.id)}
                        className="rounded-2xl border overflow-hidden text-left transition-all hover:shadow-md"
                        style={{ backgroundColor: "#faf8f5", borderColor: "#e8e0d5" }}>
                        <div className={`grid gap-0.5 ${outfitItems.length <= 2 ? "grid-cols-2" : "grid-cols-3"}`}
                          style={{ backgroundColor: "#e8e0d5" }}>
                          {outfitItems.slice(0, 6).map((item) => (
                            <div key={item.id} className="aspect-square overflow-hidden">
                              <img src={item.imageUrl} alt="" className="w-full h-full object-cover opacity-70" />
                            </div>
                          ))}
                        </div>
                        <div className="p-3 flex items-center justify-between">
                          <p className="text-sm font-medium" style={{ color: "#3d3028" }}>{outfit.name}</p>
                          <span className="text-xs px-2 py-0.5 rounded-full"
                            style={{ backgroundColor: "#f0ece5", color: "#8b6f47" }}>+ Add</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {collectionOutfits.length === 0 && outfitsNotInCollection.length === 0 && (
              <div className="text-center py-10" style={{ color: "#9c8878" }}>
                <p className="text-3xl mb-2">👔</p>
                <p className="text-sm mb-3">No saved outfits yet</p>
                <button onClick={() => setCollectionTab("build")}
                  className="text-sm px-4 py-2 rounded-xl"
                  style={{ backgroundColor: "#3d3028", color: "white" }}>
                  Build one now
                </button>
              </div>
            )}
          </div>
        )}

        {/* BUILD tab */}
        {collectionTab === "build" && (
          <OutfitBuilder
            wardrobeItems={wardrobeItems}
            collectionId={activeCollection.id}
            onOutfitSaved={(outfit) => {
              setSavedOutfits((prev) => [outfit, ...prev]);
              handleAddOutfit(activeCollection.id, outfit.id);
              setCollectionTab("outfits");
            }}
          />
        )}
      </div>
    );
  }

  // Show all collections grid
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-3xl font-medium" style={{ fontFamily: "'Cormorant Garamond', serif", color: "#3d3028" }}>
          My Collections
        </h3>
        <button
          onClick={() => setCreating(true)}
          className="text-sm px-4 py-2 rounded-xl transition-all"
          style={{ backgroundColor: "#3d3028", color: "white" }}
        >
          + New Collection
        </button>
      </div>

      {/* New collection form */}
      {creating && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border p-5 mb-6"
          style={{ backgroundColor: "#faf8f5", borderColor: "#e8e0d5" }}
        >
          <p className="text-sm font-medium mb-4" style={{ color: "#3d3028" }}>New Collection</p>
          <input
            type="text"
            placeholder="Name (e.g. France Trip 🇫🇷)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="w-full rounded-xl border px-4 py-2.5 text-sm mb-3 outline-none"
            style={{ borderColor: "#e8e0d5", backgroundColor: "white", color: "#3d3028" }}
            autoFocus
          />
          <input
            type="text"
            placeholder="Description (optional)"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            className="w-full rounded-xl border px-4 py-2.5 text-sm mb-4 outline-none"
            style={{ borderColor: "#e8e0d5", backgroundColor: "white", color: "#3d3028" }}
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 py-2 rounded-xl text-sm font-medium"
              style={{ backgroundColor: "#3d3028", color: "white" }}
            >
              Create
            </button>
            <button
              type="button"
              onClick={() => setCreating(false)}
              className="flex-1 py-2 rounded-xl text-sm border"
              style={{ borderColor: "#e8e0d5", color: "#9c8878" }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {collections.length === 0 && !creating ? (
        <div className="text-center py-16" style={{ color: "#9c8878" }}>
          <p className="text-4xl mb-3">🧳</p>
          <p className="text-sm">No collections yet — create one for your next trip or event!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {collections.map((collection) => {
            const previewItems = wardrobeItems
              .filter((item) => collection.itemIds.includes(item.id))
              .slice(0, 4);

            return (
              <button
                key={collection.id}
                onClick={() => setActiveCollection(collection)}
                className="rounded-2xl border overflow-hidden text-left transition-all hover:shadow-md"
                style={{ backgroundColor: "#faf8f5", borderColor: "#e8e0d5" }}
              >
                {/* Preview — 2x2 grid of thumbnails */}
                {previewItems.length > 0 ? (
                  <div className="grid grid-cols-2 gap-0.5 w-full mb-0"
                    style={{ backgroundColor: "#e8e0d5" }}>
                    {previewItems.map((item) => (
                      <div key={item.id} className="aspect-square overflow-hidden">
                        <img
                          src={item.imageUrl}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                    {/* Fill empty slots so grid stays 2x2 */}
                    {Array.from({ length: Math.max(0, 4 - previewItems.length) }).map((_, i) => (
                      <div key={`empty-${i}`} className="aspect-square"
                        style={{ backgroundColor: "#f0ece5" }} />
                    ))}
                  </div>
                ) : (
                  <div className="w-full aspect-video flex items-center justify-center"
                    style={{ backgroundColor: "#f0ece5" }}>
                    <span className="text-2xl">🧳</span>
                  </div>
                )}

                <div className="p-4">
                  <p className="font-medium text-sm" style={{ color: "#3d3028" }}>{collection.name}</p>
                  {collection.description && (
                    <p className="text-xs mt-0.5 truncate" style={{ color: "#9c8878" }}>{collection.description}</p>
                  )}
                  <p className="text-xs mt-2" style={{ color: "#c4b49e" }}>
                    {collection.itemIds.length} {collection.itemIds.length === 1 ? "item" : "items"}
                    {(collection.outfitIds?.length || 0) > 0 && ` · ${collection.outfitIds.length} outfits`}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CollectionItem({ item, inCollection, onToggle }) {
  return (
    <div
      className="rounded-2xl overflow-hidden border relative group cursor-pointer transition-all hover:shadow-md"
      style={{
        borderColor: inCollection ? "#8b6f47" : "#e8e0d5",
        backgroundColor: "#faf8f5",
      }}
      onClick={onToggle}
    >
      <div className="aspect-square overflow-hidden" style={{ backgroundColor: "#ede8e1" }}>
        <img
          src={item.imageUrl}
          alt={`${item.tags.color} ${item.tags.type}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          style={{ opacity: inCollection ? 1 : 0.7 }}
        />
      </div>

      {/* Overlay button */}
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
        style={{ backgroundColor: "rgba(61,48,40,0.4)" }}>
        <span className="text-white text-sm font-medium px-3 py-1.5 rounded-full"
          style={{ backgroundColor: inCollection ? "#b87171" : "#6b7c5c" }}>
          {inCollection ? "Remove" : "Add"}
        </span>
      </div>

      <div className="p-2.5">
        <p className="text-xs capitalize truncate" style={{ color: "#3d3028" }}>
          {item.tags.color} {item.tags.type}
        </p>
      </div>
    </div>
  );
}
