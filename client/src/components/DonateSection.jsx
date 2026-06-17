export default function DonateSection({ items, onRemove, onReclaim }) {
  if (items.length === 0) {
    return (
      <div className="text-center py-24">
        <p className="text-5xl mb-4">🌿</p>
        <p className="text-sm mb-1" style={{ color: "#9c8878" }}>No items marked for donation yet.</p>
        <p className="text-sm" style={{ color: "#9c8878" }}>
          Hover over a wardrobe item and click ♻️ to move it here.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Hero banner */}
      <div className="rounded-2xl p-8 mb-8 text-white" style={{ backgroundColor: "#3d3028" }}>
        <h2 className="text-4xl font-medium mb-2" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
          Give Back ♻️
        </h2>
        <p className="text-sm mb-6 max-w-xl" style={{ color: "#c4b49e" }}>
          Fashion is one of the world's largest polluters. Donating instead of discarding
          keeps clothes in circulation and out of landfill. Every item you pass on
          is a small act of care for the planet.
        </p>
        <div className="flex gap-10">
          <Stat value={items.length} label="items ready to donate" />
          <Stat value={`~${items.length * 2}kg`} label="CO₂ saved by donating" />
          <Stat value={`~${items.length * 3}L`} label="water saved vs buying new" />
        </div>
      </div>

      {/* Where to donate */}
      <h3 className="text-2xl font-medium mb-4" style={{ color: "#3d3028" }}>Where to donate</h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <DonateResource emoji="📦" name="ThredUp" description="Mail in your clothes, they sell them for you" url="https://www.thredup.com/cleanout" />
        <DonateResource emoji="👗" name="Poshmark" description="Sell or give directly to buyers" url="https://poshmark.com" />
        <DonateResource emoji="🏠" name="Goodwill" description="Find a drop-off location near you" url="https://www.goodwill.org/donate-stuff" />
      </div>

      {/* Donation pile */}
      <h3 className="text-2xl font-medium mb-4" style={{ color: "#3d3028" }}>Your donation pile</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {items.map((item) => (
          <DonateItem key={item.id} item={item} onRemove={onRemove} onReclaim={onReclaim} />
        ))}
      </div>
    </div>
  );
}

function Stat({ value, label }) {
  return (
    <div>
      <p className="text-3xl font-semibold" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{value}</p>
      <p className="text-xs mt-0.5" style={{ color: "#9c8878" }}>{label}</p>
    </div>
  );
}

function DonateItem({ item, onRemove, onReclaim }) {
  return (
    <div className="rounded-2xl overflow-hidden border" style={{ backgroundColor: "#faf8f5", borderColor: "#e8e0d5" }}>
      <div className="aspect-square overflow-hidden relative" style={{ backgroundColor: "#ede8e1" }}>
        <img
          src={item.imageUrl}
          alt={`${item.tags.color} ${item.tags.type}`}
          className="w-full h-full object-cover opacity-85"
        />
        <span className="absolute top-2 left-2 text-xs px-2 py-0.5 rounded-full"
          style={{ backgroundColor: "#6b7c5c", color: "white" }}>
          Donating
        </span>
      </div>

      <div className="p-3">
        <p className="text-xs font-medium capitalize mb-3" style={{ color: "#3d3028" }}>
          {item.tags.color} {item.tags.type}
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => onReclaim(item.id)}
            className="flex-1 text-xs py-1.5 rounded-lg border transition-colors hover:opacity-80"
            style={{ backgroundColor: "#f0ece5", color: "#8b6f47", borderColor: "#e8e0d5" }}
          >
            Keep
          </button>
          <button
            onClick={() => onRemove(item.id)}
            className="flex-1 text-xs py-1.5 rounded-lg border transition-colors hover:opacity-80"
            style={{ backgroundColor: "#fdf0f0", color: "#b87171", borderColor: "#f5d6d6" }}
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}

function DonateResource({ emoji, name, description, url }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer"
      className="flex gap-4 items-start p-5 rounded-2xl border transition-all hover:shadow-md"
      style={{ backgroundColor: "#faf8f5", borderColor: "#e8e0d5" }}>
      <span className="text-2xl">{emoji}</span>
      <div>
        <p className="font-medium text-sm" style={{ color: "#3d3028" }}>{name}</p>
        <p className="text-xs mt-0.5" style={{ color: "#9c8878" }}>{description}</p>
      </div>
    </a>
  );
}
