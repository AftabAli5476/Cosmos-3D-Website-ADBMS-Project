require("dotenv").config();

const { connectDB, getClient } = require("../config/db");

async function seedDatabase() {
  try {
    const db = await connectDB();

    const collection = db.collection("celestialObjects");

    const existing = await collection.countDocuments({
      isSynthetic: true
    });

    if (existing > 0) {
      console.log("Synthetic records already exist:", existing);
      return;
    }

    const types = [
      "Star",
      "Planet",
      "Galaxy",
      "Nebula",
      "Asteroid",
      "Comet"
    ];

    const objects = [];

    for (let i = 1; i <= 10000; i++) {

      const type = types[i % types.length];

      objects.push({
        name: `${type}-${i}`,
        type: type,

        distance: Number(
          (Math.random() * 100000).toFixed(2)
        ),

        temperature: Math.floor(
          Math.random() * 15000
        ),

        discoveredYear: 1900 + Math.floor(
          Math.random() * 127
        ),

        galaxy: "Simulated Galaxy",

        isSynthetic: true,

        createdAt: new Date()
      });
    }

    const result = await collection.insertMany(objects);

    console.log("Seeding completed successfully!");
    console.log("Inserted records:", result.insertedCount);

    const total = await collection.countDocuments();

    console.log("Total records:", total);

  } catch (error) {

    console.error("Seeding failed:", error.message);
    process.exitCode = 1;

  } finally {

    if (getClient()) {
      await getClient().close();
    }
  }
}

seedDatabase();