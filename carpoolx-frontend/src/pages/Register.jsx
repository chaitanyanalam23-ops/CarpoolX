import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import { 
  Mail, 
  Key, 
  User, 
  Briefcase, 
  Lock, 
  ArrowRight, 
  ChevronLeft, 
  CheckCircle2,
  ShieldCheck,
  Car
} from "lucide-react";
import api from "../services/axios";

const PRIMARY_DOMAINS = ["SOFTWARE", "FINANCE", "HR", "MARKETING", "SALES", "OPERATIONS", "LEGAL", "DESIGN", "PRODUCT", "OTHER"];
const GENDERS = ["MALE", "FEMALE", "OTHER"];

export default function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    email: "",
    otp: "",
    firstName: "",
    lastName: "",
    password: "",
    confirmPassword: "",
    primaryDomain: "",
    subDomain: "",
    gender: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const sendOtp = async () => {
    if (!form.email) return alert("Please enter email");
    try {
      setLoading(true);
      await api.post("/auth/send-otp", null, { params: { email: form.email } });
      setStep(2);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const register = async () => {
    if (form.password !== form.confirmPassword) return alert("Passwords do not match");
    try {
      setLoading(true);
      await api.post("/auth/register", { ...form, subDomain: form.subDomain || null });
      alert("Registration successful!");
      navigate("/login");
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white font-sans">
      {/* BRAND SECTION */}
      <div className="hidden lg:flex lg:w-1/3 bg-slate-900 p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl" />
        <div className="relative z-10 flex items-center gap-2 text-white">
          <div className="bg-blue-600 p-2 rounded-xl"><Car size={24} /></div>
          <span className="text-xl font-black tracking-tighter">CarPoolX</span>
        </div>
        <div className="relative z-10">
          <div className="flex gap-2 mb-6">
            {[1, 2].map((i) => (
              <div key={i} className={`h-1 w-8 rounded-full ${step >= i ? "bg-blue-500" : "bg-slate-700"}`} />
            ))}
          </div>
          <h1 className="text-4xl font-black text-white leading-tight mb-4">
            {step === 1 ? "Verify your identity." : "Complete your profile."}
          </h1>
          <p className="text-slate-400 font-medium">Join 500+ colleagues sharing rides daily.</p>
        </div>
        <div className="relative z-10 text-slate-500 text-xs font-bold uppercase tracking-widest">Step {step} of 2</div>
      </div>

      {/* FORM SECTION */}
      <div className="w-full lg:w-2/3 flex items-center justify-center p-8">
        <div className="w-full max-w-xl">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-3xl font-black text-gray-800 mb-2">Let's get started</h2>
                <p className="text-gray-500 mb-8 font-medium">Use your corporate email to verify your account.</p>
                
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Work Email</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-3.5 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={20} />
                      <input
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="name@company.com"
                        className="w-full bg-gray-50 border border-gray-100 pl-12 pr-4 py-4 rounded-2xl outline-none focus:bg-white focus:ring-4 focus:ring-blue-500/5 focus:border-blue-600 transition-all font-medium"
                      />
                    </div>
                  </div>
                  <button
                    onClick={sendOtp}
                    disabled={loading}
                    className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                  >
                    {loading ? "Sending..." : "Request Access Code"} <ArrowRight size={18} />
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <button onClick={() => setStep(1)} className="flex items-center gap-1 text-gray-400 font-bold text-xs uppercase tracking-widest hover:text-blue-600 mb-6 transition-colors">
                  <ChevronLeft size={14} /> Back
                </button>
                <h2 className="text-3xl font-black text-gray-800 mb-6">Verify & Finish</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2 relative group">
                    <Key className="absolute left-4 top-3.5 text-blue-500" size={20} />
                    <input name="otp" placeholder="Enter 6-digit OTP" value={form.otp} onChange={handleChange} className="w-full bg-blue-50 border border-blue-100 pl-12 py-4 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/5 font-bold text-blue-900 tracking-[0.5em] placeholder:tracking-normal placeholder:font-medium" />
                  </div>

                  <input name="firstName" placeholder="First Name" value={form.firstName} onChange={handleChange} className="bg-gray-50 border border-gray-100 px-5 py-3.5 rounded-2xl outline-none focus:bg-white focus:border-blue-600 transition-all font-medium" />
                  <input name="lastName" placeholder="Last Name" value={form.lastName} onChange={handleChange} className="bg-gray-50 border border-gray-100 px-5 py-3.5 rounded-2xl outline-none focus:bg-white focus:border-blue-600 transition-all font-medium" />
                  
                  <select name="primaryDomain" value={form.primaryDomain} onChange={handleChange} className="bg-gray-50 border border-gray-100 px-5 py-3.5 rounded-2xl outline-none focus:bg-white focus:border-blue-600 font-medium">
                    <option value="">Primary Domain</option>
                    {PRIMARY_DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>

                  <select name="gender" value={form.gender} onChange={handleChange} className="bg-gray-50 border border-gray-100 px-5 py-3.5 rounded-2xl outline-none focus:bg-white focus:border-blue-600 font-medium">
                    <option value="">Gender</option>
                    {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>

                  <div className="relative group md:col-span-1">
                    <Lock className="absolute left-4 top-3.5 text-gray-400" size={18} />
                    <input type="password" name="password" placeholder="Password" value={form.password} onChange={handleChange} className="w-full bg-gray-50 border border-gray-100 pl-12 py-3.5 rounded-2xl outline-none focus:bg-white focus:border-blue-600 font-medium" />
                  </div>
                  <div className="relative group md:col-span-1">
                    <Lock className="absolute left-4 top-3.5 text-gray-400" size={18} />
                    <input type="password" name="confirmPassword" placeholder="Confirm" value={form.confirmPassword} onChange={handleChange} className="w-full bg-gray-50 border border-gray-100 pl-12 py-3.5 rounded-2xl outline-none focus:bg-white focus:border-blue-600 font-medium" />
                  </div>
                </div>

                <button
                  onClick={register}
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all mt-8 flex items-center justify-center gap-2"
                >
                  {loading ? "Creating Account..." : "Complete Registration"} <CheckCircle2 size={18} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="text-center mt-8 text-sm text-gray-400 font-medium">
            Protected by <span className="text-gray-600 font-bold">Enterprise SSO</span>
          </p>
        </div>
      </div>
    </div>
  );
}