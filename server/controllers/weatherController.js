import { getWeatherForecast } from "../services/weather.service.js";
import Trip from "../models/Trip.js";

export const getWeather = async (req, res) => {
  try {
    const { destination } = req.params;
    const { days } = req.query;

    const forecast = await getWeatherForecast(destination || "Paris", Number(days) || 3);
    res.json({ destination, forecast });
  } catch (error) {
    console.error("Get weather error:", error);
    res.status(500).json({ message: "Failed to fetch weather forecast" });
  }
};
