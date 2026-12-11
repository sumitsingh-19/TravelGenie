import POI from "../models/POI.js";

export const getFeaturedDestinations = async (req, res) => {
  try {
    const destinations = [
      {
        name: "Paris",
        country: "France",
        tagline: "The City of Light, Art & Culinary Elegance",
        rating: 4.8,
        startingBudget: 45000,
        currency: "INR",
        image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
        tags: ["Romantic", "Culture", "Art", "Sightseeing"],
      },
      {
        name: "Goa",
        country: "India",
        tagline: "Golden Sands, Portuguese Heritage & Sunsets",
        rating: 4.7,
        startingBudget: 15000,
        currency: "INR",
        image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80",
        tags: ["Beaches", "Nightlife", "Relaxation", "Seafood"],
      },
      {
        name: "Manali",
        country: "India",
        tagline: "Snowy Alpine Peaks, Valleys & Adventure",
        rating: 4.6,
        startingBudget: 18000,
        currency: "INR",
        image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=80",
        tags: ["Mountains", "Adventure", "Nature", "Snow"],
      },
      {
        name: "Jaipur",
        country: "India",
        tagline: "Royal Palaces, Grand Forts & Rich Heritage",
        rating: 4.7,
        startingBudget: 16000,
        currency: "INR",
        image: "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80",
        tags: ["Heritage", "Architecture", "Palaces", "Culture"],
      },
      {
        name: "Bali",
        country: "Indonesia",
        tagline: "Tropical Terraces, Serene Temples & Coastal Vibes",
        rating: 4.8,
        startingBudget: 38000,
        currency: "INR",
        image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
        tags: ["Tropical", "Beaches", "Culture", "Wellness"],
      },
      {
        name: "Tokyo",
        country: "Japan",
        tagline: "Futuristic Metropolis Meets Ancient Traditions",
        rating: 4.9,
        startingBudget: 65000,
        currency: "INR",
        image: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80",
        tags: ["Urban", "Technology", "Food", "Shrines"],
      },
      {
        name: "Kashmir",
        country: "India",
        tagline: "Paradise on Earth with Mirrored Lakes & Gondolas",
        rating: 4.8,
        startingBudget: 22000,
        currency: "INR",
        image: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=800&q=80",
        tags: ["Lakes", "Scenic", "Mountains", "Romantic"],
      },
      {
        name: "Dubai",
        country: "UAE",
        tagline: "Skyline Marvels, Desert Safaris & Modern Luxury",
        rating: 4.7,
        startingBudget: 55000,
        currency: "INR",
        image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
        tags: ["Luxury", "Shopping", "Desert", "Modern"],
      },
    ];

    res.json({ destinations });
  } catch (error) {
    console.error("Get featured destinations error:", error);
    res.status(500).json({ message: "Failed to fetch destinations" });
  }
};

export const searchPOIs = async (req, res) => {
  try {
    const { destination, category, q } = req.query;
    const filter = {};

    if (destination) {
      filter.destination = new RegExp(destination.trim(), "i");
    }
    if (category && category !== "All") {
      filter.category = category;
    }
    if (q) {
      filter.$or = [
        { name: new RegExp(q.trim(), "i") },
        { description: new RegExp(q.trim(), "i") },
        { tags: new RegExp(q.trim(), "i") },
      ];
    }

    const pois = await POI.find(filter);
    res.json({ pois });
  } catch (error) {
    console.error("Search POIs error:", error);
    res.status(500).json({ message: "Failed to search POIs" });
  }
};

export const getPOIsByDestination = async (req, res) => {
  try {
    const { destination } = req.params;
    const pois = await POI.find({
      destination: new RegExp(destination.trim(), "i"),
    });
    res.json({ pois });
  } catch (error) {
    console.error("Get destination POIs error:", error);
    res.status(500).json({ message: "Failed to fetch destination POIs" });
  }
};
