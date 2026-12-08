import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, ArrowRight, AlertCircle, Car, ShieldCheck } from "lucide-react";
import api from "../services/axios";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await api.post("/auth/login", { email, password });
      
      // Artificial delay for the "Starting Engine" animation
      setTimeout(() => {
        localStorage.setItem("userId", res.data.userId);
        localStorage.setItem("name", res.data.firstName);
        localStorage.setItem("email", email);
        localStorage.setItem("token", res.data.token);
        navigate("/dashboard");
      }, 1500);

    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.message || "Invalid credentials.");
    }
  };

  // Animation variants for staggered entrance
  const formVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" }
    })
  };

  return (
    <div className="min-h-screen flex bg-white font-sans relative overflow-hidden">
      
      {/* FULL SCREEN LOADING OVERLAY */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-blue-600 flex flex-col items-center justify-center"
          >
            <div className="absolute w-full h-1 bg-blue-500 top-1/2 -translate-y-1/2 overflow-hidden opacity-20">
              <motion.div 
                animate={{ x: [-100, 1000] }}
                transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                className="w-40 h-full bg-white ml-10"
              />
            </div>

            <motion.div
              animate={{ scale: [1, 1.1, 1], rotate: [0, -5, 5, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="relative bg-white p-8 rounded-[3rem] shadow-[0_0_50px_rgba(255,255,255,0.3)] mb-8"
            >
              <Car className="text-blue-600" size={50} />
              <motion.div 
                animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="absolute inset-0 bg-white rounded-[3rem] -z-10"
              />
            </motion.div>

            <h2 className="text-white text-2xl font-black uppercase tracking-[0.4em]">CarPoolX</h2>
            <p className="text-blue-200 text-[10px] font-black uppercase mt-4 tracking-[0.2em] animate-pulse">
              Authenticating Credentials...
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LEFT DECORATIVE PANEL */}
      <div className="hidden lg:flex lg:w-1/2 bg-blue-600 p-16 flex-col justify-between relative">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-400 rounded-full -mr-48 -mt-48 blur-[120px] opacity-40" />
        
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative z-10 flex items-center gap-3">
          <div className="bg-white p-2 rounded-2xl shadow-lg">
            <Car className="text-blue-600" size={24} />
          </div>
          <span className="text-white font-black text-xl tracking-tighter italic">CPX</span>
        </motion.div>

        <div className="relative z-10">
          <motion.h1 
            initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            className="text-7xl font-black text-white leading-none mb-8 tracking-tighter"
          >
            Ready for <br /> the shift?
          </motion.h1>
          <p className="text-blue-100 text-xl font-medium max-w-sm leading-relaxed opacity-80">
            The safest way to commute with your colleagues. Fast, verified, and free.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-4 text-blue-200 text-[10px] font-black uppercase tracking-[0.3em]">
          <ShieldCheck size={16} /> 256-Bit Encrypted Portal
        </div>
      </div>

      {/* RIGHT LOGIN FORM */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <motion.div custom={0} variants={formVariants} initial="hidden" animate="visible" className="mb-12">
            <h2 className="text-5xl font-black text-gray-900 tracking-tighter mb-4">Login</h2>
            <div className="h-1.5 w-12 bg-blue-600 rounded-full mb-6" />
            <p className="text-gray-400 font-bold uppercase text-[10px] tracking-[0.2em]">Authorized Personnel Only</p>
          </motion.div>

          {error && (
            <motion.div 
              initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
              className="mb-8 p-4 bg-red-50 border-l-4 border-red-500 flex items-center gap-3 text-red-600 text-sm font-bold rounded-r-xl"
            >
              <AlertCircle size={18} /> {error}
            </motion.div>
          )}

          <form onSubmit={handleLogin} className="space-y-8">
            {/* EMAIL INPUT */}
            <motion.div custom={1} variants={formVariants} initial="hidden" animate="visible" className="space-y-3">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Corporate Email</label>
              <div className="relative group">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-blue-600 transition-colors" size={18} />
                <input
                  type="email"
                  placeholder="Enter your corporate email address"
                  className="w-full bg-gray-50 border-2 border-transparent pl-14 pr-6 py-5 rounded-[1.5rem] outline-none focus:bg-white focus:border-blue-600 transition-all text-gray-800 font-bold placeholder:text-gray-300 placeholder:font-medium"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </motion.div>

            {/* PASSWORD INPUT */}
            <motion.div custom={2} variants={formVariants} initial="hidden" animate="visible" className="space-y-3">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Access Password</label>
              <div className="relative group">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-blue-600 transition-colors" size={18} />
                <input
                  type="password"
                  placeholder="Enter your secret password"
                  className="w-full bg-gray-50 border-2 border-transparent pl-14 pr-6 py-5 rounded-[1.5rem] outline-none focus:bg-white focus:border-blue-600 transition-all text-gray-800 font-bold placeholder:text-gray-300 placeholder:font-medium"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </motion.div>

            {/* SUBMIT BUTTON */}
            <motion.button
              custom={3} variants={formVariants} initial="hidden" animate="visible"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full bg-gray-900 text-white py-6 rounded-[1.5rem] font-black text-[10px] uppercase tracking-[0.4em] shadow-xl hover:bg-blue-600 transition-all flex items-center justify-center gap-3 group"
            >
              Initialize Session <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </form>

          <motion.p 
            custom={4} variants={formVariants} initial="hidden" animate="visible"
            className="text-center mt-12 text-[10px] text-gray-400 font-black uppercase tracking-widest"
          >
            Don't have an ID?{" "}
            <Link to="/register" className="text-blue-600 hover:text-blue-700 underline underline-offset-8 decoration-2">
              Apply for Access
            </Link>
          </motion.p>
        </div>
      </div>
    </div>
  );
}