
async function getAstronomyPicture(req, res) {
  try {
    const apiKey = process.env.NASA_API_KEY || "DEMO_KEY";

    const url = new URL(
      "https://api.nasa.gov/planetary/apod"
    );

    url.searchParams.set("api_key", apiKey);
    url.searchParams.set("thumbs", "true");

    const response = await fetch(url, {
      signal: AbortSignal.timeout(15000)
    });

    if (!response.ok) {
      throw new Error("NASA APOD request failed");
    }

    const data = await response.json();

    res.json({
      success: true,
      data
    });

  } catch (error) {
    res.status(502).json({
      success: false,
      message: "NASA APOD is currently unavailable"
    });
  }
}

// NASA Image Library

async function searchNASAImages(req, res) {
  try {
    const query =
      typeof req.query.q === "string"
        ? req.query.q.trim().slice(0, 100) || "galaxy"
        : "galaxy";

    const page = Math.max(
      1,
      Math.min(1000, parseInt(req.query.page, 10) || 1)
    );

    const url = new URL(
      "https://images-api.nasa.gov/search"
    );

    url.searchParams.set("q", query);
    url.searchParams.set("media_type", "image");
    url.searchParams.set("page_size", "12");
    url.searchParams.set("page", String(page));

    const response = await fetch(url, {
      signal: AbortSignal.timeout(20000)
    });

    if (!response.ok) {
      throw new Error(`NASA HTTP ${response.status}`);
    }

    const result = await response.json();

    const images = (result.collection?.items || [])
      .map((item) => {
        const data = item.data?.[0];

        const image =
          item.links?.find(
            (link) => link.rel === "preview"
          )?.href ||
          item.links?.[0]?.href;

        if (!data || !image) return null;

        return {
          id: data.nasa_id,
          title: data.title,
          description: data.description || "",
          date: data.date_created,
          center: data.center,
          credit: data.secondary_creator || "NASA",
          image
        };
      })
      .filter(Boolean);

    res.json({
      success: true,
      query,
      page,
      total: result.collection?.metadata?.total_hits || 0,
      data: images
    });

  } catch (error) {
    console.error(
      "NASA Image Library:",
      error.name,
      error.cause?.code || error.message
    );

    res.status(502).json({
      success: false,
      message: "Unable to load NASA images. Please try again."
    });
  }
}

module.exports = {
  getAstronomyPicture,
  searchNASAImages
};
