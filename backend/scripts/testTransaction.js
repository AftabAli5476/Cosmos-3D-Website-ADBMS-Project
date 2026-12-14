require("dotenv").config();

const { connectDB, getClient } = require("../config/db");

async function testTransaction() {

  let session;
  let db;
  let missionId;

  try {

    db = await connectDB();

    const client = getClient();

    const mission = await db.collection("missions").insertOne({
      title: "Transaction Test Mission",
      destination: "Mars",
      availableSeats: 5,
      totalSeats: 5
    });

    missionId = mission.insertedId;

    console.log("Initial Available Seats: 5");

    session = client.startSession();

    try {

      await session.withTransaction(async () => {

        await db.collection("missions").updateOne(
          { _id: missionId },
          { $inc: { availableSeats: -1 } },
          { session }
        );

        const updated = await db.collection("missions").findOne(
          { _id: missionId },
          { session }
        );

        console.log(
          "Seats During Transaction:",
          updated.availableSeats
        );

        // Intentionally invalid reservation
        // MongoDB schema validation will reject it.

        await db.collection("reservations").insertOne(
          {
            missionId: missionId,
            status: "confirmed"
          },
          { session }
        );

      });

      console.log("ERROR: Transaction unexpectedly committed");

    } catch (error) {

      console.log("Transaction Failed");
      console.log("Error Code:", error.code);

    }

    const finalMission = await db.collection("missions").findOne({
      _id: missionId
    });

    const reservations = await db.collection("reservations")
      .countDocuments({ missionId });

    console.log("Final Available Seats:", finalMission.availableSeats);
    console.log("Reservations Created:", reservations);

    if (
      finalMission.availableSeats === 5 &&
      reservations === 0
    ) {
      console.log("ROLLBACK TEST PASSED");
    } else {
      console.log("ROLLBACK TEST FAILED");
    }

  } catch (error) {

    console.log("Test Error:", error.message);

  } finally {

    if (session) await session.endSession();

    if (db && missionId) {
      await db.collection("reservations").deleteMany({ missionId });
      await db.collection("missions").deleteOne({ _id: missionId });
    }

    if (getClient()) await getClient().close();

  }
}

testTransaction();