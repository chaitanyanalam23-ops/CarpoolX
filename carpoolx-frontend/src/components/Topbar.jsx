import { MessageCircle, User, Bell, Sparkles } from "lucide-react";
import { useChat } from "../context/ChatContext";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

export default function Topbar() {
  const name = localStorage.getItem("name") ?? "User";
  const { setIsChatOpen } = useChat();
  const [greeting, setGreeting] = useState("System Active");

  // Dynamic greeting based on time
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good Morning");
    else if (hour < 18) setGreeting("Good Afternoon");
    else setGreeting("Good Evening");
  }, []);

  return (
    <header className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-10 sticky top-0 z-20">
      
      {/* LEFT SIDE: DYNAMIC BREADCRUMB */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex items-center gap-3"
      >
        <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
        <div>
          <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] leading-none">
            {greeting}
          </h2>
          <p className="text-sm font-bold text-gray-800 mt-1">Terminal / <span className="text-blue-600">Overview</span></p>
        </div>
      </motion.div>

      {/* RIGHT SIDE: ACTIONS & PROFILE */}
      <div className="flex items-center space-x-8">
        
        {/* ACTION BUTTONS */}
        <div className="flex items-center gap-2">
          {/* NOTIFICATION ICON */}
          <motion.button
            whileHover={{ scale: 1.1, backgroundColor: "#f8fafc" }}
            whileTap={{ scale: 0.9 }}
            className="p-3 text-gray-400 hover:text-gray-900 rounded-2xl transition-all relative"
          >
            <Bell size={20} />
            <span className="absolute top-3 right-3 h-1.5 w-1.5 bg-red-500 rounded-full border-2 border-white" />
          </motion.button>

          {/* CHAT ICON WITH LIQUID PULSE */}
          <motion.button
            whileHover={{ scale: 1.1, backgroundColor: "rgba(37, 99, 235, 0.1)" }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsChatOpen(true)}
            className="relative p-3 text-gray-400 hover:text-blue-600 rounded-2xl transition-all group"
          >
            <MessageCircle className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            <span className="absolute top-0 right-0 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-20"></span>
              <span className="relative m-auto inline-flex rounded-full h-2 w-2 bg-blue-500 shadow-[0_0_10px_rgba(37,99,235,0.8)]"></span>
            </span>
          </motion.button>
        </div>

        {/* PROFILE SECTION */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ x: -4 }}
          className="flex items-center pl-8 border-l border-gray-100 gap-4 cursor-pointer group"
        >
          <div className="text-right hidden md:block">
            <p className="text-xs font-black text-gray-900 uppercase tracking-tighter group-hover:text-blue-600 transition-colors">
              {name}
            </p>
            <div className="flex items-center justify-end gap-1 mt-0.5">
              <Sparkles size={10} className="text-amber-500" />
              <p className="text-[9px] text-emerald-500 font-black uppercase tracking-widest">Authorized</p>
            </div>
          </div>

          <motion.div 
            whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
            className="relative"
          >
            <div className="h-11 w-11 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-200 font-black text-lg border-2 border-white ring-1 ring-gray-100">
              {name.charAt(0)}
            </div>
            {/* STATUS DOT */}
            <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-white rounded-full flex items-center justify-center shadow-sm">
               <div className="h-2 w-2 bg-emerald-500 rounded-full" />
            </div>
          </motion.div>
        </motion.div>

      </div>
    </header>
  );
}