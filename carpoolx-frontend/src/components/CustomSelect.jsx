import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const CustomSelect = ({ label, value, options, onChange, icon: Icon }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="space-y-2 flex-1" ref={containerRef}>
      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
        {label}
      </label>
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`w-full flex items-center justify-between bg-gray-50 border px-4 py-3.5 rounded-2xl transition-all font-medium ${
            isOpen ? "border-blue-600 bg-white ring-4 ring-blue-500/5" : "border-gray-100 hover:border-gray-200"
          }`}
        >
          <div className="flex items-center gap-3">
            {Icon && <Icon size={18} className={isOpen ? "text-blue-600" : "text-gray-400"} />}
            <span className={value ? "text-gray-700" : "text-gray-300"}>
              {value || `Select ${label}`}
            </span>
          </div>
          <ChevronDown size={16} className={`transition-transform duration-300 ${isOpen ? "rotate-180 text-blue-600" : "text-gray-400"}`} />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute z-50 w-full mt-2 bg-white border border-gray-100 shadow-2xl shadow-blue-900/10 rounded-2xl overflow-hidden py-2"
            >
              <div className="max-h-60 overflow-y-auto custom-scrollbar">
                {options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      onChange(opt);
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-medium hover:bg-blue-50 transition-colors group"
                  >
                    <span className={value === opt ? "text-blue-600 font-bold" : "text-gray-600 group-hover:text-blue-600"}>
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