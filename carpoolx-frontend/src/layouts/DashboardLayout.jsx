import { useChat } from "../context/ChatContext";
import ChatDrawer from "../components/chat/ChatDrawer.jsx";
import Sidebar from "../components/Sidebar.jsx";
import Topbar from "../components/Topbar.jsx";

export default function DashboardLayout({ children }) {
  const { isChatOpen, setIsChatOpen } = useChat();

  return (
    <div className="flex h-screen w-full bg-gray-50 overflow-hidden">
      {/* Left Navigation */}
      <Sidebar />

      {/* Right Content Area */}
      <div className="flex flex-col flex-1 min-w-0">
        <Topbar />

        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-8 bg-gray-50/50">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Overlays */}
      {isChatOpen && (
        <ChatDrawer onClose={() => setIsChatOpen(false)} />
      )}
    </div>
  );
}