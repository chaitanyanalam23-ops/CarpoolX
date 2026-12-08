import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Car,
  User as UserIcon,
  MessageCircle,
  Users,
  Play,
  CheckCircle,
  XCircle,
  ChevronRight,
  MapPin,
  Calendar,
  Clock,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import api from "../services/axios";
import DashboardLayout from "../layouts/DashboardLayout";
import { useChat } from "../context/ChatContext";

export default function MyRides() {
  const userId = Number(localStorage.getItem("userId"));
  const [activeTab, setActiveTab] = useState("PASSENGER");

  // Data States
  const [passengerRequests, setPassengerRequests] = useState([]);
  const [driverRides, setDriverRides] = useState([]);
  const [rideRequests, setRideRequests] = useState([]);
  const [selectedRideId, setSelectedRideId] = useState(null);

  // Pagination States
  const ITEMS_PER_PAGE = 5;
  const [pPage, setPPage] = useState(1);
  const [drPage, setDrPage] = useState(1);
  const [reqPage, setReqPage] = useState(1);

  const { setIsChatOpen, setActiveRoom } = useChat();

  /* ================= HELPERS ================= */
  const paginate = (data, currentPage) => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return data.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  };
  const totalPages = (data) => Math.ceil(data.length / ITEMS_PER_PAGE);

  /* ================= CHAT LOGIC ================= */
  const openGroupChat = async (rideId) => {
    try {
      const res = await api.post("/chat-rooms/group", { rideId, userId });
      setActiveRoom(res.data);
      setIsChatOpen(true);
    } catch {
      alert("Failed to open group chat");
    }
  };

  const openPrivateChat = async (rideId, targetUserId) => {
    if (!targetUserId) return;
    try {
      const res = await api.post("/chat-rooms/private", {
        rideId,
        requesterId: userId,
        targetUserId,
      });
      setActiveRoom(res.data);
      setIsChatOpen(true);
    } catch {
      alert("Failed to open private chat");
    }
  };

  /* ================= DATA FETCHING ================= */
  const fetchPassengerRequests = async () => {
    try {
      const res = await api.get(`/ride-requests/passenger/${userId}`);
      const priority = {
        ACCEPTED: 1,
        PENDING: 2,
        COMPLETED: 3,
        REJECTED: 4,
        CANCELLED: 5,
      };
      setPassengerRequests(
        res.data.sort(
          (a, b) => (priority[a.status] || 99) - (priority[b.status] || 99),
        ),
      );
    } catch {
      console.error("Load failed");
    }
  };

  const fetchDriverRides = async () => {
    try {
      const res = await api.get(`/rides/driver/${userId}`);
      const priority = {
        OPEN: 1,
        FULL: 3,
        IN_PROGRESS: 3,
        COMPLETED: 4,
        CANCELLED: 5,
      };
      setDriverRides(
        res.data.sort(
          (a, b) => (priority[a.status] || 99) - (priority[b.status] || 99),
        ),
      );
    } catch {
      console.error("Load failed");
    }
  };

  const fetchRideRequests = async (rideId) => {
    try {
      const res = await api.get(`/ride-requests/ride/${rideId}`);
      setRideRequests(res.data);
    } catch {
      alert("Failed to load requests");
    }
  };

  /* ================= ACTIONS ================= */
  const handleSelectRide = (rideId) => {
    setSelectedRideId(rideId);
    setReqPage(1);
    fetchRideRequests(rideId);
  };

  const handleRideAction = async (action, id) => {
    try {
      if (action === "start") {
        await api.post(`/rides/${id}/start`, null, {
          params: { driverId: userId },
        });
      } else if (action === "complete") {
        await api.post(`/rides/${id}/complete`, null, {
          params: { driverId: userId },
        });
        setSelectedRideId(null);
      } else if (action === "cancel") {
        if (
          !window.confirm(
            "Are you sure you want to cancel this entire journey?",
          )
        )
          return;
        await api.post(`/rides/${id}/cancel`, null, {
          params: { driverId: userId },
        });
        setSelectedRideId(null);
      }
      fetchDriverRides();
    } catch {
      alert(`Action ${action} failed`);
    }
  };

  const cancelPassengerRequest = async (rideId) => {
    // rename rideId to requestId for clarity
    if (!window.confirm("Cancel your request for this ride?")) return;
    // console.log(requestId);

    try {
      // 1. Added '/rides' to the path
      // 2. Used 'params' config for @RequestParam handling
      await api.post(`/rides/requests/${rideId}/cancel`, null, {
        params: { passengerId: userId },
      });

      fetchPassengerRequests();
    } catch (err) {
      console.error(err);
      alert("Failed to cancel request");
    }
  };

  useEffect(() => {
    activeTab === "PASSENGER" ? fetchPassengerRequests() : fetchDriverRides();
  }, [activeTab]);

  /* ================= STYLING HELPERS ================= */
  const getStatusMeta = (status) => {
    const map = {
      OPEN: {
        color: "bg-blue-500",
        label: "Accepting",
        icon: <Clock size={12} />,
      },
      IN_PROGRESS: {
        color: "bg-amber-500",
        label: "Live",
        icon: <Play size={12} />,
      },
      COMPLETED: {
        color: "bg-emerald-500",
        label: "Finished",
        icon: <CheckCircle size={12} />,
      },
      CANCELLED: {
        color: "bg-gray-400",
        label: "Aborted",
        icon: <XCircle size={12} />,
      },
      REJECTED: {
        color: "bg-rose-500",
        label: "Rejected",
        icon: <XCircle size={12} />,
      },
      ACCEPTED: {
        color: "bg-blue-600",
        label: "Confirmed",
        icon: <ShieldCheck size={12} />,
      },
      PENDING: {
        color: "bg-orange-500",
        label: "Waiting",
        icon: <Clock size={12} />,
      },
    };
    return map[status] || { color: "bg-gray-500", label: status, icon: null };
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto px-6 py-4">
        {/* HEADER SECTION */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="h-1 w-8 bg-blue-600 rounded-full" />
              <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.4em]">
                Personal Archive
              </p>
            </div>
            <h2 className="text-5xl font-black text-gray-900 tracking-tighter">
              My Journeys
            </h2>
          </motion.div>

          {/* TAB SWITCHER */}
          <div className="flex p-1.5 bg-gray-100 rounded-[2rem] relative w-fit shadow-inner">
            {["PASSENGER", "DRIVER"].map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setSelectedRideId(null);
                }}
                className={`relative z-10 flex items-center gap-3 px-8 py-3.5 rounded-[1.5rem] text-xs font-black uppercase tracking-widest transition-colors duration-500 ${
                  activeTab === tab
                    ? "text-white"
                    : "text-gray-400 hover:text-gray-600"
                }`}
              >
                {tab === "PASSENGER" ? (
                  <UserIcon size={16} />
                ) : (
                  <Car size={16} />
                )}
                {tab}
                {activeTab === tab && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-gray-900 rounded-[1.5rem] -z-10 shadow-xl"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "PASSENGER" ? (
            <motion.div
              key="passenger"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 gap-4"
            >
              {passengerRequests.length === 0 ? (
                <EmptyState
                  icon={<Calendar size={48} />}
                  title="Quiet Skies"
                  subtitle="You haven't booked any rides yet."
                />
              ) : (
                <>
                  {paginate(passengerRequests, pPage).map((req, i) => (
                    <PassengerCard
                      key={req.requestId}
                      req={req}
                      index={i}
                      meta={getStatusMeta(req.status)}
                      openGroupChat={openGroupChat}
                      openPrivateChat={openPrivateChat}
                      onCancel={() => cancelPassengerRequest(req.rideId)}
                    />
                  ))}
                  <PaginationControls
                    current={pPage}
                    total={totalPages(passengerRequests)}
                    onPageChange={setPPage}
                  />
                </>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="driver"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col lg:flex-row gap-8"
            >
              {/* DRIVER SIDEBAR */}
              <div className="w-full lg:w-[380px] space-y-4">
                <div className="flex items-center justify-between px-2">
                  <h3 className="font-black text-[10px] text-gray-400 uppercase tracking-widest">
                    Active Listings
                  </h3>
                  <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">
                    {driverRides.length} Total
                  </span>
                </div>
                <div className="space-y-3">
                  {driverRides.length === 0 ? (
                    <p className="text-gray-400 italic text-xs text-center py-10">
                      No rides published.
                    </p>
                  ) : (
                    paginate(driverRides, drPage).map((ride) => (
                      <motion.div
                        key={ride.rideId}
                        whileHover={{ x: 5 }}
                        onClick={() => handleSelectRide(ride.rideId)}
                        className={`p-6 rounded-[2rem] border-2 transition-all cursor-pointer relative overflow-hidden group ${
                          selectedRideId === ride.rideId
                            ? "bg-gray-900 border-gray-900 text-white shadow-2xl"
                            : "bg-white border-gray-100 hover:border-blue-200"
                        }`}
                      >
                        <div className="flex justify-between items-start mb-4">
                          <div
                            className={`px-3 py-1 rounded-full text-[9px] font-black uppercase flex items-center gap-1.5 ${
                              selectedRideId === ride.rideId
                                ? "bg-white/10 text-white"
                                : "bg-blue-50 text-blue-600"
                            }`}
                          >
                            {getStatusMeta(ride.status).icon} {ride.status}
                          </div>
                          <ChevronRight
                            size={16}
                            className={`${selectedRideId === ride.rideId ? "text-blue-400" : "text-gray-200 group-hover:text-blue-400"}`}
                          />
                        </div>
                        <p className="font-black text-lg tracking-tight leading-tight uppercase">
                          {ride.source}
                        </p>
                        <div className="h-4 w-0.5 bg-blue-500/30 my-1 ml-2" />
                        <p className="font-black text-lg tracking-tight leading-tight uppercase opacity-60">
                          {ride.destination}
                        </p>
                      </motion.div>
                    ))
                  )}
                </div>
                <PaginationControls
                  current={drPage}
                  total={totalPages(driverRides)}
                  onPageChange={setDrPage}
                />
              </div>

              {/* DRIVER MAIN PANEL */}
              <div className="flex-1 bg-white rounded-[3rem] border-2 border-gray-50 p-6 md:p-10 min-h-[600px] flex flex-col shadow-sm overflow-hidden">
                {!selectedRideId ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center opacity-30">
                    <Sparkles size={64} className="mb-6 text-blue-600" />
                    <h3 className="font-black text-2xl text-gray-900 uppercase">
                      Operational Intel
                    </h3>
                    <p className="text-sm max-w-[280px] mt-2 font-medium">
                      Select a journey from the left to access passenger logs
                      and navigation controls.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col h-full">
                    {/* Header with Fixed Action Buttons */}
                    <div className="flex flex-col xl:flex-row justify-between items-start gap-6 mb-12">
                      <div className="flex-1">
                        <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.3em] mb-2">
                          Navigation Console
                        </p>
                        <h3 className="font-black text-3xl md:text-4xl text-gray-900 tracking-tighter break-all">
                          Protocol #{selectedRideId}
                        </h3>
                      </div>

                      {/* ACTION BUTTON CONTAINER - Restructured for space */}
                      {/* ACTION BUTTON CONTAINER */}
                      <div className="flex flex-row gap-3 w-full xl:w-auto min-w-fit">
                        {/* Update: Check for both OPEN and FULL statuses */}
                        {["OPEN", "FULL"].includes(
                          driverRides.find((r) => r.rideId === selectedRideId)
                            ?.status,
                        ) && (
                          <>
                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() =>
                                handleRideAction("start", selectedRideId)
                              }
                              className="flex-1 bg-blue-600 text-white px-4 md:px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-blue-200 hover:bg-blue-700 flex items-center justify-center gap-2 whitespace-nowrap"
                            >
                              <Play size={14} fill="currentColor" /> Start
                            </motion.button>

                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() =>
                                handleRideAction("cancel", selectedRideId)
                              }
                              className="flex-1 bg-rose-50 text-rose-600 border border-rose-100 px-4 md:px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-rose-600 hover:text-white transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                            >
                              <XCircle size={14} /> Cancel
                            </motion.button>
                          </>
                        )}

                        {/* Existing IN_PROGRESS logic remains the same */}
                        {driverRides.find((r) => r.rideId === selectedRideId)
                          ?.status === "IN_PROGRESS" && (
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() =>
                              handleRideAction("complete", selectedRideId)
                            }
                            className="w-full bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-emerald-200 flex items-center justify-center gap-2"
                          >
                            <CheckCircle size={16} /> Mark Completed
                          </motion.button>
                        )}
                      </div>
                    </div>

                    {/* Crew Manifest */}
                    <div className="flex-1">
                      <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <Users size={12} /> Crew Manifest
                      </h4>
                      <div className="space-y-4">
                        {rideRequests.length === 0 ? (
                          <div className="py-20 text-center bg-gray-50 rounded-[2.5rem] border border-dashed text-gray-400 font-bold uppercase text-xs tracking-widest">
                            Waiting for applicants...
                          </div>
                        ) : (
                          paginate(rideRequests, reqPage).map((req) => (
                            <PassengerRow
                              key={req.requestId}
                              req={req}
                              onAccept={() =>
                                api
                                  .post("/ride-requests/accept", {
                                    requestId: req.requestId,
                                    driverId: userId,
                                  })
                                  .then(() => fetchRideRequests(selectedRideId))
                              }
                              onReject={() =>
                                api
                                  .post(
                                    `/ride-requests/${req.requestId}/reject`,
                                    null,
                                    { params: { driverId: userId } },
                                  )
                                  .then(() => fetchRideRequests(selectedRideId))
                              }
                            />
                          ))
                        )}
                      </div>
                    </div>
                    <PaginationControls
                      current={reqPage}
                      total={totalPages(rideRequests)}
                      onPageChange={setReqPage}
                    />
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
}

