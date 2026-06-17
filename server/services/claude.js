const Anthropic = require("@anthropic-ai/sdk");
const fs = require("fs");
const path = require("path");

// Initialize the Anthropic client once — it reads ANTHROPIC_API_KEY from process.env
// dotenv in index.js has already loaded .env by the time this runs
const anthropic = new Anthropic();

/**
 * Sends a clothing image to Claude Vision and returns structured tags.
 * @param {string} imagePath - Absolute path to the image file on disk
 * @returns {Promise<{type: string, color: string, pattern: string, season: string}>}
 */
async function tagClothingItem(imagePath) {
  // Read the image file and convert it to base64
  // Claude's vision API accepts images as base64-encoded strings
  const imageData = fs.readFileSync(imagePath);
  const base64Image = imageData.toString("base64");

  // Determine the MIME type from the file extension (e.g. "image/jpeg")
  const ext = path.extname(imagePath).toLowerCase().slice(1);
  const mimeType = ext === "jpg" ? "image/jpeg" : `image/${ext}`;

  const response = await anthropic.messages.create({
    model: "claude-haiku-4-5", // Haiku is fast and cheap — perfect for tagging
    max_tokens: 256,           // Tags are short, we don't need a large response
    messages: [
      {
        role: "user",
        content: [
          {
            // This tells Claude we're sending an image
            type: "image",
            source: {
              type: "base64",
              media_type: mimeType,
              data: base64Image,
            },
          },
          {
            type: "text",
            // We ask for JSON so we can reliably parse the response in code.
            // Unstructured responses like "This is a blue jacket" are hard to work with.
            text: `Analyze this clothing item in detail and respond with ONLY a JSON object (no extra text) in this exact format:
{
  "type": "one of: top, bottom, dress, outerwear, shoes, accessory",
  "color": "specific color(s), e.g. dusty rose, forest green, off-white, camel",
  "pattern": "one of: solid, striped, plaid, floral, graphic, animal print, tie-dye, abstract, other",
  "season": "one of: spring, summer, fall, winter, all-season",
  "style": "one of: casual, formal, streetwear, bohemian, minimalist, preppy, athleisure, vintage, business casual",
  "material": "best guess at fabric, e.g. cotton, denim, silk, linen, knit, leather, polyester, wool",
  "fit": "one of: oversized, relaxed, regular, slim, fitted, cropped, flowy",
  "occasion": "one of: everyday, work, going out, athletic, beach, formal event, loungewear",
  "destination": "one of: city, beach, mountains, tropical, countryside, formal venue, gym, home"
}`,
          },
        ],
      },
    ],
  });

  // response.content[0].text is the raw string Claude returned
  // Claude sometimes wraps its response in markdown code fences (```json ... ```)
  // so we strip those out before parsing to get clean JSON
  const rawText = response.content[0].text.trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "");
  const tags = JSON.parse(rawText);
  return tags;
}

/**
 * Compares an inspiration image against the user's wardrobe and suggests outfits.
 * @param {string} inspirationImagePath - Absolute path to the inspiration image
 * @param {Array} wardrobeItems - The in-memory wardrobe array from the route
 * @returns {Promise<Array<{name: string, items: number[], reasoning: string}>>}
 */
async function matchOutfits(inspirationImagePath, wardrobeItems) {
  // Convert the inspiration image to base64, same as we did for tagging
  const imageData = fs.readFileSync(inspirationImagePath);
  const base64Image = imageData.toString("base64");
  const ext = path.extname(inspirationImagePath).toLowerCase().slice(1);
  const mimeType = ext === "jpg" ? "image/jpeg" : `image/${ext}`;

  // Build a plain-text summary of the wardrobe for Claude to read.
  // We pass the ID of each item so Claude can reference specific pieces in its suggestions.
  // Sending full images of every wardrobe item would be slow and expensive —
  // the tags we already extracted are enough for Claude to reason about matches.
  const wardrobeSummary = wardrobeItems
    .map((item) =>
      `ID ${item.id}: ${item.tags.color} ${item.tags.type}, ${item.tags.pattern} pattern, ${item.tags.season}`
    )
    .join("\n");

  const response = await anthropic.messages.create({
    model: "claude-haiku-4-5",
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: { type: "base64", media_type: mimeType, data: base64Image },
          },
          {
            type: "text",
            text: `This is a fashion inspiration image. Analyze its style, color palette, and vibe.

Here are the items in the user's wardrobe:
${wardrobeSummary}

Respond with ONLY a JSON object (no extra text) in this exact format:
{
  "outfits": [
    {
      "name": "short outfit name",
      "itemIds": [only IDs from the wardrobe list above — never invent IDs],
      "reasoning": "1-2 sentences explaining why this matches the inspiration",
      "missingItems": ["short description of any item needed to complete this outfit that isn't in the wardrobe, e.g. 'light wash denim shorts'"]
    }
  ],
  "missingPieces": [
    {
      "description": "concise description of a piece that would complete the look but isn't in the wardrobe",
      "searchTerms": "2-4 keyword search terms to find this item on secondhand sites"
    }
  ]
}

Rules:
- outfits must ONLY use item IDs from the wardrobe list. Never reference an item that isn't listed.
- If the wardrobe has enough for a full outfit, missingPieces can be empty [].
- If the wardrobe is missing key pieces to complete the look, list them in missingPieces with specific search terms.
- Suggest 1-3 outfits and 0-3 missing pieces.`,
          },
        ],
      },
    ],
  });

  const rawText = response.content[0].text.trim();

  // Extract the JSON object — find everything between the first { and last }
  // This is more robust than stripping markdown fences, handles any extra text Claude adds
  const jsonMatch = rawText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Claude did not return a valid JSON object");

  const result = JSON.parse(jsonMatch[0]);
  const suggestions = result.outfits || [];
  const missingPieces = result.missingPieces || [];
  // Return both outfits and missing pieces so the frontend can display both
  return { suggestions, missingPieces };
}

module.exports = { tagClothingItem, matchOutfits };
