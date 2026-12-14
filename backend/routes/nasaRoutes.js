
const express = require("express");

const {
  getAstronomyPicture,
  searchNASAImages
} = require("../controllers/nasaController");

const router = express.Router();

router.get("/apod", getAstronomyPicture);
router.get("/images", searchNASAImages);

module.exports = router;
