require("dotenv").config();

const { connectDB, getClient } = require("../config/db");

async function testLookup() {
  try {
    const db = await connectDB();

    const results = await db
      .collection("reservations")
      .aggregate([
        {
          $match: {
            status: "confirmed"
          }
        },
        {
          $group: {
            _id: "$missionId",
            totalBookings: { $sum: 1 }
          }
        },
        {
          $lookup: {
            from: "missions",
            localField: "_id",
            foreignField: "_id",
            as: "mission"
          }
        },
        {
          $unwind: "$mission"
        },
        {
          $project: {
            _id: 0,
            mission: "$mission.title",
            destination: "$mission.destination",
            totalBookings: 1
          }
        },
        {
          $sort: {
            totalBookings: -1
          }
        }
      ])
      .toArray();

    console.log("\n--- POPULAR MISSIONS REPORT ---");

    console.table(results);

    if (results.length > 0) {
      console.log("LOOKUP TEST PASSED");
    } else {
      console.log("No matching reservations found.");
    }

  } catch (error) {
    console.log("LOOKUP TEST FAILED");
    console.log(error.message);
  } finally {
    await getClient()?.close();
  }
}

testLookup();