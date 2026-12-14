const express = require("express");

const {
  getCelestialObjects
} = require("../controllers/celestialController");

const router = express.Router();

router.get("/", getCelestialObjects);

module.exports = router;
