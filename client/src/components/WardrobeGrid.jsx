const seasonEmoji = { spring: "🌸", summer: "☀️", fall: "🍂", winter: "❄️", "all-season": "✨" };

const destinationEmoji = {
  city: "🏙️", beach: "🏖️", mountains: "⛰️", tropical: "🌴",
  countryside: "🌾", "formal venue": "🎭", gym: "🏋️", home: "🏠"
};

function WardrobeItem({ item, onDelete, onDonate }) {
  return (
    <div className="rounded-2xl overflow-hidden group relative transition-all hover:shadow-lg border"
      style={{ backgroundColor: "#faf8f5", borderColor: "#e8e0d5" }}>

      {/* Action buttons on hover */}
      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <button
          onClick={() => onDonate(item.id)}
          title="Move to donate pile"
          className="rounded-full w-7 h-7 flex items-center justify-center shadow-sm text-sm hover:scale-110 transition-transform"
          style={{ backgroundColor: "white" }}
        >
          ♻️
        </button>
        <button
          onClick={() => onDelete(item.id)}
          title="Remove item"
          className="rounded-full w-7 h-7 flex items-center justify-center shadow-sm text-sm hover:scale-110 transition-transform"
          style={{ backgroundColor: "white", color: "#b87171" }}
        >
          ✕
        </button>
      </div>

      {/* Photo */}
      <div className="aspect-square overflow-hidden" style={{ backgroundColor: "#ede8e1" }}>
        <img
          src={item.imageUrl}
          alt={`${item.tags.color} ${item.tags.type}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>

      {/* Info */}
      <div className="p-3">
        <p className="text-sm font-medium capitalize mb-2" style={{ color: "#3d3028" }}>
          {item.tags.color} {item.tags.type}
        </p>
        <div className="flex flex-wrap gap-1">
          {item.tags.pattern && <Tag label={item.tags.pattern} />}
          {item.tags.season && <Tag label={`${seasonEmoji[item.tags.season] ?? ""} ${item.tags.season}`} />}
          {item.tags.style && <Tag label={item.tags.style} />}
          {item.tags.material && <Tag label={item.tags.material} />}
          {item.tags.fit && <Tag label={item.tags.fit} />}
          {item.tags.occasion && <Tag label={item.tags.occasion} />}
          {item.tags.destination && (
            <Tag label={`${destinationEmoji[item.tags.destination] ?? ""} ${item.tags.destination}`} />
          )}
        </div>
      </div>
    </div>
  );
}

function Tag({ label }) {
  return (
    <span className="text-xs px-2 py-0.5 rounded-full capitalize border"
      style={{ backgroundColor: "#f0ece5", color: "#8b6f47", borderColor: "#e8e0d5" }}>
      {label}
    </span>
  );
}

// Renders items split into named groups based on a tag field
function GroupedGrid({ items, groupBy, onDelete, onDonate }) {
  // Build a map of { groupValue -> [items] }
  const groups = {};
  items.forEach((item) => {
    const key = item.tags[groupBy] || "Other";
    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
  });

  const sortedGroups = Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));

  return (
    <div className="flex flex-col gap-8">
      {sortedGroups.map(([groupName, groupItems]) => (
        <div key={groupName}>
          {/* Group header */}
          <div className="flex items-center gap-3 mb-4">
            <h3 className="text-xl font-medium capitalize" style={{ color: "#3d3028" }}>
              {destinationEmoji[groupName] ?? seasonEmoji[groupName] ?? ""} {groupName}
            </h3>
            <span className="text-xs px-2 py-0.5 rounded-full border"
              style={{ color: "#9c8878", borderColor: "#e8e0d5", backgroundColor: "#faf8f5" }}>
              {groupItems.length} {groupItems.length === 1 ? "item" : "items"}
            </span>
            <div className="flex-1 h-px" style={{ backgroundColor: "#e8e0d5" }} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {groupItems.map((item) => (
              <WardrobeItem key={item.id} item={item} onDelete={onDelete} onDonate={onDonate} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function WardrobeGrid({ items, onDelete, onDonate, groupBy }) {
  if (items.length === 0) {
    return (
      <div className="text-center py-24">
        <p className="text-5xl mb-4">🧺</p>
        <p className="text-sm" style={{ color: "#9c8878" }}>
          Your wardrobe is empty — add your first item!
        </p>
      </div>
    );
  }

  // If a groupBy is active, render grouped sections instead of a flat grid
  if (groupBy) {
    return <GroupedGrid items={items} groupBy={groupBy} onDelete={onDelete} onDonate={onDonate} />;
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
      {items.map((item) => (
        <WardrobeItem key={item.id} item={item} onDelete={onDelete} onDonate={onDonate} />
      ))}
    </div>
  );
}
