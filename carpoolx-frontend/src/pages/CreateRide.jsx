import { useState, useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { 
  MapPin, IndianRupee, Navigation, ArrowLeft, PlusCircle, LocateFixed, Sparkles, Calendar 
} from "lucide-react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine";

import api from "../services/axios";
import DashboardLayout from "../layouts/DashboardLayout";

// --- MAP FIXES ---
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const hideRoutingPanelCSS = `
  .leaflet-routing-container { display: none !important; }
  .custom-div-icon { filter: drop-shadow(0 0 8px rgba(0,0,0,0.3)); }
`;

// --- ROUTING ENGINE ---
function RoutingMachine({ source, destination, onRouteFound }) {
  const map = useMap();
  const routingControlRef = useRef(null);

  useEffect(() => {
    if (!map || !source || !destination) return;

    const geocode = async (query) => {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${query}, Bengaluru`);
        const data = await res.json();
        return data.length > 0 ? L.latLng(data[0].lat, data[0].lon) : null;
      } catch { return null; }
    };

    const updateRoute = async () => {
      const startPoint = await geocode(source);
      const endPoint = await geocode(destination);

      if (routingControlRef.current) map.removeControl(routingControlRef.current);

      if (startPoint && endPoint) {
        routingControlRef.current = L.Routing.control({
          waypoints: [startPoint, endPoint],
          lineOptions: { styles: [{ color: "#3b82f6", weight: 6, opacity: 0.8 }] },
          addWaypoints: false,
          draggableWaypoints: false,
          fitSelectedRoutes: true,
          show: false,
          createMarker: (i, wp) => L.marker(wp.latLng, {
            icon: L.divIcon({
              className: 'custom-div-icon',
              html: `<div style="background-color: ${i === 0 ? '#3b82f6' : '#10b981'}; width: 14px; height: 14px; border-radius: 50%; border: 3px solid white;"></div>`,
              iconSize: [14, 14],
              iconAnchor: [7, 7]
            })
          })
        })
        .on('routesfound', (e) => {
            const routes = e.routes;
            const distanceInKm = routes[0].summary.totalDistance / 1000;
            onRouteFound(distanceInKm);
        })
        .addTo(map);
      }
    };

    const debounce = setTimeout(updateRoute, 1000);
    return () => {
      clearTimeout(debounce);
      if (routingControlRef.current) map.removeControl(routingControlRef.current);
    };
  }, [map, source, destination, onRouteFound]);

  return null;
}

export default function CreateRide() {
  const navigate = useNavigate();
  
  // Updated form state to include rideStartTime
  const [form, setForm] = useState({ 
    source: "", 
    destination: "", 
    fare: "", 
    availableSeats: 1,
    rideStartTime: "" 
  });
  
  const [suggestedFare, setSuggestedFare] = useState(null);
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const driverId = localStorage.getItem("userId");

  const RATE_PER_KM = 8;

  // 3D Tilt Logic
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

  const handleRouteFound = (distanceKm) => {
    const calculation = Math.round(distanceKm * RATE_PER_KM);
    setSuggestedFare(calculation);
  };

  const applySuggestedFare = () => {
    setForm(prev => ({ ...prev, fare: suggestedFare }));
  };

  const fetchCurrentLocation = () => {
    if (!navigator.geolocation) return;
    setGpsLoading(true);
    
    navigator.geolocation.getCurrentPosition(async (position) => {
      const { latitude, longitude } = position.coords;
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
        const data = await res.json();
        const address = data.address.suburb || data.address.neighbourhood || data.address.road || "Current Location";
        setForm(prev => ({ ...prev, source: address }));
      } catch (err) {
        console.error("Geocoding failed", err);
      } finally {
        setGpsLoading(false);
      }
    }, () => setGpsLoading(false));
  };

  useEffect(() => {
    fetchCurrentLocation();
  }, []);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: name === "availableSeats" ? Math.max(1, Math.min(5, Number(value))) : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Backend expects LocalDateTime (ISO 8601), datetime-local input provides exactly that
      await api.post("/rides", { 
        driverId: Number(driverId), 
        ...form, 
        fare: Number(form.fare), 
        availableSeats: Number(form.availableSeats) 
      });
      navigate("/rides/my");
    } catch (err) { 
      alert(err.response?.data?.message || "Failed to create ride"); 
    } finally { 
      setLoading(false); 
    }
  };

  return (
    <DashboardLayout>
      <style>{hideRoutingPanelCSS}</style>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-6xl mx-auto p-4 lg:p-10">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <motion.div initial={{ x: -30 }} animate={{ x: 0 }}>
            <span className="text-blue-600 font-black text-[10px] uppercase tracking-[0.4em] mb-2 block">Mission Control</span>
            <h2 className="text-5xl font-black text-gray-900 tracking-tighter">New Journey</h2>
          </motion.div>
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 font-black text-xs uppercase tracking-widest text-gray-400 hover:text-red-500 transition-colors">
            <ArrowLeft size={16} /> Abort Mission
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          <div className="lg:col-span-6 space-y-12">
            <form onSubmit={handleSubmit} className="space-y-12">
              <div className="grid grid-cols-1 gap-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  {/* ORIGIN FIELD */}
                  <div className="relative group">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 block group-focus-within:text-blue-600">Origin</label>
                    <div className="relative border-b-2 border-gray-100 group-focus-within:border-blue-600 transition-all duration-500">
                      <MapPin className="absolute left-0 top-1/2 -translate-y-1/2 text-blue-500" size={20} />
                      <input name="source" value={form.source} onChange={handleChange} required className="w-full bg-transparent pl-10 pr-12 py-4 outline-none text-xl font-bold text-gray-800" placeholder={gpsLoading ? "Locating..." : "Origin..."} />
                      <button type="button" onClick={fetchCurrentLocation} className={`absolute right-0 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-blue-50 transition-colors ${gpsLoading ? 'animate-spin text-blue-400' : 'text-gray-300 hover:text-blue-500'}`}>
                        <LocateFixed size={18} />
                      </button>
                    </div>
                  </div>

                  {/* DESTINATION FIELD */}
                  <div className="relative group">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 block group-focus-within:text-emerald-600">Destination</label>
                    <div className="relative border-b-2 border-gray-100 group-focus-within:border-emerald-500 transition-all duration-500">
                      <Navigation className="absolute left-0 top-1/2 -translate-y-1/2 text-emerald-500" size={20} />
                      <input name="destination" value={form.destination} onChange={handleChange} required className="w-full bg-transparent pl-10 pr-4 py-4 outline-none text-xl font-bold text-gray-800" placeholder="Where to?" />
                    </div>
                  </div>
                </div>

                {/* NEW DATE AND TIME FIELD */}
                <div className="relative group">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 block group-focus-within:text-indigo-500">Launch Schedule</label>
                  <div className="relative border-b-2 border-gray-100 group-focus-within:border-indigo-500 transition-all duration-500">
                    <Calendar className="absolute left-0 top-1/2 -translate-y-1/2 text-indigo-500" size={20} />
                    <input 
                      type="datetime-local" 
                      name="rideStartTime" 
                      value={form.rideStartTime} 
                      onChange={handleChange} 
                      required 
                      className="w-full bg-transparent pl-10 pr-4 py-4 outline-none text-xl font-bold text-gray-800 focus:text-indigo-600" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  {/* FARE FIELD */}
                  <div className="relative group">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 block group-focus-within:text-amber-500">Fare (Credits)</label>
                    <div className="relative border-b-2 border-gray-100 group-focus-within:border-amber-500 transition-all duration-500">
                      <IndianRupee className="absolute left-0 top-1/2 -translate-y-1/2 text-amber-500" size={20} />
                      <input type="number" name="fare" value={form.fare} onChange={handleChange} required className="w-full bg-transparent pl-10 pr-4 py-4 outline-none text-xl font-bold text-gray-800" placeholder="0.00" />
                    </div>
                    
                    <AnimatePresence>
                      {suggestedFare && Number(form.fare) !== suggestedFare && (
                        <motion.button
                          type="button"
                          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 5 }}
                          onClick={applySuggestedFare}
                          className="mt-3 flex items-center gap-2 text-[9px] font-black text-amber-600 bg-amber-50 px-3 py-1.5 rounded-full hover:bg-amber-100 transition-all uppercase tracking-tighter border border-amber-100 shadow-sm"
                        >
                          <Sparkles size={12} fill="currentColor" /> Suggestion: ₹{suggestedFare} (Click to apply)
                        </motion.button>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* SEATS SELECTOR */}
                  <div className="relative">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 block">Seats</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button key={num} type="button" onClick={() => setForm({...form, availableSeats: num})} className={`flex-1 py-4 rounded-xl font-black text-xs transition-all border-2 ${form.availableSeats === num ? "bg-blue-600 border-blue-600 text-white" : "bg-white border-gray-100 text-gray-400"}`}>{num}</button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled={loading} className="w-full bg-gray-900 text-white p-7 rounded-[2.5rem] font-black text-xs uppercase tracking-[0.4em] relative overflow-hidden group">
                <div className="absolute inset-0 bg-blue-600 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                <span className="relative z-10 flex items-center justify-center gap-3">
                  {loading ? "Transmitting..." : <><PlusCircle size={18}/> Launch Ride</>}
                </span>
              </motion.button>
            </form>
          </div>

          {/* MAP PREVIEW */}
          <div className="lg:col-span-6 h-[600px] flex items-start justify-center">
            <div className="w-full h-full perspective-1000 sticky top-10">
              <motion.div
                onMouseMove={handleMouseMove} onMouseLeave={() => { x.set(0); y.set(0); }}
                style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
                className="w-full h-full bg-gray-900 rounded-[3.5rem] p-4 text-white relative overflow-hidden shadow-2xl"
              >
                <div className="absolute inset-0 rounded-[3.5rem] overflow-hidden opacity-60">
                  <MapContainer center={[12.9716, 77.5946]} zoom={12} style={{ height: "100%", width: "100%" }} zoomControl={false}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <RoutingMachine 
                      source={form.source} 
                      destination={form.destination} 
                      onRouteFound={handleRouteFound}
                    />
                  </MapContainer>
                </div>
                
                <div className="relative z-10 pointer-events-none h-full flex flex-col justify-between p-6">
                  <div className="bg-gray-900/80 p-4 rounded-2xl backdrop-blur-md border border-white/10 w-fit">
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.3em] mb-1">Live Map Feed</p>
                    <h4 className="text-xl font-black tracking-tighter uppercase truncate max-w-[250px]">{form.source || "GPS Offline"}</h4>
                  </div>
                  
                  <div className="bg-gray-900/80 p-6 rounded-[2rem] backdrop-blur-md border border-white/10 flex justify-between items-end">
                    <div>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Target Path</p>
                      <p className="text-lg font-black text-emerald-400 truncate max-w-[150px]">{form.destination || "Awaiting Target"}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Final Fare</p>
                      <p className="text-3xl font-black italic">₹{form.fare || "0"}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>
    </DashboardLayout>
  );
}