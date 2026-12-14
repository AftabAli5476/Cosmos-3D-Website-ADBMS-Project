const { getDB } = require("../config/db");

async function getAdminDashboard(req, res) {
  try {
    const db = getDB();

    // Total database records

    const totalUsers = await db
      .collection("users")
      .countDocuments();

    const totalObjects = await db
      .collection("celestialObjects")
      .countDocuments();

    const totalMissions = await db
      .collection("missions")
      .countDocuments();

    const totalReservations = await db
      .collection("reservations")
      .countDocuments();

    // Group celestial objects by type

    const objectsByType = await db
      .collection("celestialObjects")
      .aggregate([
        {
          $match: { isSynthetic: true }
        },
        {
          $group: {
            _id: "$type",
            total: { $sum: 1 }
          }
        },
        {
          $sort: { total: -1 }
        }
      ])
      .toArray();

    // Most popular missions

    const popularMissions = await db
      .collection("reservations")
      .aggregate([
        {
          $match: { status: "confirmed" }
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
            title: "$mission.title",
            destination: "$mission.destination",
            totalBookings: 1
          }
        },
        {
          $sort: { totalBookings: -1 }
        }
      ])
      .toArray();

    res.json({
      success: true,
      statistics: {
        totalUsers,
        totalObjects,
        totalMissions,
        totalReservations
      },
      objectsByType,
      popularMissions
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to load dashboard"
    });
  }
}

module.exports = { getAdminDashboard };