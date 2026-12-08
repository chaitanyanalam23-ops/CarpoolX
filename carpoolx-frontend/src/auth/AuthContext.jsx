import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(
    localStorage.getItem("email")
  );

  const login = (token, email) => {
    localStorage.setItem("token", token);
    localStorage.setItem("email", email);
    setUser(email);
  };

  const logout = async () => {
    const token = localStorage.getItem("token");
    
    if (token) {
      try {
        // Use the full path matching your @RequestMapping
        await axios.post("http://localhost:8080/api/auth/logout", {}, {
          headers: { 
            Authorization: `Bearer ${token}` 
          }
        });
        console.log("Token blacklisted successfully");
      } catch (error) {
        // If the token is already expired or server is down, we still clear local state
        console.error("Backend logout failed:", error.response?.data || error.message);
      }
    }

    // Always clear local storage at the end
    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
