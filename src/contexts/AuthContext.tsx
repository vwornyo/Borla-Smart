import React, { createContext, useContext, useState, useEffect } from "react";

interface User {
  id: string;
  name: string;
  email: string;
  role?: string;
  loginTime?: string;
  sessionId?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  hasRole: (role: string) => boolean;
  isAdmin: boolean;
  isProvider: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for saved user in localStorage
    const savedUser = localStorage.getItem("borla_user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error("Failed to parse saved user", error);
        localStorage.removeItem("borla_user");
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      // In a real app, this would be an API call to your authentication service
      // For demo purposes, we'll simulate a successful login after a delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Enhanced demo login credentials with role-based access
      const validCredentials = [
        { email: "demo@borla.com", password: "demo123", role: "customer" },
        { email: "admin@borla.com", password: "admin123", role: "admin" },
        {
          email: "provider@borla.com",
          password: "provider123",
          role: "provider",
        },
        { email: "test@borla.com", password: "test123", role: "customer" },
        { email: "manager@borla.com", password: "manager123", role: "manager" },
      ];

      const validUser = validCredentials.find(
        (cred) => cred.email === email && cred.password === password,
      );

      if (!validUser) {
        throw new Error(
          "Invalid email or password. Try demo@borla.com / demo123",
        );
      }

      const newUser = {
        id: "user-" + Math.random().toString(36).substr(2, 9),
        name: email.split("@")[0],
        email,
        role: validUser.role,
        loginTime: new Date().toISOString(),
        sessionId: "session-" + Math.random().toString(36).substr(2, 9),
      };

      setUser(newUser);
      localStorage.setItem("borla_user", JSON.stringify(newUser));

      // Log successful login for analytics
      console.log(
        `User ${email} logged in successfully with role: ${validUser.role}`,
      );
    } catch (error) {
      console.error("Login failed", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    if (user) {
      console.log(`User ${user.email} logged out`);
    }
    setUser(null);
    localStorage.removeItem("borla_user");
  };

  const hasRole = (role: string): boolean => {
    return user?.role === role;
  };

  const isAdmin = user?.role === "admin";
  const isProvider = user?.role === "provider";

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        hasRole,
        isAdmin,
        isProvider,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
