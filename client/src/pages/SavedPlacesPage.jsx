import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Bookmark, Star, Trash2, Plus, ArrowRight, MapPin } from "lucide-react";
import API from "../services/api";

function SavedPlacesPage() {
  const navigate = useNavigate();
  const [savedPlaces, setSavedPlaces] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadSaved = async () => {
    try {
      setLoading(true);
      const res = await API.get("/saved");
      setSavedPlaces(res.data.savedPlaces || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSaved();
  }, []);

  const handleDelete = async (id) => {
    try {
      await API.delete(`/saved/${id}`);
      setSavedPlaces(savedPlaces.filter((s) => s._id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return <div className="p-16 text-center text-[#777] dark:text-[#94a3b8]">Loading saved places...</div>;
  }

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-bold text-[#202020] dark:text-white tracking-[-0.5px]">
            Saved Places & Bucket List
          </h1>
          <p className="text-[14px] text-[#777] dark:text-[#94a3b8]">
            Your bookmarked spots ready to be incorporated into personalized itineraries
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          className="h-[46px] px-6 rounded-full bg-white dark:bg-[#14171d] border border-[#d5d5d5] dark:border-[#222731] text-[#333] dark:text-white text-[14px] font-medium hover:bg-[#fafafa] dark:hover:bg-[#1e232c] transition self-start sm:self-auto shadow-xs"
        >
          Explore More Places
        </button>
      </div>

      {savedPlaces.length === 0 ? (
        <div className="bg-white dark:bg-[#14171d] rounded-[28px] border border-[#eaeaea] dark:border-[#222731] p-12 text-center space-y-4 transition-colors">
          <div className="w-16 h-16 rounded-full bg-[#f4f4f4] dark:bg-[#1e232c] text-[#777] dark:text-[#94a3b8] mx-auto flex items-center justify-center">
            <Bookmark size={28} />
          </div>
          <h3 className="text-[18px] font-bold text-[#202020] dark:text-white">No saved places yet</h3>
          <p className="text-[14px] text-[#777] dark:text-[#94a3b8] max-w-[420px] mx-auto">
            Bookmark interesting destinations and attractions from the dashboard or search to keep them handy for your next adventure.
          </p>
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="h-[46px] px-6 rounded-full bg-[#ff573d] text-white text-[14px] font-medium hover:bg-[#f44d33] transition shadow-xs"
          >
            Explore Destinations
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {savedPlaces.map((place) => (
            <div
              key={place._id}
              className="bg-white dark:bg-[#14171d] rounded-[26px] border border-[#eaeaea] dark:border-[#222731] overflow-hidden shadow-xs hover:shadow-[0_8px_25px_rgba(0,0,0,0.15)] transition flex flex-col group"
            >
              <div className="relative h-[180px] overflow-hidden">
                <img
                  src={place.image || "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80"}
                  alt={place.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <button
                  type="button"
                  onClick={() => handleDelete(place._id)}
                  title="Remove from saved"
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 dark:bg-black/70 backdrop-blur-md text-red-500 flex items-center justify-center hover:bg-white dark:hover:bg-black transition"
                >
                  <Trash2 size={16} />
                </button>
                <div className="absolute bottom-3 left-3 text-white">
                  <span className="text-[11px] font-semibold uppercase tracking-wider bg-black/50 px-2 py-0.5 rounded-md backdrop-blur-sm">
                    {place.destination}
                  </span>
                  <h3 className="text-[18px] font-bold mt-0.5 drop-shadow-md">{place.name}</h3>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="flex items-center gap-1 font-semibold text-[#202020] dark:text-white">
                    <Star size={15} className="text-amber-400 fill-amber-400" />
                    {place.rating || 4.8}
                  </span>
                  <span className="text-[12px] px-2.5 py-0.5 rounded-full bg-[#f4f4f4] dark:bg-[#1e232c] text-[#666] dark:text-[#94a3b8]">
                    {place.category}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/trips/new?destination=${encodeURIComponent(place.destination || place.name)}`)}
                  className="w-full h-[40px] rounded-full bg-[#ff573d] text-white text-[13px] font-medium hover:bg-[#f44d33] transition"
                >
                  Plan Trip Here
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SavedPlacesPage;
