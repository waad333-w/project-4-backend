const axios = require("axios");
const FormData = require("form-data");
const Plant = require("../models/Plant");

const {
  getPlants,
  getPlantDetails,
} = require("./plantService");

const { getPlantCare } = require("./careService");

const careFields = [
  "description",
  "category",
  "watering",
  "sunlight",
  "soil",
];

function isMissing(value) {
  return (
    !value ||
    !value.trim() ||
    value.trim().toLowerCase() === "unknown" ||
    value.trim().toLowerCase() === "not available"
  );
}

async function identifyPlant(file) {
  const formData = new FormData();

  formData.append("images", file.buffer, {
    filename: file.originalname,
    contentType: file.mimetype,
  });

  formData.append("organs", "auto");

  // 1. Identify the plant using Pl@ntNet

  const response = await axios.post(
    "https://my-api.plantnet.org/v2/identify/all",
    formData,
    {
      params: {
        "api-key": process.env.PLANTNET_API_KEY,
        "nb-results": 1,
        lang: "en",
      },

      headers: formData.getHeaders(),
      timeout: 30000,
    }
  );

  const result = response.data.results?.[0];

  if (!result) {
    return null;
  }

  const scientificName =
    result.species.scientificNameWithoutAuthor;

  const commonName =
    result.species.commonNames?.[0] || scientificName;

  const confidence = Math.round(result.score * 100);

  // 2. Check MongoDB for previously saved information

  const aiId =
    "ai:" +
    scientificName
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-");

  let plant = await Plant.findOne({
    externalId: aiId,
  }).lean();

  // 3. Search Perenual if no cached AI plant exists

  if (!plant) {
    const searchNames = [
      ...new Set([scientificName, commonName]),
    ];

    for (const name of searchNames) {
      try {
        const data = await getPlants({
          q: name,
          page: 1,
        });

        const matchedPlant = data.plants.find((item) =>
          item.scientificName
            .split(",")
            .some(
              (name) =>
                name.trim().toLowerCase() ===
                scientificName.trim().toLowerCase()
            )
        );

        if (matchedPlant) {
          const details = await getPlantDetails(
            matchedPlant.externalId
          );

          plant = details.toObject
            ? details.toObject()
            : details;

          break;
        }
      } catch (err) {
        console.log(
          "Perenual error:",
          err.response?.status || err.message
        );

        break;
      }
    }
  }

  // 4. Create basic information if Perenual has no match

  if (!plant) {
    plant = {
      externalId: aiId,
      commonName,
      scientificName,
      category: "Unknown",
      description: "",
      image: "",
      watering: "Not available",
      sunlight: "Not available",
      soil: "Not available",
      careSource: "Unavailable",
    };
  }

  let message = "";

  // 5. Check for missing care information

  const needsCare = careFields.some((field) =>
    isMissing(plant[field])
  );

  // 6. Ask Gemini for missing care information

  if (needsCare) {
    try {
    console.log("Requesting Gemini care for:", scientificName);

    const care = await getPlantCare(scientificName);

    console.log("Gemini care received:", care);

      let generatedCare = false;

      for (const field of careFields) {
        if (
          isMissing(plant[field]) &&
          typeof care[field] === "string" &&
          !isMissing(care[field])
        ) {
          plant[field] = care[field];
          generatedCare = true;
        }
      }

      if (generatedCare) {
        plant.careSource = "Gemini";
      }
    } catch (err) {
      console.log(
        "Gemini error:",
        err.response?.data || err.message
      );
    }
  }

  // 7. Explain the source of the care information

  if (plant.careSource === "Gemini") {
    message =
      "Includes AI-generated care guidance. Adjust according to your plant's growing conditions.";
  }

  const stillMissing = careFields.some((field) =>
    isMissing(plant[field])
  );

  if (stillMissing) {
    message +=
      " Some care information is unavailable. You can still add this plant to your garden.";
  }

  // 8. Save or update the plant in MongoDB

  const savedPlant = await Plant.findOneAndUpdate(
    { externalId: plant.externalId },
    {
      $set: {
        commonName: plant.commonName,
        scientificName: plant.scientificName,
        category: plant.category,
        description: plant.description,
        image: plant.image,
        watering: plant.watering,
        sunlight: plant.sunlight,
        soil: plant.soil,
        careSource: plant.careSource || "Perenual",
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
    }
  );

  console.log("Final saved plant:", savedPlant);

  // 9. Return the final identification result

  return {
    commonName,
    scientificName,
    confidence,
    plant: savedPlant,
    message: message.trim(),
  };
}

module.exports = { identifyPlant };