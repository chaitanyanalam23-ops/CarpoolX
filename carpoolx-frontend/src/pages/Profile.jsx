import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  User, Mail, Briefcase, Tag, Users, Save, Camera,
  ShieldCheck, ChevronDown, Check
} from "lucide-react";
import api from "../services/axios";
import DashboardLayout from "../layouts/DashboardLayout";

/* ---- ENUMS ---- */
const PRIMARY_DOMAINS = [
  "SOFTWARE", "FINANCE", "HR", "MARKETING", "SALES", 
  "OPERATIONS", "LEGAL", "DESIGN", "PRODUCT", "EDUCATION", 
  "HEALTHCARE", "LOGISTICS", "OTHER"
];
const GENDERS = ["MALE", "FEMALE", "OTHER"];

/* ---- CUSTOM DROPDOWN COMPONENT ---- */
const CustomSelect = ({ label, value, options, onChange, icon: Icon }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="space-y-2 flex-1" ref={dropdownRef}>
      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
        {label}
      </label>
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`w-full flex items-center justify-between bg-gray-50 border px-4 py-3.5 rounded-2xl transition-all font-medium ${
            isOpen ? "border-blue-500 bg-white ring-4 ring-blue-500/5" : "border-gray-100 hover:border-gray-200"
          }`}
        >
          <div className="flex items-center gap-3">
            {Icon && <Icon size={18} className={value ? "text-blue-500" : "text-gray-400"} />}
            <span className={value ? "text-gray-700 font-bold" : "text-gray-400"}>
              {value || `Select ${label}`}
            </span>
          </div>
          <ChevronDown size={16} className={`transition-transform duration-300 ${isOpen ? "rotate-180 text-blue-500" : "text-gray-400"}`} />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute z-50 w-full mt-2 bg-white border border-gray-100 shadow-2xl rounded-2xl overflow-hidden py-2"
            >
              {/* Scrollable Area with Custom Scrollbar */}
              <div className="max-h-60 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-blue-200 scrollbar-track-transparent">
                <style>{`
                  .max-h-60::-webkit-scrollbar { width: 6px; }
                  .max-h-60::-webkit-scrollbar-track { background: transparent; }
                  .max-h-60::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
                  .max-h-60::-webkit-scrollbar-thumb:hover { background: #3b82f6; }
                `}</style>
                {options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      onChange(opt);
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-bold transition-colors group"
                  >
                    <span className={value === opt ? "text-blue-600" : "text-gray-600 group-hover:text-blue-600"}>
                      {opt}
                    </span>
                    {value === opt && <Check size={16} className="text-blue-600" />}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default function Profile() {
  const userId = localStorage.getItem("userId");

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    primaryDomain: "",
    subDomain: "",
    gender: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get(`/users/${userId}`);
      setForm(res.data);
    } catch (err) {
      console.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/users/${userId}`, form);
      alert("Profile updated successfully!");
    } catch (err) {
      alert("Update failed. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto px-4 py-6">
        <header className="mb-10">
          <h2 className="text-3xl font-black text-gray-900 tracking-tight uppercase">Profile Settings</h2>
          <p className="text-gray-500 font-medium">Configure your account and professional details.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* LEFT: Sticky Profile Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/50 flex flex-col items-center text-center"
            >
              <div className="relative mb-6">
                <div className="h-28 w-28 bg-gradient-to-br from-blue-600 to-indigo-500 rounded-[2rem] flex items-center justify-center text-white text-4xl font-black shadow-lg shadow-blue-200">
                  {form.firstName.charAt(0)}{form.lastName.charAt(0)}
                </div>
                <button className="absolute -bottom-1 -right-1 p-2.5 bg-white rounded-xl shadow-md border border-gray-50 text-blue-600 hover:scale-110 transition-transform">
                  <Camera size={18} />
                </button>
              </div>

              <h3 className="font-black text-2xl text-gray-800">{form.firstName} {form.lastName}</h3>
              <div className="mt-3 px-4 py-1.5 bg-blue-50 text-blue-700 text-[10px] font-black uppercase tracking-widest rounded-full">
                {form.primaryDomain || "New Member"}
              </div>

              <div className="w-full mt-10 pt-8 border-t border-gray-50 space-y-4">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-tighter">
                  <span className="text-gray-400">Account Status</span>
                  <span className="flex items-center gap-1 text-emerald-500"><ShieldCheck size={14} /> Verified</span>
                </div>
              </div>
            </motion.div>
          </aside>

          {/* RIGHT: Main Settings Form */}
          <main className="lg:col-span-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-8 md:p-10 rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/50"
            >
              <form onSubmit={handleSubmit} className="space-y-8">
                
                {/* Personal Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">First Name</label>
                    <div className="relative group">
                      <User className="absolute left-4 top-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                      <input name="firstName" value={form.firstName} onChange={handleChange} className="w-full bg-gray-50 border border-gray-100 pl-12 pr-4 py-3.5 rounded-2xl outline-none focus:bg-white focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all text-gray-700 font-bold" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Last Name</label>
                    <input name="lastName" value={form.lastName} onChange={handleChange} className="w-full bg-gray-50 border border-gray-100 px-5 py-3.5 rounded-2xl outline-none focus:bg-white focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all text-gray-700 font-bold" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email (Primary)</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-4 text-gray-300" size={18} />
                    <input value={form.email} disabled className="w-full bg-gray-100 border border-gray-100 pl-12 pr-4 py-3.5 rounded-2xl text-gray-400 cursor-not-allowed font-medium" />
                  </div>
                </div>

                {/* Professional Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  <CustomSelect 
                    label="Primary Domain" 
                    value={form.primaryDomain} 
                    options={PRIMARY_DOMAINS} 
                    icon={Briefcase}
                    onChange={(val) => setForm({...form, primaryDomain: val})} 
                  />
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Sub Domain / Skill</label>
                    <div className="relative group">
                      <Tag className="absolute left-4 top-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                      <input name="subDomain" value={form.subDomain || ""} onChange={handleChange} className="w-full bg-gray-50 border border-gray-100 pl-12 pr-4 py-3.5 rounded-2xl outline-none focus:bg-white focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all text-gray-700 font-bold" placeholder="e.g. React / Node.js" />
                    </div>
                  </div>
                </div>

                <CustomSelect 
                  label="Gender Preference" 
                  value={form.gender} 
                  options={GENDERS} 
                  icon={Users}
                  onChange={(val) => setForm({...form, gender: val})} 
                />

                <div className="pt-6 border-t border-gray-50">
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full md:w-auto bg-blue-600 text-white px-12 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.15em] shadow-xl shadow-blue-200 hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center gap-3"
                  >
                    {saving ? (
                      <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Save size={18} />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </main>
        </div>
      </div>
    </DashboardLayout>
  );
}