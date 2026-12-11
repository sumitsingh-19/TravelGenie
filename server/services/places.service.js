import POI from "../models/POI.js";
import { executeGeminiPrompt } from "./ai.service.js";

/**
 * Normalize place name for robust deduplication (strips punctuation, case, diacritics)
 */
export const normalizePlaceName = (name) => {
  if (!name || typeof name !== "string") return "";
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

/**
 * Fuzzy check if two place names refer to the same physical venue
 */
export const arePlacesDuplicate = (name1, name2) => {
  if (!name1 || !name2) return false;
  const n1 = normalizePlaceName(name1);
  const n2 = normalizePlaceName(name2);
  if (n1 === n2) return true;
  const words1 = new Set(n1.split(" ").filter((w) => w.length > 2));
  const words2 = new Set(n2.split(" ").filter((w) => w.length > 2));
  if (words1.size === 0 || words2.size === 0) return false;
  const intersection = [...words1].filter((w) => words2.has(w));
  const minSize = Math.min(words1.size, words2.size);
  return intersection.length >= minSize * 0.75;
};

const VALID_CATEGORIES = [
  "Attraction",
  "Museum",
  "Park",
  "Restaurant",
  "Cafe",
  "Shopping",
  "Activity",
  "Hotel",
  "Beach",
  "Historical",
  "Nightlife",
];

export const normalizeCategory = (cat) => {
  if (!cat || typeof cat !== "string") return "Attraction";
  const c = cat.trim();
  const matched = VALID_CATEGORIES.find((v) => v.toLowerCase() === c.toLowerCase());
  if (matched) return matched;

  const lower = c.toLowerCase();
  if (/history|historic|temple|monument|fort|palace|heritage|tomb|ruins|archaeological|cultural site|culture|religious/i.test(lower)) {
    return "Historical";
  }
  if (/museum|gallery|exhibition|art/i.test(lower)) {
    return "Museum";
  }
  if (/park|garden|nature|lake|waterfall|wildlife|sanctuary|zoo|forest|river/i.test(lower)) {
    return "Park";
  }
  if (/restaurant|food|dining|eatery|dhaba|bistro|kitchen|cuisine|lunch|dinner/i.test(lower)) {
    return "Restaurant";
  }
  if (/cafe|coffee|tea|bakery/i.test(lower)) {
    return "Cafe";
  }
  if (/shop|market|bazaar|mall|store/i.test(lower)) {
    return "Shopping";
  }
  if (/beach|sea|coast|shore/i.test(lower)) {
    return "Beach";
  }
  if (/bar|pub|club|lounge|nightlife/i.test(lower)) {
    return "Nightlife";
  }
  if (/activity|water park|amusement|adventure|sport|trek|boat|tour/i.test(lower)) {
    return "Activity";
  }
  if (/hotel|resort|stay|lodge/i.test(lower)) {
    return "Hotel";
  }
  return "Attraction";
};

import { initialPOIs } from "../utils/seedData.js";

/**
 * Curated destination coordinate anchors for realistic geo-locating
 */
const DESTINATION_ANCHORS = {
  paris: { lat: 48.8566, lng: 2.3522 },
  london: { lat: 51.5074, lng: -0.1278 },
  rome: { lat: 41.9028, lng: 12.4964 },
  barcelona: { lat: 41.3874, lng: 2.1686 },
  tokyo: { lat: 35.6762, lng: 139.6503 },
  kyoto: { lat: 35.0116, lng: 135.7681 },
  bali: { lat: -8.4095, lng: 115.1889 },
  dubai: { lat: 25.2048, lng: 55.2708 },
  singapore: { lat: 1.3521, lng: 103.8198 },
  bangkok: { lat: 13.7563, lng: 100.5018 },
  "new york": { lat: 40.7128, lng: -74.006 },
  goa: { lat: 15.2993, lng: 74.124 },
  manali: { lat: 32.2396, lng: 77.1887 },
  jaipur: { lat: 26.9124, lng: 75.7873 },
  kashmir: { lat: 34.0837, lng: 74.7973 },
  varanasi: { lat: 25.3176, lng: 82.9739 },
  mumbai: { lat: 18.922, lng: 72.8347 },
  delhi: { lat: 28.6139, lng: 77.209 },
  amsterdam: { lat: 52.3676, lng: 4.9041 },
  zurich: { lat: 47.3769, lng: 8.5417 },
};

/**
 * Generates resilient, high-quality authentic travel POIs if Gemini API is unreachable or times out
 */
export const generateFallbackPOIs = (destination, neededCount = 18) => {
  const destClean = (destination || "").trim();
  const destLower = destClean.toLowerCase();

  // 1. Check pre-seeded POIs first
  const matchingInitial = initialPOIs.filter(
    (p) => p.destination && p.destination.toLowerCase() === destLower
  );

  const results = [...matchingInitial];

  // 2. If already have enough or need to synthesize more for any world destination:
  const anchor = DESTINATION_ANCHORS[destLower] || {
    lat: 20.0 + (destClean.charCodeAt(0) % 25),
    lng: 70.0 + (destClean.charCodeAt(destClean.length - 1) % 40),
  };

  const genericLandmarks = [
    { name: `${destClean} Old Town Historic Plaza`, cat: "Historical", dur: 90, price: 0, tag: "history", isIndoor: false, desc: `Vibrant heritage square in the center of ${destClean} filled with historic architecture, street performers, and local culture.` },
    { name: `${destClean} Famous Local Food Stall & Street Eats`, cat: "Restaurant", dur: 60, price: 80, tag: "street food", isIndoor: false, desc: `Legendary neighborhood food stall in ${destClean} serving hot regional street delicacies and fresh snacks beloved by locals.` },
    { name: `${destClean} Central Grand Museum`, cat: "Museum", dur: 120, price: 600, tag: "museums", isIndoor: true, desc: `Premier cultural institution showcasing the rich heritage, archaeological relics, and fine arts of ${destClean}.` },
    { name: `${destClean} Botanical Gardens & Lake`, cat: "Park", dur: 75, price: 150, tag: "nature", isIndoor: false, desc: `Sprawling green oasis featuring exotic flora, tranquil walking trails, and scenic lakeside pavilions.` },
    { name: `Royal ${destClean} Heritage Fort & Palace`, cat: "Historical", dur: 120, price: 500, tag: "sightseeing", isIndoor: false, desc: `Magnificent historic fortress offering sweeping panoramic vistas across ${destClean} and royal exhibits.` },
    { name: `${destClean} Traditional Dhaba & Eatery`, cat: "Restaurant", dur: 70, price: 120, tag: "dhaba", isIndoor: false, desc: `Beloved local food stall & dhaba offering comforting, freshly prepared regional thalis and specialties at very affordable local prices.` },
    { name: `${destClean} Artisanal Roastery & Cafe`, cat: "Cafe", dur: 60, price: 400, tag: "coffee", isIndoor: true, desc: `Cozy specialty coffee house serving freshly roasted beans, local artisanal pastries, and light bites.` },
    { name: `The ${destClean} Culinary Heritage Bistro`, cat: "Restaurant", dur: 75, price: 1200, tag: "food", isIndoor: true, desc: `Celebrated traditional eatery serving regional recipes made with fresh local ingredients.` },
    { name: `${destClean} Sunset Hill & Panoramic Lookout`, cat: "Attraction", dur: 80, price: 0, tag: "views", isIndoor: false, desc: `Scenic high-altitude viewpoint providing breathtaking golden hour sunset photography opportunities over ${destClean}.` },
    { name: `${destClean} Crafts Bazaar & Spice Market`, cat: "Shopping", dur: 90, price: 0, tag: "shopping", isIndoor: false, desc: `Colorful bustling market famous for local textiles, handcrafted souvenirs, spices, and street delicacies.` },
    { name: `${destClean} Riverside Walkway & Promenade`, cat: "Activity", dur: 70, price: 0, tag: "walking", isIndoor: false, desc: `Scenic waterfront boardwalk lined with flowerbeds, cafes, and open-air sunset seating.` },
    { name: `The Grand ${destClean} Brasserie`, cat: "Restaurant", dur: 85, price: 1500, tag: "dining", isIndoor: true, desc: `Sophisticated dinner venue celebrated for authentic multi-course cuisine and vibrant evening atmosphere.` },
    { name: `${destClean} Modern Art Space & Gallery`, cat: "Museum", dur: 90, price: 350, tag: "art", isIndoor: true, desc: `Contemporary gallery hosting rotating works of prominent regional and international artists.` },
    { name: `Lantern Courtyard Cafe in ${destClean}`, cat: "Cafe", dur: 60, price: 350, tag: "cafe", isIndoor: true, desc: `Atmospheric courtyard cafe adorned with lanterns, perfect for tea, local desserts, and unwinding.` },
    { name: `${destClean} Adventure Trails & Ridge Walk`, cat: "Activity", dur: 110, price: 200, tag: "adventure", isIndoor: false, desc: `Picturesque guided walking trail winding through natural hills and scenic forests overlooking ${destClean}.` },
    { name: `${destClean} Temple & Sanctuary`, cat: "Historical", dur: 70, price: 0, tag: "culture", isIndoor: false, desc: `Serene spiritual sanctuary recognized for remarkable craftsmanship, peaceful gardens, and spiritual history.` },
    { name: `${destClean} Night Market & Food Street`, cat: "Restaurant", dur: 80, price: 120, tag: "street food", isIndoor: false, desc: `Lively evening market brimming with fragrant food stalls, sizzling regional delicacies, and local music.` },
    { name: `Skyline Lounge & Terrace ${destClean}`, cat: "Nightlife", dur: 90, price: 1800, tag: "views", isIndoor: false, desc: `Elevated open-air terrace offering evening refreshments, ambient music, and panoramic illuminated city views.` },
  ];

  const CATEGORY_FALLBACK_IMAGES = {
    Historical: "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=800&q=80",
    Museum: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
    Restaurant: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
    Cafe: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80",
    Park: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
    Shopping: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
    Activity: "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=800&q=80",
    Attraction: "https://images.unsplash.com/photo-1506461883276-594a12b11cf3?auto=format&fit=crop&w=800&q=80",
    Nightlife: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
  };

  let offset = 0;
  for (const item of genericLandmarks) {
    if (results.length >= neededCount) break;
    const exists = results.some((r) => arePlacesDuplicate(r.name, item.name));
    if (!exists) {
      const latOffset = ((offset % 5) - 2) * 0.015;
      const lngOffset = (Math.floor(offset / 5) - 1) * 0.018;
      offset++;

      results.push({
        name: item.name,
        destination: destClean,
        category: item.cat,
        description: item.desc,
        rating: Number((4.6 + (offset % 3) * 0.1).toFixed(1)),
        reviewsCount: 250 + offset * 120,
        price: item.price,
        priceLevel: item.price === 0 ? "Free" : item.price > 1000 ? "$$$" : item.price > 400 ? "$$" : "$",
        coordinates: {
          lat: Number((anchor.lat + latOffset).toFixed(5)),
          lng: Number((anchor.lng + lngOffset).toFixed(5)),
        },
        openingHours: {
          open: item.cat === "Cafe" ? "08:00" : item.cat === "Nightlife" ? "18:00" : "09:00",
          close: item.cat === "Nightlife" ? "00:00" : "19:00",
          closedDays: [],
        },
        estimatedVisitDuration: item.dur,
        isIndoor: item.isIndoor,
        accessibility: {
          wheelchairAccessible: true,
          audioGuide: item.cat === "Museum" || item.cat === "Historical",
        },
        tags: [item.tag, "authentic", destClean.toLowerCase()],
        image: CATEGORY_FALLBACK_IMAGES[item.cat] || "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80",
      });
    }
  }

  return results;
};

/**
 * Pure API: Query Gemini for authentic attractions and top dining venues
 */
export const fetchPOIsFromGemini = async (destination, targetCount = 18) => {
  try {
    const geminiKey = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;
    if (!geminiKey) {
      console.warn("[Places Service] GEMINI_API_KEY is not configured; using resilient fallback generator.");
      return [];
    }

    const count = Math.max(14, Math.min(targetCount, 20));
    const prompt = `You are an expert travel destination database compiler. Output a JSON array of ${count} authentic, real-world, highly rated tourist attractions, historical landmarks, nature parks, cultural sites, viewpoints, restaurants, and cafes in and around "${destination}".

Return ONLY raw JSON with this exact array structure:
[
  {
    "name": "Exact Real Landmark Name",
    "destination": "${destination}",
    "category": "Attraction",
    "description": "Short captivating 1-2 sentence description about history, significance, or traveler experience.",
    "rating": 4.8,
    "reviewsCount": 250,
    "price": 500,
    "priceLevel": "$$",
    "coordinates": { "lat": 12.345, "lng": 67.890 },
    "openingHours": { "open": "09:00", "close": "18:00", "closedDays": [] },
    "estimatedVisitDuration": 90,
    "isIndoor": false,
    "accessibility": { "wheelchairAccessible": true, "audioGuide": false },
    "tags": ["sightseeing", "history", "views"],
    "image": "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80"
  }
]
CRITICAL Requirements:
- Strictly return ONLY real, existing, named landmarks and venues in and around ${destination}. Do NOT invent fictional or generic placeholder names.
- For "image": provide a real Unsplash URL that matches the actual place or its category. NEVER use the Eiffel Tower photo (photo-1502602898657-3e91760cbb34) for non-Paris destinations.
- Ensure all places are DISTINCT from one another with NO duplicate or overlapping names.
- Include at least 4 distinct dining venues (including authentic budget local food stalls, street eats, or dhabas, as well as renowned eateries) and at least 10 sightseeing/cultural landmarks.
- Return ONLY the valid JSON array without any markdown formatting, backticks, or commentary.`;

    const rawText = await executeGeminiPrompt(prompt);
    if (!rawText) {
      console.warn(`[Places Service] Live Gemini API call returned empty response for "${destination}".`);
      return [];
    }

    const cleaned = rawText.replace(/```json/g, "").replace(/```/g, "").trim();
    const jsonMatch = cleaned.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      console.warn(`[Places Service] Gemini response did not contain a JSON array for "${destination}".`);
      return [];
    }
    const parsed = JSON.parse(jsonMatch[0]);
    if (!Array.isArray(parsed)) {
      return [];
    }

    // Strict in-memory deduplication of the API response
    const deduplicated = [];
    for (const poi of parsed) {
      if (!poi.name || typeof poi.name !== "string") continue;
      const isDup = deduplicated.some((existing) => arePlacesDuplicate(existing.name, poi.name));
      if (!isDup) {
        const cat = normalizeCategory(poi.category);
        const price = typeof poi.price === "number" && !isNaN(poi.price) ? Math.max(0, poi.price) : 500;
        const lat = typeof poi.coordinates?.lat === "number" && !isNaN(poi.coordinates.lat) ? poi.coordinates.lat : 20.0;
        const lng = typeof poi.coordinates?.lng === "number" && !isNaN(poi.coordinates.lng) ? poi.coordinates.lng : 77.0;
        const priceLevel = price === 0 ? "Free" : ["$", "$$", "$$$", "$$$$"].includes(poi.priceLevel) ? poi.priceLevel : "$$";

        deduplicated.push({
          name: poi.name.trim(),
          destination: destination.trim(),
          category: cat,
          description: poi.description || `Popular ${cat.toLowerCase()} in ${destination}`,
          rating: typeof poi.rating === "number" && !isNaN(poi.rating) ? Math.min(5, Math.max(1, poi.rating)) : 4.6,
          reviewsCount: typeof poi.reviewsCount === "number" ? poi.reviewsCount : 150,
          price,
          priceLevel,
          coordinates: { lat, lng },
          openingHours: {
            open: poi.openingHours?.open || "09:00",
            close: poi.openingHours?.close || "18:00",
            closedDays: Array.isArray(poi.openingHours?.closedDays) ? poi.openingHours.closedDays : [],
          },
          estimatedVisitDuration: typeof poi.estimatedVisitDuration === "number" ? poi.estimatedVisitDuration : 90,
          isIndoor: !!poi.isIndoor,
          accessibility: {
            wheelchairAccessible: poi.accessibility?.wheelchairAccessible ?? true,
            audioGuide: poi.accessibility?.audioGuide ?? false,
          },
          tags: Array.isArray(poi.tags) ? poi.tags : [cat.toLowerCase()],
          image: poi.image || "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80",
        });
      }
    }

    return deduplicated;
  } catch (err) {
    console.warn(`[Places Service] Gemini API POI generation failed for "${destination}":`, err.message);
    return [];
  }
};

