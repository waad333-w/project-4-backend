const router = require("express").Router();

const GardenPlant = require("../models/GardenPlant");

const verifyToken = require("../middleware/verifyToken");

const validateObjectId = require(
  "../middleware/validateObjectId"
);

// Protect all garden routes
router.use(verifyToken);

// READ - Get all my garden plants
router.get("/", async (req, res) => {
  try {
    const gardenPlants = await GardenPlant.find({
      user: req.user._id,
    }).populate("plant");

    res.status(200).json(gardenPlants);

  } catch (err) {
    console.log(err.message);

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

module.exports = router;