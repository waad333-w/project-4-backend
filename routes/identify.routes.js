const router = require("express").Router();
const multer = require("multer");

const verifyToken = require("../middleware/verifyToken");

const {
  standardLimiter,
} = require("../middleware/rateLimiters");

const {
  identifyPlant,
} = require("../services/identifyService");

// Configure image uploading
const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },

  fileFilter: (req, file, callback) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
    ];

    if (allowedTypes.includes(file.mimetype)) {
      callback(null, true);
    } else {
      callback(
        new Error("Only JPG and PNG images are allowed.")
      );
    }
  },
});

// Identify uploaded plant
router.post(
  "/",
  verifyToken,
  standardLimiter,
  (req, res) => {
    upload.single("image")(req, res, async (err) => {
      if (err) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({
            message: "Image must be smaller than 5 MB.",
          });
        }

        return res.status(400).json({
          message: err.message,
        });
      }

      if (!req.file) {
        return res.status(400).json({
          message: "Please upload a plant image.",
        });
      }

      try {
        const result = await identifyPlant(req.file);

        if (!result) {
          return res.status(404).json({
            message: "Unable to identify this plant.",
          });
        }

        res.status(200).json(result);

      } catch (err) {
        console.log(err.message);

        if (err.response?.status === 404) {
          return res.status(404).json({
            message:
              "No plant recognized. Please try another photo.",
          });
        }

        if (err.response?.status === 429) {
          return res.status(429).json({
            message:
              "Identification limit reached. Please try again later.",
          });
        }

        if (err.response?.status === 400) {
          return res.status(400).json({
            message:
              "Unable to process this image. Try another JPG or PNG.",
          });
        }

        res.status(502).json({
          message: "Unable to identify plant. Please try again.",
        });
      }
    });
  }
);

module.exports = router;