import { useState } from "react";

export default function MatchHistory({ history, wardrobeItems }) {
  if (history.length === 0) {
    return (
      <div className="text-center py-24">
        <p className="text-5xl mb-4">🪞</p>
        <p className="text-sm" style={{ color: "#9c8878" }}>
          No matches yet — try the Outfit Matcher on the Wardrobe tab!
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-4xl font-medium mb-2" style={{ color: "#3d3028" }}>Outfit Matches</h2>
      <p className="text-sm mb-8" style={{ color: "#9c8878" }}>
        {history.length} {history.length === 1 ? "session" : "sessions"} — newest first
      </p>

      <div className="flex flex-col gap-6">
        {history.map((match, i) => (
          <MatchCard
            key={i}
            match={match}
            wardrobeItems={wardrobeItems}
            index={history.length - i}
          />
        ))}
      </div>
    </div>
  );
}

function MatchCard({ match, wardrobeItems, index }) {
  const date = new Date(match.date).toLocaleDateString("en-US", {
    month: "long", day: "numeric", hour: "2-digit", minute: "2-digit"
  });

  return (
    <div className="rounded-2xl overflow-hidden border"
      style={{ backgroundColor: "#faf8f5", borderColor: "#e8e0d5" }}>

      {/* Card header */}
      <div className="px-6 py-3 flex items-center justify-between border-b"
        style={{ borderColor: "#e8e0d5" }}>
        <span className="text-xs font-medium px-3 py-1 rounded-full"
          style={{ backgroundColor: "#f0ece5", color: "#8b6f47" }}>
          Session #{index}
        </span>
        <span className="text-xs" style={{ color: "#9c8878" }}>{date}</span>
      </div>

      <div className="flex flex-col sm:flex-row">
        {/* Inspo photo */}
        <div className="sm:w-52 shrink-0">
          <div className="relative h-52 sm:h-full" style={{ backgroundColor: "#ede8e1" }}>
            <img
              src={match.inspirationPreview}
              alt="Inspiration"
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-3 left-3 text-xs px-2.5 py-1 rounded-full font-medium"
              style={{ backgroundColor: "#3d3028", color: "#f7f4ef" }}>
              Inspo
            </span>
          </div>
        </div>

        {/* Suggestions + missing pieces */}
        <div className="flex-1 p-6 flex flex-col gap-4">
          {match.suggestions.length === 0 ? (
            <p className="text-sm italic" style={{ color: "#9c8878" }}>
              No matches found — try adding more items to your wardrobe!
            </p>
          ) : (
            match.suggestions.map((s, i) => (
              <SuggestionCard key={i} suggestion={s} wardrobeItems={wardrobeItems} />
            ))
          )}

          {/* Missing pieces section */}
          {match.missingPieces && match.missingPieces.length > 0 && (
            <div className="mt-2">
              <p className="text-xs font-medium uppercase tracking-wider mb-3"
                style={{ color: "#8b6f47" }}>
                What else would look good
              </p>
              <div className="flex flex-col gap-3">
                {match.missingPieces.map((piece, i) => (
                  <MissingPieceCard key={i} piece={piece} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MissingPieceCard({ piece }) {
  const query = encodeURIComponent(piece.searchTerms);

  return (
    <div className="rounded-xl p-4 border" style={{ borderColor: "#e8e0d5", backgroundColor: "#fdf9f5" }}>
      <p className="text-sm mb-1" style={{ color: "#3d3028" }}>✦ {piece.description}</p>
      <p className="text-xs mb-3" style={{ color: "#9c8878" }}>
        Search: <span className="italic">"{piece.searchTerms}"</span>
      </p>

      {/* Secondhand shop links */}
      <div className="flex gap-2 flex-wrap">
        <ShopLink
          name="ThredUp"
          url={`https://www.thredup.com/products?search_text=${query}`}
          color="#6b7c5c"
        />
        <ShopLink
          name="Vinted"
          url={`https://www.vinted.com/catalog?search_text=${query}`}
          color="#8b6f47"
        />
        <ShopLink
          name="Depop"
          url={`https://www.depop.com/search/?q=${query}`}
          color="#3d3028"
        />
      </div>
    </div>
  );
}

function MissingTile({ missing, isActive, onToggle }) {
  // Split "boho-style cardigan or lace-trimmed cardigan" into individual terms
  const terms = missing.split(/\s+or\s+/i).map((t) => t.trim());
  const [selectedTerm, setSelectedTerm] = useState(terms[0]);
  const query = encodeURIComponent(selectedTerm);

  return (
    <div className="flex gap-3 items-start">
      {/* The ? tile */}
      <div className="flex flex-col items-center gap-1">
        <button
          onClick={onToggle}
          className="w-16 h-16 rounded-xl border-2 border-dashed flex items-center justify-center transition-all"
          style={{
            borderColor: isActive ? "#8b6f47" : "#c4b49e",
            backgroundColor: isActive ? "#fdf0e8" : "#fdf9f5",
          }}
        >
          <span className="text-xl">?</span>
        </button>
        <span className="text-xs px-1.5 py-0.5 rounded-full"
          style={{ backgroundColor: "#c4b49e", color: "white", fontSize: "9px" }}>
          missing
        </span>
      </div>

      {/* Info panel */}
      {isActive && (
        <div className="rounded-xl p-3 border max-w-xs"
          style={{ backgroundColor: "#fdf9f5", borderColor: "#e8d5c0" }}>
          <p className="text-xs mb-2" style={{ color: "#9c8878" }}>
            Search for:
          </p>

          {/* Clickable term chips — pick one to search */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {terms.map((term) => (
              <button
                key={term}
                onClick={() => setSelectedTerm(term)}
                className="text-xs px-2.5 py-1 rounded-full border transition-all"
                style={{
                  backgroundColor: selectedTerm === term ? "#3d3028" : "white",
                  color: selectedTerm === term ? "white" : "#3d3028",
                  borderColor: selectedTerm === term ? "#3d3028" : "#e8e0d5",
                }}
              >
                {term}
              </button>
            ))}
          </div>

          <p className="text-xs mb-2" style={{ color: "#9c8878" }}>Find secondhand on:</p>
          <div className="flex flex-col gap-1.5">
            <ShopLink name="Depop" url={`https://www.depop.com/search/?q=${query}`} color="#ff2d55" />
            <ShopLink name="ThredUp" url={`https://www.thredup.com/products?search_text=${query}`} color="#6b7c5c" />
            <ShopLink name="Vinted" url={`https://www.vinted.com/catalog?search_text=${query}`} color="#8b6f47" />
          </div>
        </div>
      )}
    </div>
  );
}

function ShopLink({ name, url, color }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-between text-xs px-3 py-2 rounded-lg font-medium transition-opacity hover:opacity-80"
      style={{ backgroundColor: color, color: "white" }}
    >
      <span>{name}</span>
      <span>→</span>
    </a>
  );
}

function SuggestionCard({ suggestion, wardrobeItems }) {
  const [activeMissing, setActiveMissing] = useState(null); // which missing item is clicked

  const matchedItems = suggestion.itemIds
    .map((id) => wardrobeItems.find((item) => item.id === id))
    .filter(Boolean);

  const missingInOutfit = suggestion.missingItems || [];

  return (
    <div className="rounded-xl p-4 border" style={{ borderColor: "#e8e0d5" }}>
      <p className="font-medium mb-1" style={{ color: "#3d3028" }}>{suggestion.name}</p>
      <p className="text-xs mb-3" style={{ color: "#9c8878" }}>{suggestion.reasoning}</p>

      <div className="flex gap-3 flex-wrap items-start">
        {/* Wardrobe items you own */}
        {matchedItems.map((item) => (
          <div key={item.id} className="flex flex-col items-center gap-1">
            <img
              src={item.imageUrl}
              alt={`${item.tags.color} ${item.tags.type}`}
              className="w-16 h-16 object-cover rounded-xl border"
              style={{ borderColor: "#e8e0d5" }}
            />
            <span className="text-xs px-1.5 py-0.5 rounded-full"
              style={{ backgroundColor: "#6b7c5c", color: "white", fontSize: "9px" }}>
              ✓ owned
            </span>
          </div>
        ))}

        {/* Missing item placeholders — click to reveal info */}
        {missingInOutfit.map((missing, i) => (
          <MissingTile key={i} missing={missing} isActive={activeMissing === i}
            onToggle={() => setActiveMissing(activeMissing === i ? null : i)} />
        ))}
      </div>
    </div>
  );
}
