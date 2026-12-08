import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, MessageSquare } from "lucide-react";
import ChatRoomsList from "./ChatRoomsList";
import ChatWindow from "./ChatWindow";
import { useChat } from "../../context/ChatContext"; // Assuming useChat provides activeRoom

export default function ChatDrawer({ onClose }) {
  const drawerRef = useRef(null);
  const resizingDrawer = useRef(false);
  const resizingList = useRef(false);
  
  const { activeRoom } = useChat();

  // Screen width detection
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [drawerWidth, setDrawerWidth] = useState(isMobile ? window.innerWidth : 740);
  const [listWidth, setListWidth] = useState(300);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) setDrawerWidth(window.innerWidth);
    };

    const onMouseMove = (e) => {
      if (!drawerRef.current || isMobile) return; // Disable resizing on mobile
      const rect = drawerRef.current.getBoundingClientRect();

      if (resizingDrawer.current) {
        const newWidth = window.innerWidth - e.clientX;
        setDrawerWidth(Math.min(900, Math.max(520, newWidth)));
      }
      if (resizingList.current) {
        const newListWidth = e.clientX - rect.left;
        setListWidth(Math.min(420, Math.max(240, newListWidth)));
      }
    };

    const stopResize = () => {
      resizingDrawer.current = false;
      resizingList.current = false;
      document.body.style.userSelect = "auto";
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", stopResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", stopResize);
    };
  }, [isMobile]);

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", damping: 30, stiffness: 300 }}
      ref={drawerRef}
      style={{ width: isMobile ? "100vw" : drawerWidth }}
      className="fixed right-0 top-0 h-screen bg-white shadow-2xl md:border-l border-gray-200 flex flex-col z-[100]"
    >
      {/* Resizer Handle (Hidden on Mobile) */}
      {!isMobile && (
        <div
          onMouseDown={() => { resizingDrawer.current = true; document.body.style.userSelect = "none"; }}
          className="absolute left-0 top-0 h-full w-1.5 hover:bg-blue-500/30 cursor-col-resize transition-colors z-[110]"
        />
      )}

      {/* Header - Hide on mobile if a chat is open to give ChatWindow its own header */}
      <div className={`h-16 px-6 flex items-center justify-between border-b bg-white ${isMobile && activeRoom ? 'hidden' : 'flex'}`}>
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-bold text-gray-800">Messages</h2>
          <span className="bg-blue-100 text-blue-600 text-[10px] font-bold px-2 py-0.5 rounded-full">BETA</span>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400">
          <X size={20} />
        </button>
      </div>

      {/* Legend (Hidden on Mobile to save vertical space) */}
      {!isMobile && <ChatLegend />}

      <div className="flex flex-1 overflow-hidden relative">
        {/* Chat List */}
        <div 
          style={{ width: isMobile ? "100%" : listWidth }} 
          className={`h-full border-r border-gray-100 bg-gray-50/30 ${isMobile && activeRoom ? 'hidden' : 'block'}`}
        >
          <ChatRoomsList />
        </div>

        {/* List Resizer (Hidden on Mobile) */}
        {!isMobile && (
          <div
            onMouseDown={() => { resizingList.current = true; document.body.style.userSelect = "none"; }}
            className="w-1 hover:bg-blue-500/20 cursor-col-resize flex items-center justify-center group"
          >
            <div className="h-8 w-1 rounded-full bg-gray-200 group-hover:bg-blue-400 transition-colors" />
          </div>
        )}

        {/* Chat Window */}
        <div className={`flex-1 min-w-0 bg-white ${isMobile && !activeRoom ? 'hidden' : 'block'}`}>
          <ChatWindow />
        </div>
      </div>
    </motion.div>
  );
}

function ChatLegend() {
  return (
    <div className="h-10 px-6 hidden md:flex gap-6 items-center text-[11px] font-semibold text-gray-500 border-b bg-gray-50/50 uppercase tracking-wider">
      <div className="flex items-center gap-2"><span className="w-2 h-2 bg-emerald-500 rounded-full" /> Group</div>
      <div className="flex items-center gap-2"><span className="w-2 h-2 bg-blue-500 rounded-full" /> Private</div>
      <div className="flex items-center gap-2"><span className="w-2 h-2 bg-gray-300 rounded-full" /> Inactive</div>
    </div>
  );
}