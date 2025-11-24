import { createContext, useContext, useState } from "react";

// Firebase import'ları kaldırıldı.

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  // Varsayılan değerler Firebase olmadan doğrudan ayarlandı.
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false); // <--- Artık Firebase'i beklemediği için false

  // Firebase auth state dinleyicisini içeren tüm useEffect hook'u kaldırıldı.

  const value = {
    user,
    loading,
    isAnonymous: user?.isAnonymous || false,
    userId: user?.uid || null,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export default AuthContext;
