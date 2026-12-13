const mongoose = require("mongoose");

const gardenPlantSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    plant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plant",
      required: true,
    },

    customName: {
      type: String,
      trim: true,
    },

    wateringFrequency: {
      type: String,
    },

    notes: {
      type: String,
    },

    status: {
      type: String,
      enum: ["Healthy", "Growing", "Needs Care", "Wilted"],
      default: "Healthy",
    },
  },
  { timestamps: true }
);

const GardenPlant = mongoose.model(
  "GardenPlant",
  gardenPlantSchema
);

module.exports = GardenPlant;