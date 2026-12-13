const router = require("express").Router();

const verifyToken = require("../middleware/verifyToken");

const {
  getPlants,
  getPlantDetails,
  savePlant,
} = require("../services/plantService");

// Handle plant API errors
function handleError(err, res) {
  console.log(err.message);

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

  return res.status(502).json({
    message: "Unable to retrieve or save plant",
  });
}

// CREATE - Save plant from Perenual
router.post("/", verifyToken, async (req, res) => {
  try {
    const { externalId } = req.body;

    if (!externalId || !/^[1-9]\d*$/.test(String(externalId))) {
      return res.status(400).json({
        message: "Valid external plant ID is required",
      });
    }

    const plant = await savePlant(String(externalId));

    res.status(200).json(plant);

  } catch (err) {
    handleError(err, res);
  }
});

// READ - Get, search and filter plants
router.get("/", async (req, res) => {
  try {
    const { page = 1, search, category } = req.query;

    if (
      !Number.isInteger(Number(page)) ||
      Number(page) < 1
    ) {
      return res.status(400).json({
        message: "Invalid page number",
      });
    }

    const params = {
      page: Number(page),
    };

    if (search && typeof search === "string") {
      params.q = search.trim();
    }

    if (category === "Indoor") {
      params.indoor = 1;
    }

    if (category === "Outdoor") {
      params.indoor = 0;
    }

    if (category === "Edible") {
      params.edible = 1;
    }

    if (category === "Annual") {
      params.cycle = "annual";
    }

    if (category === "Perennial") {
      params.cycle = "perennial";
    }

    const plants = await getPlants(params);

    res.status(200).json(plants);

  } catch (err) {
    handleError(err, res);
  }
});

// READ - Get single plant details
router.get("/:externalId", async (req, res) => {
  try {
    const { externalId } = req.params;

    if (!/^[1-9]\d*$/.test(externalId)) {
      return res.status(400).json({
        message: "Invalid external plant ID",
      });
    }

    const plant = await getPlantDetails(externalId);

    res.status(200).json(plant);

  } catch (err) {
    handleError(err, res);
  }
});

module.exports = router;
