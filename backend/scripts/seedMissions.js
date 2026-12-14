require("dotenv").config();

const { connectDB, getClient } = require("../config/db");

async function seedMissions() {
  try {
    const db = await connectDB();

    const collection = db.collection("missions");

    const missions = [
      {
        title: "Journey to Mars",
        destination: "Mars",
        availableSeats: 20,
        totalSeats: 20,
        duration: "45 minutes",
        image: "/textures/mars.jpg"
      },
      {
        title: "Jupiter Expedition",
        destination: "Jupiter",
        availableSeats: 15,
        totalSeats: 15,
        duration: "60 minutes",
        image: "/textures/jupiter.jpg"
      },
      {
        title: "Saturn Ring Tour",
        destination: "Saturn",
        availableSeats: 12,
        totalSeats: 12,
        duration: "40 minutes",
        image: "/textures/saturn.jpg"
      },
      {
        title: "Neptune Discovery",
        destination: "Neptune",
        availableSeats: 10,
        totalSeats: 10,
        duration: "50 minutes",
        image: "/textures/neptune.jpg"
      }
    ];

    for (const mission of missions) {
      await collection.updateOne(
        { title: mission.title },
        {
          $setOnInsert: {
            ...mission,
            createdAt: new Date()
          }
        },
        { upsert: true }
      );
    }

    console.log("Space missions seeded successfully!");

  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;

  } finally {
    if (getClient()) {
      await getClient().close();
    }
  }
}

seedMissions();