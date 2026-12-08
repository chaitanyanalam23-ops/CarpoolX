import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, User, Car, MessageSquare, Clock } from "lucide-react";
import api from "../../services/axios";
import { useChat } from "../../context/ChatContext";

export default function ChatRoomsList() {
  const userId = Number(localStorage.getItem("userId"));
  const { activeRoom, setActiveRoom } = useChat();

  const [rooms, setRooms] = useState([]);
  const [userCache, setUserCache] = useState({});
  const [search, setSearch] = useState("");
  const fetchingIds = useRef(new Set());

  // --- LOGIC (REMAINS SAME) ---
  const fetchUserName = async (id) => {
    if (!id || userCache[id] || fetchingIds.current.has(id)) return;
    fetchingIds.current.add(id);
    try {
      const res = await api.get(`/users/${id}`);
      const fullName = `${res.data.firstName} ${res.data.lastName}`;
      setUserCache((prev) => ({ ...prev, [id]: fullName }));
    } catch (err) {
      console.error(`Failed to fetch user ${id}:`, err);
    } finally {
      fetchingIds.current.delete(id);
    }
  };

  const loadRooms = async () => {
    try {
      const res = await api.get(`/chat-rooms/user/${userId}`);
      const sorted = [...res.data].sort((a, b) => {
        if (b.active !== a.active) return b.active ? 1 : -1;
        return b.id - a.id;
      });
      setRooms(sorted);
      res.data.forEach((room) => {
        if (room.type === "PRIVATE") {
          const otherId = room.userAId === userId ? room.userBId : room.userAId;
          if (otherId && !userCache[otherId]) fetchUserName(otherId);
        }
      });
    } catch (err) { console.error("Error loading chat rooms:", err); }
  };

  useEffect(() => {
    loadRooms();
    const interval = setInterval(loadRooms, 5000);
    return () => clearInterval(interval);
  }, []);

  // --- MOBILE RESPONSIVE CLASS ---
  // Hide the list on small screens if a room is currently selected
  const containerClass = `h-full flex flex-col bg-white overflow-hidden ${
    activeRoom ? "hidden md:flex" : "flex"
  }`;

  return (
    <div className={containerClass}>
      {/* HEADER: Title & Search */}
      <div className="p-4 md:p-6 border-b border-gray-100 bg-white">
        <h2 className="text-xl font-black text-gray-800 mb-4 px-1">Messages</h2>
        <div className="relative group">
          <Search className="absolute left-3 top-3 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={18} />
          <input
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-transparent rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all shadow-inner"
            placeholder="Search people or rides..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* LIST AREA */}
      <div className="flex-1 overflow-y-auto custom-scrollbar bg-white">
        <div className="py-2">
          <AnimatePresence>
            {rooms
              .filter((room) => {
                let name = room.type === "GROUP" 
                  ? `Ride ${room.ride?.id}` 
                  : (userCache[room.userAId === userId ? room.userBId : room.userAId] || "");
                return name.toLowerCase().includes(search.toLowerCase());
              })
              .map((room, index) => {
                const isSelected = activeRoom?.id === room.id;
                const isGroup = room.type === "GROUP";
                const otherId = room.userAId === userId ? room.userBId : room.userAId;
                
                const title = isGroup 
                  ? `Ride #${room.ride?.id}` 
                  : (userCache[otherId] || "Loading...");
                
                const subTitle = isGroup ? room.ride?.source : "Private Chat";

                return (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={room.id}
                    onClick={() => setActiveRoom(room)}
                    className={`relative flex items-center gap-4 p-4 mx-3 my-1 rounded-2xl cursor-pointer transition-all active:scale-[0.98] ${
                      isSelected 
                        ? "bg-blue-600 shadow-lg shadow-blue-100" 
                        : "hover:bg-gray-50 group"
                    }`}
                  >
                    {/* Icon / Avatar */}
                    <div className={`h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 transition-all ${
                      isSelected ? "bg-white/20 text-white" : isGroup ? "bg-emerald-100 text-emerald-600" : "bg-blue-100 text-blue-600"
                    }`}>
                      {isGroup ? <Car size={22} /> : <User size={22} />}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-0.5">
                        <h4 className={`text-sm font-bold truncate ${isSelected ? "text-white" : "text-gray-800"}`}>
                          {title}
                        </h4>
                        {!room.active && (
                          <Clock size={12} className={isSelected ? "text-white/60" : "text-gray-400"} />
                        )}
                      </div>
                      <p className={`text-[11px] truncate uppercase tracking-tight ${isSelected ? "text-blue-100" : "text-gray-400 font-bold"}`}>
                        {subTitle}
                      </p>
                    </div>

                    {/* Status Dot */}
                    {room.active && (
                      <span className={`h-2.5 w-2.5 rounded-full border-2 ${
                        isSelected ? "bg-white border-blue-600" : "bg-green-500 border-white"
                      }`} />
                    )}
                    
                    {!room.active && !isSelected && (
                      <div className="absolute inset-0 bg-white/40 pointer-events-none rounded-2xl" />
                    )}
                  </motion.div>
                );
              })}
          </AnimatePresence>
        </div>

        {rooms.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-gray-400 p-8 text-center">
            <div className="bg-gray-50 p-6 rounded-full mb-4">
              <MessageSquare size={32} className="opacity-20" />
            </div>
            <p className="text-sm font-medium">No conversations yet</p>
            <p className="text-[11px] mt-1">Your ride groups and private chats will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}