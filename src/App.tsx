import { Suspense, lazy } from "react";
import { useRoutes, Routes, Route, Navigate } from "react-router-dom";
import Home from "./components/home";
import routes from "tempo-routes";
import { VoiceCommandProvider } from "./contexts/VoiceCommandContext";
import { CartProvider } from "./contexts/CartContext";
import VoiceCommandPanel from "./components/accessibility/VoiceCommandPanel";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import LoginPage from "./pages/LoginPage";

// Lazy load components for better performance
const MarketplacePage = lazy(
  () => import("./components/marketplace/MarketplacePage"),
);
const UserProfile = lazy(() => import("./components/profile/UserProfile"));
const LandingPage = lazy(() => import("./components/landing/LandingPage"));
const ServicesPage = lazy(() => import("./components/services/ServicesPage"));
const ServiceHistoryPage = lazy(
  () => import("./components/history/ServiceHistoryPage"),
);
const SupportPage = lazy(() => import("./components/support/SupportPage"));

// Protected route component
const ProtectedRoute = ({ element }: { element: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        Loading...
      </div>
    );
  }

  return isAuthenticated ? <>{element}</> : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <VoiceCommandProvider>
        <CartProvider>
          <Suspense
            fallback={
              <div className="flex items-center justify-center h-screen">
                Loading...
              </div>
            }
          >
            <>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route
                  path="/"
                  element={<ProtectedRoute element={<LandingPage />} />}
                />
                <Route
                  path="/dashboard"
                  element={<ProtectedRoute element={<Home />} />}
                />
                <Route
                  path="/marketplace"
                  element={<ProtectedRoute element={<MarketplacePage />} />}
                />
                <Route
                  path="/profile"
                  element={<ProtectedRoute element={<UserProfile />} />}
                />
                <Route
                  path="/services"
                  element={<ProtectedRoute element={<ServicesPage />} />}
                />
                <Route
                  path="/history"
                  element={<ProtectedRoute element={<ServiceHistoryPage />} />}
                />
                <Route
                  path="/support"
                  element={<ProtectedRoute element={<SupportPage />} />}
                />

                {/* Allow Tempo routes to work */}
                {import.meta.env.VITE_TEMPO === "true" && (
                  <Route path="/tempobook/*" />
                )}
              </Routes>
              {import.meta.env.VITE_TEMPO === "true" && useRoutes(routes)}

              {/* Voice Command Panel */}
              <VoiceCommandPanel />
            </>
          </Suspense>
        </CartProvider>
      </VoiceCommandProvider>
    </AuthProvider>
  );
}

export default App;
