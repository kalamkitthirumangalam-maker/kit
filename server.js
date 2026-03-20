const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();
const PORT = process.env.PORT || 6000;

app.use(cors());
app.use(express.json());

function extractChemicals(text) {
  if (!text || typeof text !== "string") return [];

  const regex = /\b[A-Za-z][A-Za-z0-9\-]{2,24}\b/g;
  const matches = text.match(regex) || [];

  const stopWords = new Set([
    "ingredients",
    "contains",
    "expiry",
    "date",
    "manufacture",
    "before",
    "batch",
    "warning",
    "product",
    "cream",
    "soap",
    "water",
    "apply",
    "usage",
    "item",
    "label",
    "best",
    "from",
    "with",
    "this",
    "that"
  ]);

  const filtered = matches.filter(
    (word) => !stopWords.has(word.toLowerCase())
  );

  return [...new Set(filtered)];
}

function extractDate(text) {
  if (!text || typeof text !== "string") return [];

  const regex =
    /\b(\d{2}[\/-]\d{2}[\/-]\d{4}|\d{4}[\/-]\d{2}[\/-]\d{2})\b/g;

  return text.match(regex) || [];
}

async function checkChemical(name) {
  const url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(
    name
  )}/property/MolecularFormula/JSON`;

  try {
    const res = await axios.get(url, { timeout: 5000 });
    return res.data;
  } catch (error) {
    return null;
  }
}

function parseDate(dateStr) {
  if (!dateStr || typeof dateStr !== "string") return null;

  if (/^\d{4}[\/-]\d{2}[\/-]\d{2}$/.test(dateStr)) {
    const [year, month, day] = dateStr.split(/[\/-]/).map(Number);
    return new Date(year, month - 1, day);
  }

  if (/^\d{2}[\/-]\d{2}[\/-]\d{4}$/.test(dateStr)) {
    const [day, month, year] = dateStr.split(/[\/-]/).map(Number);
    return new Date(year, month - 1, day);
  }

  return null;
}

function checkExpiry(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const exp = parseDate(date);
  if (!exp || isNaN(exp.getTime())) return null;

  exp.setHours(0, 0, 0, 0);

  const diff = exp - today;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

app.get("/", (req, res) => {
  res.json({ message: "Backend Running Successfully" });
});

app.post("/api/analyze", async (req, res) => {
  try {
    const { ocrText } = req.body;

    if (!ocrText || typeof ocrText !== "string") {
      return res.status(400).json({
        success: false,
        error: "ocrText is required and must be a string"
      });
    }

    const chemicals = extractChemicals(ocrText);
    const dates = extractDate(ocrText);

    const hazardResults = [];

    for (const chem of chemicals) {
      const result = await checkChemical(chem);
      if (result) {
        hazardResults.push({
          chemical: chem,
          data: result
        });
      }
    }

    let daysLeft = null;
    if (dates.length > 0) {
      daysLeft = checkExpiry(dates[0]);
    }

    res.json({
      success: true,
      chemicals,
      detectedDates: dates,
      hazardResults,
      expiryDaysLeft: daysLeft
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
