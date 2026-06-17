import { useState } from "react";

export default function UploadForm({ onNewItem }) {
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

      const res = await fetch("/api/wardrobe", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");

      const newItem = await res.json();
      onNewItem(newItem);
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
        id="image-upload"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <label
        htmlFor="image-upload"
        className="block w-full h-40 border-2 border-dashed rounded-xl
                   flex items-center justify-center cursor-pointer transition-colors overflow-hidden mb-3"
        style={{ borderColor: "#d6cec4", backgroundColor: "#f0ece5" }}
        onMouseEnter={e => e.currentTarget.style.borderColor = "#8b6f47"}
        onMouseLeave={e => e.currentTarget.style.borderColor = "#d6cec4"}
      >
        {preview ? (
          <img src={preview} alt="Preview" className="h-full w-full object-cover rounded-xl" />
        ) : (
          <div className="text-center">
            <p className="text-2xl mb-1">📷</p>
            <p className="text-xs" style={{ color: "#9c8878" }}>Click to select a photo</p>
          </div>
        )}
      </label>

      {error && <p className="text-xs mb-3" style={{ color: "#b87171" }}>{error}</p>}

      <button
        type="submit"
        disabled={!file || uploading}
        className="w-full py-2.5 px-4 rounded-xl text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        style={{ backgroundColor: "#3d3028", color: "white" }}
      >
        {uploading ? "Analysing with AI..." : "Upload & Tag"}
      </button>
    </form>
  );
}
