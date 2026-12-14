require("dotenv").config();

const { connectDB, getClient } = require("../config/db");

async function testConcurrency() {
  let collection;
  let missionId;

  try {
    const db = await connectDB();

    collection = db.collection("missions");

    // Create an isolated test mission

    const mission = await collection.insertOne({
      title: "Concurrency Test Mission",
      destination: "Mars",
      availableSeats: 1,
      totalSeats: 1
    });

    missionId = mission.insertedId;

    console.log("Initial Available Seats: 1");

    // Atomic reservation operation

    async function reserve(user) {
      const result = await collection.updateOne(
        {
          _id: missionId,
          availableSeats: { $gt: 0 }
        },
        {
          $inc: { availableSeats: -1 }
        }
      );

      if (result.modifiedCount === 1) {
        console.log(`${user}: Reservation Successful`);
      } else {
        console.log(`${user}: Reservation Rejected`);
      }

      return result.modifiedCount;
    }

    // Simultaneous requests

    const results = await Promise.all([
      reserve("User A"),
      reserve("User B")
    ]);

    const updatedMission = await collection.findOne({
      _id: missionId
    });

    console.log(
      "Final Available Seats:",
      updatedMission.availableSeats
    );

    if (
      results.reduce((a, b) => a + b, 0) === 1 &&
      updatedMission.availableSeats === 0
    ) {
      console.log("CONCURRENCY TEST PASSED");
    } else {
      console.log("CONCURRENCY TEST FAILED");
    }

  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;

  } finally {
    try {
      if (collection && missionId) {
        await collection.deleteOne({ _id: missionId });
      }
    } finally {
      if (getClient()) {
        await getClient().close();
      }
    }
  }
}

testConcurrency();