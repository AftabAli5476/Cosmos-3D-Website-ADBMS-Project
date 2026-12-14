const { ObjectId } = require("mongodb");
const { getDB, getClient } = require("../config/db");

// Get all missions

async function getMissions(req, res) {
  try {
    const missions = await getDB()
      .collection("missions")
      .find()
      .toArray();

    res.json({
      success: true,
      data: missions
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch missions"
    });
  }
}

// Reserve a mission using transaction

async function reserveMission(req, res) {

  const { missionId } = req.params;

  if (!ObjectId.isValid(missionId)) {
    return res.status(400).json({
      message: "Invalid mission ID"
    });
  }

  const db = getDB();
  const session = getClient().startSession();

  try {

    await session.withTransaction(async () => {

      const missionObjectId = new ObjectId(missionId);

      // Operation 1: Decrease available seats

      const result = await db.collection("missions")
        .updateOne(
          {
            _id: missionObjectId,
            availableSeats: { $gt: 0 }
          },
          {
            $inc: { availableSeats: -1 }
          },
          { session }
        );

      if (result.modifiedCount !== 1) {
        const error = new Error(
          "Mission unavailable or fully booked"
        );
        error.status = 409;
        throw error;
      }

      // Operation 2: Create reservation

      await db.collection("reservations").insertOne(
        {
          userId: req.user._id,
          missionId: missionObjectId,
          status: "confirmed",
          createdAt: new Date()
        },
        { session }
      );

    });

    res.status(201).json({
      success: true,
      message: "Mission reserved successfully"
    });

  } catch (error) {

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already reserved this mission"
      });
    }

    res.status(error.status || 500).json({
      success: false,
      message: error.status
        ? error.message
        : "Reservation failed"
    });

  } finally {
    await session.endSession();
  }
}

// Get user's reservations

async function getMyReservations(req, res) {
  try {

    const reservations = await getDB()
      .collection("reservations")
      .find({ userId: req.user._id })
      .toArray();

    res.json({
      success: true,
      data: reservations
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch reservations"
    });
  }
}

module.exports = {
  getMissions,
  reserveMission,
  getMyReservations
};