/* ================= COMPONENT SHARDS ================= */

const PassengerCard = ({
  req,
  index,
  meta,
  openGroupChat,
  openPrivateChat,
  onCancel,
}) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: index * 0.1 }}
    className="group bg-white p-8 rounded-[2.5rem] border-2 border-gray-50 shadow-sm hover:border-blue-500 transition-all flex flex-col md:flex-row items-center justify-between gap-8"
  >
    <div className="flex items-center gap-6">
      <div
        className={`h-16 w-16 rounded-[1.5rem] ${meta.color} flex items-center justify-center text-white shadow-lg`}
      >
        {meta.icon || <MapPin size={24} />}
      </div>
      <div>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
          Trip Reference
        </p>
        <h4 className="text-2xl font-black text-gray-900 tracking-tighter italic">
          #{req.rideId}
        </h4>
        <div className="flex items-center gap-2 mt-2">
          <span
            className={`h-2 w-2 rounded-full ${meta.color} animate-pulse`}
          />
          <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">
            {meta.label}
          </span>
        </div>
      </div>
    </div>

    <div className="flex flex-wrap gap-3 justify-center md:justify-end">
      {req.status === "ACCEPTED" && (
        <>
          <button
            onClick={() => openGroupChat(req.rideId)}
            className="px-6 py-3 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-100 transition-all flex items-center gap-2"
          >
            <Users size={14} /> Group
          </button>
          <button
            onClick={() => openPrivateChat(req.rideId, req.driverId)}
            className="px-6 py-3 bg-gray-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all flex items-center gap-2"
          >
            <MessageCircle size={14} /> Driver
          </button>
        </>
      )}
      {(req.status === "PENDING" || req.status === "ACCEPTED") && (
        <button
          onClick={onCancel}
          className="px-6 py-3 bg-red-50 text-red-500 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-100 transition-all"
        >
          Abort Request
        </button>
      )}
    </div>
  </motion.div>
);

