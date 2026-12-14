const express = require("express");

const {
  getMissions,
  reserveMission,
  getMyReservations
} = require("../controllers/missionController");

const {
  authenticate
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getMissions);

router.get(
  "/my-reservations",
  authenticate,
  getMyReservations
);

router.post(
  "/:missionId/reserve",
  authenticate,
  reserveMission
);

module.exports = router;