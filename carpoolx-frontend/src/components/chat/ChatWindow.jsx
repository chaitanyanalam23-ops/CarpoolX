import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Send, Lock, ShieldCheck, User as UserIcon, Hash, 
  MessageSquare, Sparkles, X, Loader2, ChevronLeft 
} from "lucide-react";
import api from "../../services/axios";
import { useChat } from "../../context/ChatContext";

export default function ChatWindow() {
  const { activeRoom, setActiveRoom } = useChat(); // Added setActiveRoom to handle "Back"
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [chatTitle, setChatTitle] = useState("Chat");
  const messagesEndRef = useRef(null);

  const [starters, setStarters] = useState([]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const userId = Number(localStorage.getItem("userId"));
  const isActive = Boolean(activeRoom?.active);
  const isGroup = activeRoom?.type === "GROUP";

  // --- EXISTING LOGIC (FETCHING/SENDING) REMAINS THE SAME ---
  const fetchMessages = async () => {
    if (!activeRoom?.id) return;
    try {
      const res = await api.get(`/chats/${activeRoom.id}/messages`, { params: { userId } });
      const data = Array.isArray(res.data) ? res.data : res.data?.content || [];
      setMessages(data);
      scrollToBottom();
    } catch { setMessages([]); }
  };

  const fetchAiStarters = async () => {
    if (!activeRoom?.id) return;
    try {
      setIsAiLoading(true);
      const res = await api.get(`/chat/ai/${activeRoom.id}/starters`, { params: { userId } });
      setStarters(res.data || []);
    } catch (err) { console.error("AI Starters failed", err); } 
    finally { setIsAiLoading(false); }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    setStarters([]); 
    return () => clearInterval(interval);
  }, [activeRoom?.id]);

  useEffect(() => {
    if (!activeRoom) return;
    if (isGroup) {
      setChatTitle(`Ride #${activeRoom.ride?.id}`);
    } else {
      const otherUserId = activeRoom.participants?.find((id) => id !== userId);
      if (!otherUserId) return;
      api.get(`/users/${otherUserId}`)
        .then(res => setChatTitle(`${res.data.firstName} ${res.data.lastName}`))
        .catch(() => setChatTitle("Private Chat"));
    }
  }, [activeRoom]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const sendMessage = async () => {
    if (!text.trim() || !isActive) return;
    try {
      const res = await api.post("/chats/send", {
        chatRoomId: activeRoom.id,
        senderId: userId,
        message: text,
      });
      setMessages(prev => [...prev, res.data]);
      setText("");
      setStarters([]); 
      setTimeout(scrollToBottom, 100);
    } catch { alert("Failed to send message"); }
  };

  // --- UI COMPONENTS ---

  if (!activeRoom) {
    return (
      <div className="hidden md:flex h-full flex-col items-center justify-center bg-gray-50 text-gray-400 p-8 text-center">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white p-6 rounded-full shadow-sm mb-4">
          <MessageSquare size={48} className="text-gray-200" />
        </motion.div>
        <h3 className="text-lg font-semibold text-gray-600">Your Conversations</h3>
        <p className="text-sm max-w-xs">Select a ride group or private chat from the list to start messaging.</p>
      </div>
    );
  }

  const myMsgColor = isGroup ? "bg-emerald-600" : "bg-blue-600";
  const headerIconBg = isGroup ? "bg-emerald-100 text-emerald-600" : "bg-blue-100 text-blue-600";

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white md:relative md:inset-auto md:h-full">
      {/* MOBILE FRIENDLY HEADER */}
      <div className="h-16 px-4 md:px-6 flex items-center justify-between border-b bg-white/90 backdrop-blur-md z-30 shadow-sm">
        <div className="flex items-center gap-2 md:gap-3">
          {/* Back Button for Mobile */}
          <button 
            onClick={() => setActiveRoom(null)}
            className="p-2 -ml-2 hover:bg-gray-100 rounded-full md:hidden"
          >
            <ChevronLeft size={24} className="text-gray-600" />
          </button>

          <div className={`p-2 rounded-xl hidden xs:block ${headerIconBg}`}>
            {isGroup ? <Hash size={18} /> : <UserIcon size={18} />}
          </div>
          
          <div className="min-w-0">
            <h3 className="font-bold text-gray-800 leading-none truncate max-w-[150px] md:max-w-none text-sm md:text-base">
              {chatTitle}
            </h3>
            <div className="flex items-center gap-1.5 mt-1">
              <span className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-green-500 animate-pulse" : "bg-gray-300"}`} />
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                {isActive ? "Live" : "Archived"}
              </span>
            </div>
          </div>
        </div>
        
        {/* ACTION AREA */}
        <div className="flex items-center gap-2">
          {isActive && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={fetchAiStarters}
              disabled={isAiLoading}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg text-[9px] font-black uppercase tracking-widest shadow-md disabled:opacity-50"
            >
              {isAiLoading ? <Loader2 size={10} className="animate-spin" /> : <Sparkles size={10} />}
              <span className="hidden sm:inline">AI Sparks</span>
              <span className="sm:hidden">Sparks</span>
            </motion.button>
          )}
        </div>
      </div>

      {/* MESSAGES AREA - Responsive Padding */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-gray-50/50 custom-scrollbar">
        <AnimatePresence initial={false}>
          {messages.map((msg, index) => {
            if (msg.systemMessage) {
              return (
                <div key={msg.id || index} className="flex justify-center my-2">
                  <span className="text-[9px] font-bold bg-gray-200/50 text-gray-500 px-3 py-1 rounded-full uppercase">
                    {msg.message}
                  </span>
                </div>
              );
            }

            const isMine = msg.senderId === userId;
            return (
              <motion.div
                key={msg.id || index}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] md:max-w-[75%] px-3 py-2 shadow-sm rounded-2xl ${
                  isMine 
                    ? `${myMsgColor} text-white rounded-tr-none` 
                    : "bg-white text-gray-800 border border-gray-100 rounded-tl-none"
                }`}>
                  {!isMine && (
                    <p className={`text-[9px] font-bold mb-0.5 uppercase ${isGroup ? 'text-emerald-500' : 'text-blue-500'}`}>
                      {msg.senderName}
                    </p>
                  )}
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* INPUT AREA - Safe Area for Mobile */}
      <div className="p-3 md:p-4 bg-white border-t border-gray-100 pb-safe relative">
        
        {/* AI SUGGESTIONS - Better Mobile Scrolling */}
        <AnimatePresence>
          {starters.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              className="absolute bottom-full left-0 w-full p-3 flex flex-col gap-2 z-20 bg-gradient-to-t from-white to-transparent"
            >
              <div className="flex justify-between items-center">
                <span className="text-[8px] font-black text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full uppercase tracking-widest flex items-center gap-1">
                  <Sparkles size={8} /> Suggested
                </span>
                <button onClick={() => setStarters([])} className="p-1 bg-white border rounded-full text-gray-400">
                  <X size={10} />
                </button>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {starters.map((starter, i) => (
                  <button
                    key={i}
                    onClick={() => setText(starter)}
                    className="whitespace-nowrap bg-white border border-purple-100 text-purple-700 px-3 py-2 rounded-xl text-[11px] font-medium shadow-sm active:bg-purple-50"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!isActive ? (
          <div className="text-center py-2 bg-gray-50 rounded-lg text-[10px] text-gray-400 border border-dashed">
            Archived Session
          </div>
        ) : (
          <div className="flex items-center gap-2 bg-gray-100 p-1.5 rounded-2xl border border-transparent focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              className="flex-1 bg-transparent px-2 py-1 outline-none text-sm text-gray-700"
              placeholder="Message..."
            />
            <button
              onClick={sendMessage}
              disabled={!text.trim()}
              className={`p-2 rounded-xl transition-all ${
                text.trim() ? `${myMsgColor} text-white` : "bg-gray-200 text-gray-400"
              }`}
            >
              <Send size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}