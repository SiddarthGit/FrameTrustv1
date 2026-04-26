import "dotenv/config";

const API_USER = process.env.SIGHTENGINE_API_USER;
const API_SECRET = process.env.SIGHTENGINE_API_SECRET;

// Returns true if deepfake, false if real, null on API error
const checkDeepfake = async (imageUrl) => {
  try {
    const params = new URLSearchParams({
      url: imageUrl,
      models: "deepfake",
      api_user: API_USER,
      api_secret: API_SECRET,
    });

    const response = await fetch(
      `https://api.sightengine.com/1.0/check.json?${params}`
    );
    const data = await response.json();

    if (data.status !== "success") {
      console.error("Sightengine error:", data);
      return null;
    }

    const score = data.type.deepfake;
    console.log(`[Sightengine] deepfake score: ${score} → ${score > 0.5 ? "FAKE" : "REAL"}`);
    return score > 0.5;
  } catch (error) {
    console.error("Sightengine request failed:", error.message);
    return null;
  }
};

export default checkDeepfake;
