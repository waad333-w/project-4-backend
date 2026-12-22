const axios = require("axios");

async function getPlantCare(scientificName) {
  const model = process.env.GEMINI_MODEL;

  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      contents: [
        {
          parts: [
            {
              text: `
Provide general plant care guidance for this species:
${scientificName}

Return a short description, plant category,
watering requirements, sunlight requirements,
and soil requirements.

Use simple language suitable for beginners.
Give 1-2 sentences for each field.
Do not invent information if you are unsure.
Use "Not available" for unknown information.
Avoid fixed watering schedules because growing
conditions can vary.
              `,
            },
          ],
        },
      ],

      generationConfig: {
        responseMimeType: "application/json",

        responseSchema: {
          type: "OBJECT",
          properties: {
            description: { type: "STRING" },
            category: { type: "STRING" },
            watering: { type: "STRING" },
            sunlight: { type: "STRING" },
            soil: { type: "STRING" },
          },

          required: [
            "description",
            "category",
            "watering",
            "sunlight",
            "soil",
          ],
        },
      },
    },
    {
      headers: {
        "x-goog-api-key": process.env.GEMINI_API_KEY,
        "Content-Type": "application/json",
      },

      timeout: 30000,
    }
  );

  const text = response.data.candidates?.[0]
    ?.content?.parts?.[0]?.text;

  if (!text) {
    throw new Error("No plant care information returned");
  }

  const care = JSON.parse(text);

  return care;
}

module.exports = { getPlantCare };