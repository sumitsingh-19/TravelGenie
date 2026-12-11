/**
 * Weather Service: provides live OpenWeatherMap forecasts with intelligent simulated fallback
 */
export const getWeatherForecast = async (destination, daysCount = 3) => {
  const apiKey = process.env.WEATHER_API_KEY;

  if (apiKey && destination) {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(
          destination
        )}&appid=${apiKey}&units=metric`
      );

      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.list) && data.list.length > 0) {
          // Group 3-hour forecasts by date
          const dailyMap = new Map();
          for (const item of data.list) {
            const dateStr = item.dt_txt ? item.dt_txt.split(" ")[0] : new Date(item.dt * 1000).toISOString().split("T")[0];
            if (!dailyMap.has(dateStr)) {
              dailyMap.set(dateStr, []);
            }
            dailyMap.get(dateStr).push(item);
          }

          const liveForecast = [];
          let dayNum = 1;

          for (const [dateStr, items] of dailyMap.entries()) {
            if (dayNum > daysCount) break;

            const temps = items.map((it) => it.main?.temp || 20);
            const avgTemp = Math.round(temps.reduce((a, b) => a + b, 0) / temps.length);
            const midItem = items[Math.floor(items.length / 2)] || items[0];
            const mainWeather = midItem.weather?.[0]?.main || "Clear";
            const description = midItem.weather?.[0]?.description || "clear sky";
            const maxPop = Math.round(Math.max(...items.map((it) => it.pop || 0)) * 100);
            const avgHumidity = Math.round(items.reduce((sum, it) => sum + (it.main?.humidity || 50), 0) / items.length);
            const avgWind = Math.round((items.reduce((sum, it) => sum + (it.wind?.speed || 3), 0) / items.length) * 3.6);

            let icon = "sun";
            if (mainWeather.includes("Rain") || mainWeather.includes("Drizzle")) icon = "cloud-rain";
            else if (mainWeather.includes("Cloud")) icon = "cloud-sun";
            else if (mainWeather.includes("Snow")) icon = "snowflake";
            else if (mainWeather.includes("Thunderstorm")) icon = "cloud-lightning";

            const isRainy = maxPop >= 50 || mainWeather.includes("Rain");

            liveForecast.push({
              day: dayNum,
              date: dateStr,
              temp: avgTemp,
              condition: description.charAt(0).toUpperCase() + description.slice(1),
              icon,
              rainProbability: maxPop,
              humidity: avgHumidity,
              windSpeed: `${avgWind} km/h`,
              alert: isRainy
                ? `Weather Advisory: ${description} expected (rain probability ${maxPop}%). Dynamic replanning recommended.`
                : null,
            });

            dayNum++;
          }

          if (liveForecast.length > 0) {
            return liveForecast;
          }
        }
      }
    } catch (e) {
      console.warn("[Weather Service] Live weather fetch error, using realistic fallback:", e.message);
    }
  }

  // Realistic fallback forecast (simulates rain on Day 2 to demonstrate replanning)
  const baseTemp =
    destination && (destination.toLowerCase().includes("manali") || destination.toLowerCase().includes("kashmir"))
      ? 14
      : 26;
  const fallbackForecast = [];

  for (let i = 1; i <= daysCount; i++) {
    const isRainDay = i === 2; // Simulate rain on Day 2 so users can experience 1-click dynamic replanning!
    fallbackForecast.push({
      day: i,
      temp: baseTemp + (i % 2 === 0 ? -3 : 2),
      condition: isRainDay ? "Heavy Showers" : "Clear & Sunny",
      icon: isRainDay ? "cloud-rain" : "sun",
      rainProbability: isRainDay ? 78 : 10,
      humidity: isRainDay ? 85 : 55,
      windSpeed: isRainDay ? "22 km/h" : "12 km/h",
      alert: isRainDay
        ? "Weather Advisory: Rain is expected during afternoon outdoor activities. Dynamic replanning recommended."
        : null,
    });
  }

  return fallbackForecast;
};