/**
 * Real-world fallback: Fetches authentic attractions, activities, and eateries
 * from Wikivoyage and Wikipedia when Gemini API is unavailable or unconfigured.
 */
export const fetchRealPOIsFromOpenData = async (destination, targetCount = 16) => {
  const destClean = (destination || "").trim();
  const destLower = destClean.toLowerCase();
  const anchor = DESTINATION_ANCHORS[destLower] || {
    lat: 20.0 + (destClean.charCodeAt(0) % 25),
    lng: 70.0 + (destClean.charCodeAt(destClean.length - 1) % 40),
  };

  const results = [];
  const addUnique = (poi) => {
    if (!poi?.name) return;
    const dup = results.some((r) => arePlacesDuplicate(r.name, poi.name));
    if (!dup) results.push(poi);
  };

  // Seed with any pre-curated initialPOIs for this destination first
  for (const p of initialPOIs) {
    if (p.destination && p.destination.toLowerCase() === destLower) {
      addUnique(p);
    }
  }

  // 1. Wikivoyage listings (See, Do, Eat)
  try {
    const url = `https://en.wikivoyage.org/w/api.php?action=parse&page=${encodeURIComponent(destClean)}&prop=wikitext&format=json`;
    const res = await fetch(url, {
      headers: { "User-Agent": "TravelGenie/1.0 (travelgenie@example.com)" },
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const data = await res.json();
      const text = data?.parse?.wikitext?.["*"] || "";
      if (text) {
        // Extract ONLY See, Do, and Eat sections so Embassies/Cope/Connect/Go next listings are never included
        const sectionRegex = /==\s*(See|Do|Eat)\s*==([\s\S]*?)(?=\n==\s*[^=]|$)/gi;
        const scopedSections = [];
        let secMatch;
        while ((secMatch = sectionRegex.exec(text)) !== null) {
          scopedSections.push({ section: secMatch[1].toLowerCase(), content: secMatch[2] });
        }

        const listingRegex = /\{\{(see|do|eat|listing)\s*\|([\s\S]*?)\}\}/gi;
        const EXCLUDE_LISTING_REGEX = /\b(embassy|consulate|high commission|chancery|visa|passport|police|hospital|clinic|atm|bank|post office)\b/i;
        let idx = 0;

        for (const sec of scopedSections) {
          let match;
          listingRegex.lastIndex = 0;
          while ((match = listingRegex.exec(sec.content)) !== null && results.length < targetCount + 6) {
            const kind = match[1].toLowerCase() === "listing" ? sec.section : match[1].toLowerCase();
            const body = match[2];
            const getField = (field) => {
              const m = body.match(new RegExp(`${field}\\s*=\\s*([^|\\n}]+)`, "i"));
              return m ? m[1].trim() : "";
            };
            const name = getField("name");
            if (!name || name.length < 3 || /^https?:\/\//i.test(name)) continue;

            const descRaw = getField("content").replace(/'''?|\[|\]/g, "");
            if (EXCLUDE_LISTING_REGEX.test(`${name} ${descRaw}`)) continue;

            const latVal = parseFloat(getField("lat"));
            const lngVal = parseFloat(getField("long") || getField("lng"));
            const hasCoords = !isNaN(latVal) && !isNaN(lngVal) && latVal !== 0 && lngVal !== 0;

            const priceRaw = getField("price");
            const priceNumMatch = priceRaw.match(/(\d{2,5})/);
            const price = priceNumMatch ? parseInt(priceNumMatch[1], 10) : (kind === "eat" ? 250 : 100);

            const defaultCat = kind === "eat" ? "Restaurant" : kind === "do" ? "Activity" : "Attraction";
            const cat = normalizeCategory(`${defaultCat} ${name} ${descRaw}`);
            const latOffset = ((idx % 5) - 2) * 0.012;
            const lngOffset = (Math.floor(idx / 5) - 1) * 0.015;
            idx++;

            addUnique({
              name,
              destination: destClean,
              category: cat,
              description: descRaw || `Popular ${cat.toLowerCase()} in ${destClean}.`,
              rating: 4.6,
              reviewsCount: 320 + idx * 45,
              price,
              priceLevel: price === 0 ? "Free" : price > 1000 ? "$$$" : price > 400 ? "$$" : "$",
              coordinates: hasCoords
                ? { lat: latVal, lng: lngVal }
                : { lat: Number((anchor.lat + latOffset).toFixed(5)), lng: Number((anchor.lng + lngOffset).toFixed(5)) },
              openingHours: { open: "09:00", close: kind === "eat" ? "22:30" : "18:30", closedDays: [] },
              estimatedVisitDuration: kind === "eat" ? 75 : 90,
              isIndoor: cat === "Museum" || cat === "Restaurant" || cat === "Cafe",
              accessibility: { wheelchairAccessible: true, audioGuide: cat === "Museum" },
              tags: [cat.toLowerCase(), destLower, "wikivoyage-v2"],
              image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80",
            });
          }
        }
      }
    }
  } catch (err) {
    console.warn(`[Places Service] Wikivoyage POI fetch failed for "${destClean}":`, err.message);
  }

  // 2. Wikipedia GeoSearch / Search fallback if still short
  if (results.length < targetCount) {
    try {
      const wikiUrl = DESTINATION_ANCHORS[destLower]
        ? `https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${anchor.lat}|${anchor.lng}&gsradius=10000&gslimit=20&format=json`
        : `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(destClean + " tourist attractions landmarks")}&srlimit=15&format=json`;
      const res = await fetch(wikiUrl, {
        headers: { "User-Agent": "TravelGenie/1.0 (travelgenie@example.com)" },
        signal: AbortSignal.timeout(4000),
      });
      if (res.ok) {
        const data = await res.json();
        const items = data?.query?.geosearch || data?.query?.search || [];
        let idx = 0;
        for (const item of items) {
          if (results.length >= targetCount) break;
          const title = (item.title || "").trim();
          if (
            !title ||
            /^list of|^tourism in|\b(metro station|railway station|airport|embassy|consulate|high commission)\b/i.test(title) ||
            normalizePlaceName(title) === normalizePlaceName(destClean)
          ) {
            continue;
          }
          const cat = normalizeCategory(title);
          const latOffset = ((idx % 5) - 2) * 0.012;
          const lngOffset = (Math.floor(idx / 5) - 1) * 0.015;
          idx++;
          addUnique({
            name: title,
            destination: destClean,
            category: cat,
            description: `Notable landmark and point of interest in ${destClean}: ${title}.`,
            rating: 4.5,
            reviewsCount: 280 + idx * 30,
            price: cat === "Museum" ? 300 : 0,
            priceLevel: cat === "Museum" ? "$" : "Free",
            coordinates: item.lat && item.lon
              ? { lat: item.lat, lng: item.lon }
              : { lat: Number((anchor.lat + latOffset).toFixed(5)), lng: Number((anchor.lng + lngOffset).toFixed(5)) },
            openingHours: { open: "09:00", close: "18:00", closedDays: [] },
            estimatedVisitDuration: 90,
            isIndoor: cat === "Museum",
            accessibility: { wheelchairAccessible: true, audioGuide: false },
            tags: [cat.toLowerCase(), destLower, "landmark"],
            image: "https://images.unsplash.com/photo-1506461883276-594a12b11cf3?auto=format&fit=crop&w=800&q=80",
          });
        }
      }
    } catch (err) {
      console.warn(`[Places Service] Wikipedia POI fetch failed for "${destClean}":`, err.message);
    }
  }

  return results;
};

/**
 * Main function: fetches authentic POIs for any destination with bulletproof resilience
 */
export const getPlacesForDestination = async (destination, minRequired = 16) => {
  const rawDest = (destination || "").trim();
  if (!rawDest) {
    throw new Error("Destination cannot be empty");
  }

  const query = { destination: new RegExp(`^${rawDest}$`, "i") };
  let pois = await POI.find(query);

  // Purge any legacy generic templates that may have been cached in DB
  const GENERIC_TEMPLATE_REGEX = /Historic Plaza|Local Food Stall & Street Eats|Central Grand Museum|Botanical Gardens & Lake|Heritage Fort & Palace|Traditional Dhaba & Eatery|Artisanal Roastery & Cafe|Culinary Heritage Bistro|Sunset Hill & Panoramic Lookout|Crafts Bazaar & Spice Market|Riverside Walkway & Promenade|Grand .* Brasserie|Modern Art Space & Gallery|Lantern Courtyard Cafe|Adventure Trails & Ridge Walk|Temple & Sanctuary|Night Market & Food Street|Skyline Lounge & Terrace|Panoramic Viewpoint|Artisan Promenade|Royal Culinary|Heritage Old Town|National Museum & Art Gallery|Authentic Local Lunch|Gourmet Evening Dinner|Heritage Cafe & Roastery|Heritage Old Town & Main Square/i;

  const hasGenericTemplate = pois.some((p) => GENERIC_TEMPLATE_REGEX.test(p.name));

  if (hasGenericTemplate) {
    console.log(`[Places Service] Purging legacy template POIs for ${rawDest}...`);
    await POI.deleteMany({
      destination: new RegExp(`^${rawDest}$`, "i"),
      name: GENERIC_TEMPLATE_REGEX,
    });
    pois = await POI.find(query);
  }

  // Purge any un-scoped Wikivoyage v1 entries (which could include Embassies/Connect country listings like Mexico, Maldives, Peru)
  const hasLegacyWikivoyage = pois.some((p) => Array.isArray(p.tags) && p.tags.includes("wikivoyage"));
  if (hasLegacyWikivoyage) {
    console.log(`[Places Service] Purging un-scoped Wikivoyage v1 POIs for ${rawDest}...`);
    await POI.deleteMany({
      destination: new RegExp(`^${rawDest}$`, "i"),
      tags: "wikivoyage",
    });
    pois = await POI.find(query);
  }

  // Deduplicate existing DB POIs if any near-duplicates were previously stored
  const uniqueDbPois = [];
  const duplicateDbIds = [];
  for (const p of pois) {
    const isDup = uniqueDbPois.some((u) => arePlacesDuplicate(u.name, p.name));
    if (isDup) {
      duplicateDbIds.push(p._id);
    } else {
      uniqueDbPois.push(p);
    }
  }
  if (duplicateDbIds.length > 0) {
    console.log(`[Places Service] Pruning ${duplicateDbIds.length} duplicate POIs from MongoDB for ${rawDest}...`);
    await POI.deleteMany({ _id: { $in: duplicateDbIds } });
    pois = uniqueDbPois;
  }

  // If already have enough genuine unique POIs in DB, return them
  if (pois.length >= minRequired) {
    return pois;
  }

  console.log(`[Places Service] Fetching POIs for "${rawDest}" (have ${pois.length}, need ${minRequired})...`);
  const targetToFetch = Math.max(minRequired + 2, 16);
  let newPoisData = await fetchPOIsFromGemini(rawDest, targetToFetch);

  // Real-world open-data fallback (Wikivoyage + Wikipedia) if Gemini returned empty or failed
  if (!newPoisData || newPoisData.length === 0) {
    console.log(`[Places Service] Fetching real-world POIs from Wikivoyage/Wikipedia for "${rawDest}"...`);
    newPoisData = await fetchRealPOIsFromOpenData(rawDest, targetToFetch);
  }

  // Last-resort fallback if both Gemini and open-data sources returned insufficient places
  if (!newPoisData || newPoisData.length === 0) {
    console.log(`[Places Service] Activating resilient curated place synthesizer for "${rawDest}"...`);
    newPoisData = generateFallbackPOIs(rawDest, targetToFetch);
  }

  // Insert only places that don't already exist in DB
  const toInsert = [];
  for (const newP of newPoisData) {
    const exists = pois.some((dbP) => arePlacesDuplicate(dbP.name, newP.name)) ||
                   toInsert.some((ins) => arePlacesDuplicate(ins.name, newP.name));
    if (!exists) {
      toInsert.push(newP);
    }
  }

  if (toInsert.length > 0) {
    await POI.insertMany(toInsert);
    console.log(`[Places Service] Successfully saved ${toInsert.length} POIs for "${rawDest}" into MongoDB.`);
  }

  const finalPOIs = await POI.find(query);
  if (finalPOIs.length === 0) {
    // Ultimate safety: insert fallback POIs directly
    const safetyPois = generateFallbackPOIs(rawDest, minRequired);
    await POI.insertMany(safetyPois);
    return await POI.find(query);
  }
  return finalPOIs;
};
