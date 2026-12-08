import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, IndianRupee, Clock, ChevronRight, Search, Filter, X, Navigation, Calendar } from "lucide-react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine";
import api from "../services/axios";
import DashboardLayout from "../layouts/DashboardLayout";

// --- MAP STYLING & FIXES ---
const hideRoutingPanelCSS = `
  .leaflet-routing-container { display: none !important; }
  .custom-route-marker { filter: drop-shadow(0 0 4px rgba(0,0,0,0.2)); }
`;

function RoutingMachine({ source, destination }) {
  const map = useMap();
  useEffect(() => {
    if (!map || !source || !destination) return;
    const geocode = async (query) => {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${query}, Bengaluru`);
        const data = await res.json();
        return data.length > 0 ? L.latLng(data[0].lat, data[0].lon) : null;
      } catch { return null; }
    };

    let control;
    const draw = async () => {
      const start = await geocode(source);
      const end = await geocode(destination);
      if (start && end) {
        control = L.Routing.control({
          waypoints: [start, end],
          lineOptions: { styles: [{ color: "#3b82f6", weight: 6, opacity: 0.8 }] },
          createMarker: (i, wp) => L.marker(wp.latLng, {
            icon: L.divIcon({
              className: 'custom-route-marker',
              html: `<div style="background: ${i === 0 ? '#3b82f6' : '#10b981'}; width: 14px; height: 14px; border-radius: 50%; border: 3px solid white;"></div>`
            })
          }),
          addWaypoints: false,
          draggableWaypoints: false,
          show: false
        }).addTo(map);
      }
    };
    draw();
    return () => control && map.removeControl(control);
  }, [map, source, destination]);
  return null;
}

export default function AvailableRides() {
  const [rides, setRides] = useState([]);
  const [filteredRides, setFilteredRides] = useState([]); // State for search results
  const [searchQuery, setSearchQuery] = useState("");
  const [rideRequests, setRideRequests] = useState({});
  const [bookingId, setBookingId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRideForMap, setSelectedRideForMap] = useState(null);

  const passengerId = Number(localStorage.getItem("userId"));

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      await Promise.all([fetchRides(), fetchMyRequests()]);
      setIsLoading(false);
    };
    init();
  }, []);

  // --- FILTERING LOGIC ---
  useEffect(() => {
    const filtered = rides.filter(ride => 
      ride.source.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredRides(filtered);
  }, [searchQuery, rides]);

  const fetchRides = async () => {
    try {
      const res = await api.get("/rides/available");
      setRides(res.data);
      setFilteredRides(res.data);
    } catch { console.error("Failed to fetch rides"); }
  };

  const fetchMyRequests = async () => {
    try {
      const res = await api.get(`/ride-requests/passenger/${passengerId}`);
      const requestMap = {};
      res.data.forEach((req) => { requestMap[req.rideId] = req.status; });
      setRideRequests(requestMap);
    } catch { console.error("Failed to fetch ride requests"); }
  };

  // Helper to format Java LocalDateTime string
  const formatRideTime = (dateString) => {
    if (!dateString) return "TBD";
    const date = new Date(dateString);
    return {
      day: date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      time: date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
    };
  };

  const bookRide = async (rideId) => {
    try {
      setBookingId(rideId);
      await api.post("/ride-requests/request", { rideId, passengerId });
      setRideRequests((prev) => ({ ...prev, [rideId]: "PENDING" }));
    } catch (err) {
      alert(err.response?.data?.message || "Booking failed");
    } finally {
      setBookingId(null);
    }
  };

  const getButtonConfig = (rideId) => {
    const status = rideRequests[rideId];
    if (status === "PENDING") return { disabled: true, label: "Requested", color: "bg-amber-100 text-amber-600 border-amber-200" };
    if (status === "ACCEPTED") return { disabled: true, label: "Accepted", color: "bg-green-100 text-green-600 border-green-200" };
    return { disabled: false, label: "Book Ride", color: "bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-200" };
  };

  return (
    <DashboardLayout>
      <style>{hideRoutingPanelCSS}</style>
      
      {/* HEADER & SEARCH */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-800 tracking-tight">Available Rides</h2>
          <p className="text-gray-500 text-sm mt-1">Find and join active carpools in your area.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-2.5 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search by pickup point..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm w-full md:w-64" 
            />
          </div>
          <button className="p-2 bg-white border border-gray-200 rounded-xl text-gray-500 hover:bg-gray-50 transition-colors shadow-sm"><Filter size={18} /></button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => ( <div key={n} className="h-48 bg-gray-200 animate-pulse rounded-2xl" /> ))}
        </div>
      ) : filteredRides.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-gray-200 text-gray-400">
          <Search size={48} className="mb-4 opacity-20" />
          <p className="font-medium">No rides found matching your search</p>
          <button onClick={() => setSearchQuery("")} className="mt-4 text-blue-600 font-bold text-sm hover:underline">Clear Search</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredRides.map((ride) => {
              const { disabled, label, color } = getButtonConfig(ride.rideId);
              const isProcessing = bookingId === ride.rideId;
              const schedule = formatRideTime(ride.rideStartTime);

              return (
                <motion.div
                  layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                  key={ride.rideId}
                  className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-blue-500/5 transition-all group"
                >
                  {/* TOP BAR: DATE & FARE */}
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex gap-3">
                      <div className="h-12 w-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                        <Calendar size={24} />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Departure</p>
                        <p className="text-sm font-black text-gray-800">{schedule.day} • {schedule.time}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Fare</span>
                      <div className="flex items-center text-xl font-black text-gray-900"><IndianRupee size={18} />{ride.fare}</div>
                    </div>
                  </div>

                  {/* ROUTE INFO */}
                  <div className="space-y-4 relative mb-6">
                    <div className="absolute left-[9px] top-3 bottom-3 w-0.5 bg-gray-100" />
                    <div className="flex items-center gap-3 relative">
                      <div className="h-[18px] w-[18px] rounded-full bg-white border-4 border-blue-500 z-10" />
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase leading-none">Pickup</p>
                        <p className="text-sm font-bold text-gray-800 truncate">{ride.source}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 relative">
                      <div className="h-[18px] w-[18px] rounded-full bg-white border-4 border-emerald-500 z-10" />
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase leading-none">Dropoff</p>
                        <p className="text-sm font-bold text-gray-800 truncate">{ride.destination}</p>
                      </div>
                    </div>
                  </div>

                  {/* SEATS INFO */}
                  <div className="mb-6 flex items-center gap-2 text-gray-500">
                    <div className="flex -space-x-2">
                      {[...Array(ride.seatsAvailable)].map((_, i) => (
                        <div key={i} className="w-6 h-6 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-[10px] font-bold">💺</div>
                      ))}
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-tighter">{ride.seatsAvailable} seats left</span>
                  </div>

                  {/* ACTION BUTTONS */}
                  <div className="flex flex-col gap-3">
                    <button 
                      onClick={() => setSelectedRideForMap(ride)}
                      className="w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
                    >
                      <Navigation size={14} /> View Route
                    </button>
                    
                    <button
                      disabled={disabled || isProcessing}
                      onClick={() => bookRide(ride.rideId)}
                      className={`w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all border ${color}`}
                    >
                      {isProcessing ? (
                        <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>{label} {!disabled && <ChevronRight size={16} />}</>
                      )}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* MAP MODAL (REMAINS SAME AS PREVIOUS) */}
      <AnimatePresence>
        {selectedRideForMap && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 md:p-10">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedRideForMap(null)} className="absolute inset-0 bg-gray-900/60 backdrop-blur-md" />
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="relative w-full max-w-5xl h-[80vh] bg-white rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col">
              <div className="p-6 flex justify-between items-center border-b border-gray-100">
                <div>
                  <h3 className="font-black text-xl text-gray-800">Route Map</h3>
                  <p className="text-sm text-gray-500">{selectedRideForMap.source} to {selectedRideForMap.destination}</p>
                </div>
                <button onClick={() => setSelectedRideForMap(null)} className="p-3 bg-gray-100 rounded-full hover:bg-red-50 hover:text-red-500 transition-all"><X size={20} /></button>
              </div>
              <div className="flex-1 relative">
                <MapContainer center={[12.9716, 77.5946]} zoom={12} style={{ height: "100%", width: "100%" }}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <RoutingMachine source={selectedRideForMap.source} destination={selectedRideForMap.destination} />
                </MapContainer>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}