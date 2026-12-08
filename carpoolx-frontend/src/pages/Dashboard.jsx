import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom"; // Import navigate
import { Car, Users, Activity, ChevronRight, Clock, PlusCircle, Search, MapPin } from "lucide-react";
import api from "../services/axios";
import DashboardLayout from "../layouts/DashboardLayout";

/* ---- ANIMATED NUMBER TICKER ---- */
const NumberTicker = ({ value }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseInt(value);
    if (start === end || isNaN(end)) return;

    let totalMiliseconds = 1000;
    let incrementTime = (totalMiliseconds / Math.max(end, 1));

    let timer = setInterval(() => {
      start += 1;
      setDisplayValue(start);
      if (start >= end) clearInterval(timer);
    }, incrementTime);

    return () => clearInterval(timer);
  }, [value]);

  return <span>{displayValue}</span>;
};

/* ---- STAT CARD ---- */
const StatCard = ({ title, value, icon: Icon, color, delay }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    whileHover={{ y: -8, scale: 1.02 }}
    className="bg-white p-6 rounded-[2rem] border border-gray-100 flex items-center space-x-5 shadow-sm"
  >
    <div className={`p-4 rounded-2xl ${color} bg-opacity-10`}>
      <Icon className={`w-7 h-7 ${color.replace('bg-', 'text-')}`} />
    </div>
    <div>
      <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">{title}</p>
      <h3 className="text-3xl font-black text-gray-900">
        <NumberTicker value={value} />
      </h3>
    </div>
  </motion.div>
);

export default function Dashboard() {
  const navigate = useNavigate();
  const userId = Number(localStorage.getItem("userId"));
  const [stats, setStats] = useState({ totalCreated: 0, ridesJoined: 0, activeRides: 0 });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const [driverRes, passengerRes] = await Promise.all([
        api.get(`/rides/driver/${userId}`),
        api.get(`/ride-requests/passenger/${userId}`)
      ]);

      const driverRides = driverRes.data || [];
      const passengerRequests = passengerRes.data || [];
      
      const activeDriverRides = driverRides.filter(r => ["OPEN", "IN_PROGRESS"].includes(r.status));
      const acceptedRequests = passengerRequests.filter(r => r.status === "ACCEPTED");
      const activePassengerRides = acceptedRequests.filter(r => ["OPEN", "IN_PROGRESS"].includes(r.rideStatus));

      setStats({
        totalCreated: driverRides.length,
        ridesJoined: acceptedRequests.length,
        activeRides: activeDriverRides.length + activePassengerRides.length
      });

      setRecentActivity([...driverRides, ...passengerRequests].slice(0, 5));
    } catch (err) {
      console.error("Dashboard load failed", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="p-8 max-w-7xl mx-auto space-y-10"
      >
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <motion.div initial={{ x: -20 }} animate={{ x: 0 }}>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">
              Welcome back, <span className="text-blue-600">{localStorage.getItem("name") || "User"}!</span>
            </h1>
            <p className="text-gray-500 font-medium mt-1 uppercase text-[10px] tracking-[0.2em]">
              Real-time Commute Intelligence
            </p>
          </motion.div>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/rides/create")} // FIXED LINK
            className="flex items-center gap-3 bg-blue-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-200"
          >
            <PlusCircle size={20} />
            Create New Ride
          </motion.button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <StatCard title="Rides Created" value={stats.totalCreated} icon={Car} color="bg-blue-600" delay={0.1} />
          <StatCard title="Rides Joined" value={stats.ridesJoined} icon={Users} color="bg-purple-600" delay={0.2} />
          <StatCard title="Active Now" value={stats.activeRides} icon={Activity} color="bg-emerald-600" delay={0.3} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Activity Log (Left 2 Columns) */}
          <motion.div 
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-2 bg-white rounded-[2.5rem] shadow-xl shadow-gray-100/50 border border-gray-100 overflow-hidden"
          >
            <div className="p-8 border-b border-gray-50 flex justify-between items-center">
              <h2 className="text-xl font-black text-gray-800 flex items-center uppercase tracking-tight">
                <Clock className="w-6 h-6 mr-3 text-blue-500" />
                Recent Rides
              </h2>
              <button 
                onClick={() => navigate("/rides/my")} // FIXED LINK
                className="text-xs font-black uppercase tracking-widest text-blue-600 hover:text-blue-700 transition"
              >
                View Full History
              </button>
            </div>

            <div className="p-4">
              <AnimatePresence mode="popLayout">
                {recentActivity.length === 0 ? (
                  <div className="text-center py-20">
                    <p className="text-gray-400 font-bold uppercase text-xs tracking-widest">No recent data</p>
                  </div>
                ) : (
                  <ul className="space-y-1">
                    {recentActivity.map((item, index) => (
                      <motion.li
                        key={index}
                        whileHover={{ backgroundColor: "#fbfcfd", x: 10 }}
                        className="p-5 rounded-[1.5rem] flex justify-between items-center group cursor-pointer transition-colors"
                      >
                        <div className="flex items-center space-x-5">
                          <div className="h-12 w-12 rounded-2xl bg-gray-50 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                            <Car size={22} />
                          </div>
                          <div>
                            <p className="text-sm font-black text-gray-800 uppercase tracking-tighter">
                              {item.source ? `${item.source} ➜ ${item.destination}` : "Commute Journey"}
                            </p>
                            <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1">
                              ID: #{item.rideId || "N/A"}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                          <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                            item.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' : 
                            item.status === 'OPEN' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {item.status || "PENDING"}
                          </span>
                          <ChevronRight className="w-5 h-5 text-gray-300" />
                        </div>
                      </motion.li>
                    ))}
                  </ul>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Quick Actions (Right 1 Column) */}
          <div className="space-y-6">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] ml-2">Quick Access</h3>
            <div className="grid grid-cols-1 gap-4">
              <button 
                onClick={() => navigate("/rides/available")}
                className="w-full p-6 bg-white border border-gray-100 rounded-[2rem] flex items-center gap-4 hover:border-blue-500 transition-all group"
              >
                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-all">
                  <Search size={20} />
                </div>
                <div className="text-left">
                  <p className="text-sm font-black text-gray-800 uppercase tracking-tighter">Find Rides</p>
                  <p className="text-[10px] font-medium text-gray-500">Search current availability</p>
                </div>
              </button>

              <button 
                onClick={() => navigate("/profile")}
                className="w-full p-6 bg-white border border-gray-100 rounded-[2rem] flex items-center gap-4 hover:border-blue-500 transition-all group"
              >
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl group-hover:bg-indigo-600 group-hover:text-white transition-all">
                  <MapPin size={20} />
                </div>
                <div className="text-left">
                  <p className="text-sm font-black text-gray-800 uppercase tracking-tighter">My Routes</p>
                  <p className="text-[10px] font-medium text-gray-500">Manage saved preferences</p>
                </div>
              </button>
            </div>
          </div>

        </div>
      </motion.div>
    </DashboardLayout>
  );
}