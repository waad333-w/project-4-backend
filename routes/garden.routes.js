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

// READ - Get one garden plant
router.get("/:id", validateObjectId, async (req, res) => {
  try {
    const gardenPlant = await GardenPlant.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate("plant");

    if (!gardenPlant) {
      return res.status(404).json({
        message: "Garden plant not found",
      });
    }

    res.status(200).json(gardenPlant);

  } catch (err) {
    console.log(err.message);

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// READ - Get one garden plant
router.get("/:id", validateObjectId, async (req, res) => {
  try {
    const gardenPlant = await GardenPlant.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate("plant");

    if (!gardenPlant) {
      return res.status(404).json({
        message: "Garden plant not found",
      });
    }

    res.status(200).json(gardenPlant);

  } catch (err) {
    console.log(err.message);

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

module.exports = router;