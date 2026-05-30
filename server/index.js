import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import axios from "axios";
import { Parser } from "json2csv";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

/**
 *   SERPAPI
 */
async function fetchSerpData(q) {
  const response = await axios.get("https://serpapi.com/search.json", {
    params: {
      q,
      engine: "google",
      api_key: process.env.SERPAPI_KEY,
      hl: "en",
      gl: "us"
    }
  });

  const organic = response.data.organic_results || [];

  // mapping results to a simpler format
  return organic.map(item => ({
    title: item.title || "",
    link: item.link || "",
    snippet: item.snippet || ""
  }));
}

/**
 * HEALTH CHECK
 */
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

/**
 * SEARCH (JSON)
 */
app.get("/search", async (req, res) => {
  const q = req.query.q;

  if (!q) {
    return res.status(400).json({
      error: "Missing query parameter 'q'"
    });
  }

  try {
    const results = await fetchSerpData(q);

    res.json({
      query: q,
      results
    });

  } catch (error) {
    res.status(500).json({
      error: "Failed to fetch results",
      details: error.message
    });
  }
});

/**
 * EXPORT (CSV)
 */
app.get("/export", async (req, res) => {
  const q = req.query.q;

  if (!q) {
    return res.status(400).json({
      error: "Missing query parameter 'q'"
    });
  }
  

  try {
    const results = await fetchSerpData(q);

    // convert results to CSV format
    const parser = new Parser();
    const csv = parser.parse(results);

    // set headers so the browser understands this is a file to download
    res.header("Content-Type", "text/csv");
    res.attachment("results.csv");
    res.send(csv);

  } catch (error) {
    res.status(500).json({
      error: "Failed to export results",
      details: error.message
    });
  }
});

export default app;

/**
 *  run server (only if this is not tests)
 */
if (process.env.NODE_ENV !== "test") {
  const PORT = 3000;

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}