const PassengerRow = ({ req, onAccept, onReject }) => (
  <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center justify-between group hover:shadow-xl hover:shadow-gray-100 transition-all">
    <div className="flex items-center gap-4">
      <div className="h-10 w-10 bg-gray-900 text-white rounded-xl flex items-center justify-center font-black text-sm uppercase italic">
        {req.passengerEmail.charAt(0)}
      </div>
      <div>
        <p className="text-sm font-black text-gray-800 tracking-tight">
          {req.passengerEmail}
        </p>
        <p
          className={`text-[9px] font-black uppercase tracking-widest ${req.status === "PENDING" ? "text-amber-500" : "text-gray-400"}`}
        >
          {req.status}
        </p>
      </div>
    </div>
    {req.status === "PENDING" && (
      <div className="flex gap-2">
        <button
          onClick={onAccept}
          className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-600 hover:text-white transition-all"
        >
          <CheckCircle size={18} />
        </button>
        <button
          onClick={onReject}
          className="p-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-600 hover:text-white transition-all"
        >
          <XCircle size={18} />
        </button>
      </div>
    )}
  </div>
);

const EmptyState = ({ icon, title, subtitle }) => (
  <div className="py-32 flex flex-col items-center justify-center text-center">
    <div className="text-gray-100 mb-6">{icon}</div>
    <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">
      {title}
    </h3>
    <p className="text-gray-400 font-medium text-sm mt-1">{subtitle}</p>
  </div>
);

const PaginationControls = ({ current, total, onPageChange }) => {
  if (total <= 1) return null;
  return (
    <div className="flex justify-center items-center gap-4 pt-8">
      <button
        disabled={current === 1}
        onClick={() => onPageChange(current - 1)}
        className="p-2 bg-white border-2 border-gray-100 rounded-xl hover:border-blue-500 disabled:opacity-20 transition-all"
      >
        <ArrowRight className="rotate-180" size={16} />
      </button>
      <span className="text-[10px] font-black text-gray-900 tracking-[0.3em]">
        {current} / {total}
      </span>
      <button
        disabled={current === total}
        onClick={() => onPageChange(current + 1)}
        className="p-2 bg-white border-2 border-gray-100 rounded-xl hover:border-blue-500 disabled:opacity-20 transition-all"
      >
        <ArrowRight size={16} />
      </button>
    </div>
  );
};
