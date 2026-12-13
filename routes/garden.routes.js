const router = require("express").Router();

const GardenPlant = require("../models/GardenPlant");

const verifyToken = require("../middleware/verifyToken");

const validateObjectId = require(
  "../middleware/validateObjectId"
);

const { savePlant } = require("../services/plantService");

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

// UPDATE - Edit garden plant
router.put("/:id", validateObjectId, async (req, res) => {
  try {
    const updates = {};

    const allowedFields = [
      "customName",
      "wateringFrequency",
      "notes",
      "status",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid fields to update",
      });
    }

    const gardenPlant = await GardenPlant.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    ).populate("plant");

    if (!gardenPlant) {
      return res.status(404).json({
        message: "Garden plant not found",
      });
    }

    res.status(200).json(gardenPlant);

  } catch (err) {
    console.log(err.message);

    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: err.message,
      });
    }

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// DELETE - Remove garden plant
router.delete("/:id", validateObjectId, async (req, res) => {
  try {
    const gardenPlant = await GardenPlant.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!gardenPlant) {
      return res.status(404).json({
        message: "Garden plant not found",
      });
    }

    res.status(200).json({
      message: "Garden plant deleted successfully",
    });

  } catch (err) {
    console.log(err.message);

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// CREATE - Add plant to my garden
router.post("/", async (req, res) => {
  try {
    const {
      externalId,
      customName,
      wateringFrequency,
      notes,
      status,
    } = req.body;

    if (!externalId || !/^[1-9]\d*$/.test(String(externalId))) {
      return res.status(400).json({
        message: "Valid external plant ID is required",
      });
    }

    // Save or retrieve the original plant
    const plant = await savePlant(String(externalId));

    // Create personal garden plant
    const gardenPlant = await GardenPlant.create({
      user: req.user._id,
      plant: plant._id,
      customName,
      wateringFrequency,
      notes,
      status,
    });

    await gardenPlant.populate("plant");

    res.status(201).json(gardenPlant);

  } catch (err) {
    console.log(err.message);

    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: err.message,
      });
    }

    if (err.response?.status === 404) {
      return res.status(404).json({
        message: "Plant not found",
      });
    }

    if (err.response?.status === 429) {
      return res.status(429).json({
        message: "API request limit reached",
      });
    }

    res.status(500).json({
      message: "Unable to add plant to garden",
    });
  }
});

module.exports = router;