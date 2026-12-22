const mongoose = require("mongoose");

const plantSchema = new mongoose.Schema(
  {
    externalId: {
      type: String,
      required: true,
      unique: true,
    },

    commonName: {
      type: String,
      required: true,
      trim: true,
    },

    scientificName: {
      type: String,
      required: true,
    },

    category: {
      type: String,
    },

    description: {
      type: String,
    },

    image: {
      type: String,
    },

    watering: {
      type: String,
    },

    sunlight: {
      type: String,
    },

    soil: {
      type: String,
    },

    careSource: {
    type: String,
    enum: ["Perenual", "Gemini", "Unavailable"],
    default: "Perenual",
    },
  },
  {
    timestamps: {
      createdAt: true,
      updatedAt: false,
    },
  }
);

const Plant = mongoose.model("Plant", plantSchema);

module.exports = Plant;
