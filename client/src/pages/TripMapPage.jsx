import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Footprints,
  Bus,
  Car,
  Navigation,
  ExternalLink,
} from "lucide-react";
import API from "../services/api";

// Fix standard leaflet marker icon in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Create custom numbered pin icon
const createNumberedIcon = (number, color = "#ff573d") => {
  return L.divIcon({
    className: "custom-map-pin",
    html: `<div style="background-color: ${color}; width: 32px; height: 32px; border-radius: 50%; color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 14px; border: 2.5px solid white; box-shadow: 0 3px 10px rgba(0,0,0,0.3);">${number}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });
};

// Map Recenter Helper Component
function RecenterAutomatically({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) {
      map.setView([lat, lng], 13);
    }
  }, [lat, lng, map]);
  return null;
}

function TripMapPage() {
  const { tripId } = useParams();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [itinerary, setItinerary] = useState(null);
  const [selectedDayNum, setSelectedDayNum] = useState(1);
  const [selectedPoiCoords, setSelectedPoiCoords] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [tripRes, itinRes] = await Promise.all([
          API.get(`/trips/${tripId}`),
          API.get(`/itinerary/${tripId}`),
        ]);
        setTrip(tripRes.data.trip);
        setItinerary(itinRes.data.itinerary);
      } catch (e) {
        console.error("Map load error:", e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [tripId]);

  const activeDay = itinerary?.days?.find((d) => d.dayNumber === selectedDayNum) || itinerary?.days?.[0];
  const items = activeDay?.items || [];

  // Filter items that have valid coordinates
  const validItems = items.filter(
    (item) => item.coordinates && item.coordinates.lat && item.coordinates.lng
  );

  const polylinePositions = validItems.map((item) => [
    item.coordinates.lat,
    item.coordinates.lng,
  ]);

  // Center coordinate
  const defaultCenter =
    validItems.length > 0
      ? [validItems[0].coordinates.lat, validItems[0].coordinates.lng]
      : [48.8566, 2.3522]; // Default Paris

  if (loading) {
    return <div className="p-16 text-center text-[#777]">Loading interactive map...</div>;
  }

  return (
    <div className="space-y-6 pb-12">
      {/* TOP HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate(`/trips/${tripId}`)}
            className="w-10 h-10 rounded-full bg-white dark:bg-[#14171d] border border-[#eaeaea] dark:border-[#222731] flex items-center justify-center text-[#333] dark:text-white hover:bg-[#fafafa] dark:hover:bg-[#1e232c] transition shadow-xs"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-[26px] font-bold text-[#202020] dark:text-white tracking-[-0.5px]">
              {trip?.destination} Route Map
            </h1>
            <p className="text-[13px] text-[#777] dark:text-[#94a3b8]">
              Day-by-day geographic sequencing and travel routes
            </p>
          </div>
        </div>

        {/* DAY SELECTOR TABS */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(itinerary?.days || []).map((day) => (
            <button
              key={day.dayNumber}
              type="button"
              onClick={() => setSelectedDayNum(day.dayNumber)}
              className={`px-4 py-2 rounded-full text-[13px] font-bold transition shrink-0 ${
                selectedDayNum === day.dayNumber
                  ? "bg-[#ff573d] text-white shadow-xs"
                  : "bg-white dark:bg-[#14171d] text-[#666] dark:text-[#94a3b8] border border-[#eaeaea] dark:border-[#222731] hover:bg-[#fafafa] dark:hover:bg-[#1e232c]"
              }`}
            >
              Day {day.dayNumber}
            </button>
          ))}
        </div>
      </div>

      {/* MAP & SIDEBAR CONTAINER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[650px]">
        {/* LEFT SIDEBAR: STOPS & TRANSIT */}
        <div className="lg:col-span-4 bg-white dark:bg-[#14171d] rounded-[28px] border border-[#eaeaea] dark:border-[#222731] p-5 overflow-y-auto space-y-4 shadow-sm transition-colors">
          <div className="flex items-center justify-between pb-2 border-b border-[#eee] dark:border-[#222731]">
            <h3 className="text-[16px] font-bold text-[#202020] dark:text-white">
              Day {selectedDayNum} Itinerary Stops
            </h3>
            <span className="text-[12px] text-[#777] dark:text-[#94a3b8] font-medium">
              {validItems.length} Locations
            </span>
          </div>

          <div className="space-y-3">
            {validItems.map((item, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedPoiCoords(item.coordinates)}
                className="cursor-pointer p-3.5 rounded-2xl border border-[#eee] dark:border-[#222731] bg-white dark:bg-[#181d26] hover:border-[#ff573d] dark:hover:border-[#ff573d] hover:bg-[#fff9f8] dark:hover:bg-[#1f242e] transition group"
              >
                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#ff573d] text-white text-[12px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[14px] font-bold text-[#202020] dark:text-white truncate group-hover:text-[#ff573d]">
                        {item.name}
                      </h4>
                      <span className="text-[12px] font-semibold text-[#888] dark:text-[#64748b]">
                        {item.startTime}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#777] dark:text-[#94a3b8] mt-0.5">
                      {item.category} • {item.duration || 60} min
                    </p>

                    {idx < validItems.length - 1 && (
                      <div className="mt-2 pt-2 border-t border-[#f4f4f4] dark:border-[#222731] flex items-center gap-1.5 text-[11px] text-[#888] dark:text-[#64748b]">
                        {item.travelMode === "walking" ? (
                          <Footprints size={12} className="text-emerald-600" />
                        ) : item.travelMode === "transit" ? (
                          <Bus size={12} className="text-blue-600" />
                        ) : (
                          <Car size={12} className="text-amber-600" />
                        )}
                        <span>
                          {validItems[idx + 1]?.travelTimeFromPrevious || 15} min to next stop
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: LEAFLET MAP VIEW */}
        <div className="lg:col-span-8 rounded-[28px] overflow-hidden border border-[#eaeaea] dark:border-[#222731] shadow-sm relative z-10">
          <MapContainer
            center={defaultCenter}
            zoom={13}
            scrollWheelZoom={true}
            className="w-full h-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {selectedPoiCoords && (
              <RecenterAutomatically
                lat={selectedPoiCoords.lat}
                lng={selectedPoiCoords.lng}
              />
            )}

            {/* Polyline Route */}
            {polylinePositions.length > 1 && (
              <Polyline
                positions={polylinePositions}
                color="#ff573d"
                weight={4}
                opacity={0.8}
                dashArray="6, 8"
              />
            )}

            {/* Numbered POI Markers */}
            {validItems.map((item, idx) => (
              <Marker
                key={idx}
                position={[item.coordinates.lat, item.coordinates.lng]}
                icon={createNumberedIcon(idx + 1, "#ff573d")}
              >
                <Popup className="custom-leaflet-popup">
                  <div className="p-1 space-y-1.5 max-w-[200px]">
                    <h4 className="font-bold text-[14px] text-[#202020]">{item.name}</h4>
                    <p className="text-[12px] text-[#666]">
                      {item.startTime} - {item.endTime} ({item.category})
                    </p>
                    {item.whyRecommended && (
                      <p className="text-[11px] text-[#888] line-clamp-2">
                        {item.whyRecommended}
                      </p>
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
}

export default TripMapPage;
