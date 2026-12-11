import { parseNaturalLanguagePreferences } from "../services/ai.service.js";

export const parsePreferences = async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ message: "Prompt text is required" });
    }

    const structured = await parseNaturalLanguagePreferences(prompt);
    res.json({
      success: true,
      preferences: structured,
    });
  } catch (error) {
    console.error("Parse preferences error:", error);
    res.status(500).json({ message: "Failed to parse preferences" });
  }
};
