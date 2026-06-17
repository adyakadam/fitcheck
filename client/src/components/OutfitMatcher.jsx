import { useState } from "react";

export default function OutfitMatcher({ onNewMatch }) {
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  function handleFileChange(e) {
    const selected = e.target.files[0];
    if (!selected) return;
    setFile(selected);
    setError(null);
    setPreview(URL.createObjectURL(selected));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/outfits/match", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");

      const { suggestions, missingPieces, inspirationUrl } = await res.json();
      // Use the server URL (not the local blob) so the image persists after reload
      onNewMatch(inspirationUrl, suggestions, missingPieces);

      setFile(null);
      setPreview(null);
    } catch (err) {
      setError("Something went wrong. Please try again.");
      console.error(err);
    } finally {
      setUploading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <input
        type="file"
        id="inspo-upload"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <label
        htmlFor="inspo-upload"
        className="block w-full h-36 border-2 border-dashed rounded-xl
                   flex items-center justify-center cursor-pointer transition-colors overflow-hidden mb-3"
        style={{ borderColor: "#d6cec4", backgroundColor: "#f0ece5" }}
        onMouseEnter={e => e.currentTarget.style.borderColor = "#6b7c5c"}
        onMouseLeave={e => e.currentTarget.style.borderColor = "#d6cec4"}
      >
        {preview ? (
          <img src={preview} alt="Inspiration" className="h-full w-full object-cover rounded-xl" />
        ) : (
          <div className="text-center">
            <p className="text-2xl mb-1">🖼️</p>
            <p className="text-xs" style={{ color: "#9c8878" }}>Upload inspiration photo</p>
          </div>
        )}
      </label>

      {error && <p className="text-xs mb-3" style={{ color: "#b87171" }}>{error}</p>}

      <button
        type="submit"
        disabled={!file || uploading}
        className="w-full py-2.5 px-4 rounded-xl text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        style={{ backgroundColor: "#6b7c5c", color: "white" }}
      >
        {uploading ? "Finding outfits..." : "Match Outfits"}
      </button>
    </form>
  );
}
