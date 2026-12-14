const { getDB } = require("../config/db");

async function getCelestialObjects(req, res) {
  try {
    const db = getDB();

    const collection = db.collection("celestialObjects");

    const page = Math.max(
      1, parseInt(req.query.page) || 1
    );

    const limit = Math.min(
      100, Math.max(1, parseInt(req.query.limit) || 20)
    );

    const skip = (page - 1) * limit;

    const filter = {};

    if (typeof req.query.type === "string" && req.query.type) {
      filter.type = req.query.type;
    }

    if (typeof req.query.search === "string" && req.query.search) {

      const search = req.query.search
        .slice(0, 100)
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.name = {
        $regex: search,
        $options: "i"
      };
    }

    const total = await collection.countDocuments(filter);

    const objects = await collection
      .find(filter)
      .project({
        name: 1,
        type: 1,
        distance: 1,
        temperature: 1,
        discoveredYear: 1,
        galaxy: 1,
        isSynthetic: 1
      })
      .sort({ name: 1, _id: 1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    res.json({
      success: true,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      data: objects
    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch celestial objects"
    });
  }
}

module.exports = { getCelestialObjects };
