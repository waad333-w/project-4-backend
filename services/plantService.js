const axios = require("axios");
const Plant = require("../models/Plant");

const API_URL = "https://www.perenual.com/api/v2";

// Convert API data to match our Plant model
function formatPlant(data) {
  return {
    externalId: String(data.id),

    commonName: data.common_name || "Unknown",

    scientificName: Array.isArray(data.scientific_name)
      ? data.scientific_name.join(", ")
      : data.scientific_name || "Unknown",

    category: data.type || "Unknown",

    description: data.description || "",

    image: data.default_image?.regular_url || "",

    watering: data.watering || "Not available",

    sunlight: Array.isArray(data.sunlight)
      ? data.sunlight.join(", ")
      : data.sunlight || "Not available",

    soil: Array.isArray(data.soil)
      ? data.soil.join(", ")
      : data.soil || "Not available",
  };
}

// Get plants from Perenual
async function getPlants(params = {}) {
  const response = await axios.get(
    `${API_URL}/species-list`,
    {
      params: {
        ...params,
        key: process.env.PERENUAL_API_KEY,
      },
      timeout: 15000,
    }
  );

  return {
    plants: response.data.data.map(formatPlant),
    currentPage: response.data.current_page,
    lastPage: response.data.last_page,
    total: response.data.total,
  };
}

// Get single plant details
async function getPlantDetails(externalId) {
  const existingPlant = await Plant.findOne({
    externalId,
  });

  if (existingPlant) {
    return existingPlant;
  }

  const response = await axios.get(
    `${API_URL}/species/details/${externalId}`,
    {
      params: {
        key: process.env.PERENUAL_API_KEY,
      },
      timeout: 15000,
    }
  );

  if (!response.data.id) {
    throw new Error("Plant details unavailable");
  }

  return formatPlant(response.data);
}

// Save plant to MongoDB
async function savePlant(externalId) {
  const existingPlant = await Plant.findOne({
    externalId,
  });

  if (existingPlant) {
    return existingPlant;
  }

  if (externalId.startsWith("ai:")) {
    throw new Error("AI plant not found");
  }

  const plantData = await getPlantDetails(externalId);

  const plant = await Plant.findOneAndUpdate(
    { externalId },
    { $setOnInsert: plantData },
    {
      new: true,
      upsert: true,
      runValidators: true,
    }
  );

  return plant;
}
module.exports = {
  getPlants,
  getPlantDetails,
  savePlant,
};