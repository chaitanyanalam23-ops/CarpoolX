import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { 
  LayoutDashboard, User, PlusCircle, 
  Search, ListChecks, LogOut, ChevronLeft, ChevronRight, Sparkles 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { useAuth } from "../auth/AuthContext";

export default function Sidebar() {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  // const {logout} =useAuth();
 const logout = async () => {
    const token = localStorage.getItem("token");
    
    if (token) {
      try {
        // Use the full path matching your @RequestMapping
        await axios.post("http://localhost:8080/api/auth/logout", {}, {
          headers: { 
            Authorization: `Bearer ${token}` 
          }
        });
        console.log("Token blacklisted successfully");
      } catch (error) {
        // If the token is already expired or server is down, we still clear local state
        console.error("Backend logout failed:", error.response?.data || error.message);
      }
    }

    // Always clear local storage at the end
    localStorage.clear();
    navigate("/login");
    // setUser(null);
  };

  const navItems = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/profile", label: "Profile", icon: User },
    { to: "/rides/create", label: "Create Ride", icon: PlusCircle },
    { to: "/rides/available", label: "Available Rides", icon: Search },
    { to: "/rides/my", label: "My Rides", icon: ListChecks },
  ];

  return (
    <motion.div
      initial={false}
      animate={{ 
        width: collapsed ? 100 : 280,
        transition: { type: "spring", stiffness: 200, damping: 25 }
      }}
      className="bg-[#0B0F1A] text-gray-400 min-h-screen flex flex-col relative z-30 shadow-[10px_0_30px_rgba(0,0,0,0.3)] border-r border-white/5"
    >
      {/* GLOWING TOGGLE BUTTON */}
      <motion.button 
        whileHover={{ scale: 1.2, backgroundColor: "#2563eb" }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-4 top-10 bg-gray-800 text-white rounded-xl p-2 border border-white/10 z-50 shadow-xl backdrop-blur-md"
      >
        {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
      </motion.button>

      {/* BRANDING LOGO */}
      <div className="flex items-center h-24 px-8 mb-4">
        <motion.div 
          layout
          className="bg-blue-600 p-2.5 rounded-2xl shadow-[0_0_20px_rgba(37,99,235,0.4)]"
        >
          <Sparkles className="text-white w-6 h-6" />
        </motion.div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="ml-4 overflow-hidden"
            >
              <h1 className="text-xl font-black text-white tracking-tighter whitespace-nowrap">
                CARPOOL<span className="text-blue-500">X</span>
              </h1>
              <p className="text-[8px] font-black text-blue-500/50 uppercase tracking-[0.3em]">V2.0 Protocol</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* NAVIGATION LINKS */}
      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item, index) => (
          <NavLink
            key={item.to}
            to={item.to}
            className="relative group no-underline"
          >
            {({ isActive }) => (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`
                  relative flex items-center h-14 rounded-2xl transition-all duration-300 px-4
                  ${isActive ? "text-white" : "hover:text-white hover:bg-white/5"}
                `}
              >
                {/* ACTIVE BACKGROUND PILL */}
                {isActive && (
                  <motion.div 
                    layoutId="activePill"
                    className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-500 rounded-2xl shadow-[0_10px_20px_rgba(37,99,235,0.3)]"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}

                <div className="relative z-10 flex items-center gap-4">
                  <item.icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${isActive ? "text-white" : "text-gray-500 group-hover:text-blue-400"}`} />
                  {!collapsed && (
                    <motion.span 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="font-bold text-xs uppercase tracking-widest whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </div>

                {/* HOVER INDICATOR DOT */}
                {!isActive && (
                  <div className="absolute left-0 w-1 h-0 bg-blue-500 group-hover:h-6 transition-all duration-300 rounded-full" />
                )}
              </motion.div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* SIGN OUT SECTION */}
      <div className="p-6">
        <motion.button
          whileHover={{ backgroundColor: "rgba(239, 68, 68, 0.1)", color: "#ef4444" }}
          onClick={logout}
          className="group flex items-center gap-4 w-full h-14 px-4 rounded-2xl transition-all text-gray-500 font-bold"
        >
          <div className="relative">
             <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
             <motion.div 
               animate={{ scale: [1, 1.2, 1], opacity: [0, 0.5, 0] }}
               transition={{ repeat: Infinity, duration: 2 }}
               className="absolute inset-0 bg-red-500 rounded-full blur-md"
             />
          </div>
          {!collapsed && (
            <span className="text-xs uppercase tracking-widest">Sign Out</span>
          )}
        </motion.button>
      </div>

      {/* DECORATIVE BOTTOM BLUR */}
      <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-blue-600/5 to-transparent pointer-events-none" />
    </motion.div>
  );
}