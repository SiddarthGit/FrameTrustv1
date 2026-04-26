import "dotenv/config";

// Calls our own ML detection model (FastAPI at DETECTION_MODEL_URL).
// Passes post_id + image_index so the model writes the result back to MongoDB directly.
// Returns true (deepfake) / false (real) / null (error or model unavailable).
const callDetectionModel = async (imageUrl, postId = null, imageIndex = null) => {
  const modelUrl = process.env.DETECTION_MODEL_URL;
  if (!modelUrl) {
    console.warn("[CustomDetector] DETECTION_MODEL_URL not set — skipping detection");
    return null;
  }

  try {
    const response = await fetch(`${modelUrl}/detect`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uri: imageUrl, post_id: postId, image_index: imageIndex }),
    });
    const data = await response.json();

    if (data.status !== "success") {
      console.error("[CustomDetector] API error:", data);
      return null;
    }

    const score = data.type.deepfake;
    console.log(`[CustomDetector] score: ${score} → ${score >= 0.5 ? "FAKE" : "REAL"}`);
    return score >= 0.5;
  } catch (error) {
    console.error("[CustomDetector] Request failed:", error.message);
    return null;
  }
};

export default callDetectionModel;
