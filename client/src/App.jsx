import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";

// Layout
import AppLayout from "./layouts/AppLayout";

// Public Pages
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ShareTripPage from "./pages/ShareTripPage";

// Authenticated Pages
import DashboardPage from "./pages/DashboardPage";
import TripsPage from "./pages/TripsPage";
import CreateTripPage from "./pages/CreateTripPage";
import TripPreferencesPage from "./pages/TripPreferencesPage";
import TripConstraintsPage from "./pages/TripConstraintsPage";
import TripGeneratingPage from "./pages/TripGeneratingPage";
import ItineraryPage from "./pages/ItineraryPage";
import TripHotelsPage from "./pages/TripHotelsPage";
import TripMapPage from "./pages/TripMapPage";
import TripBudgetPage from "./pages/TripBudgetPage";
import TripWeatherPage from "./pages/TripWeatherPage";
import GroupTripPage from "./pages/GroupTripPage";
import ExpensesPage from "./pages/ExpensesPage";
import SavedPlacesPage from "./pages/SavedPlacesPage";
import AssistantPage from "./pages/AssistantPage";
import SettingsPage from "./pages/SettingsPage";

// Protected Route Guard
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fbf9f5] dark:bg-[#0d0f12] flex items-center justify-center text-[#777] dark:text-[#999]">
        Loading TravelGenie...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/share/:shareId" element={<ShareTripPage />} />

            {/* Authenticated Application Shell */}
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/trips" element={<TripsPage />} />
              <Route path="/trips/new" element={<CreateTripPage />} />
              <Route path="/trips/new/preferences" element={<TripPreferencesPage />} />
              <Route path="/trips/new/constraints" element={<TripConstraintsPage />} />
              <Route path="/trips/:tripId/generating" element={<TripGeneratingPage />} />
              <Route path="/trips/:tripId" element={<ItineraryPage />} />
              <Route path="/trips/:tripId/hotels" element={<TripHotelsPage />} />
              <Route path="/trips/:tripId/map" element={<TripMapPage />} />
              <Route path="/trips/:tripId/budget" element={<TripBudgetPage />} />
              <Route path="/trips/:tripId/weather" element={<TripWeatherPage />} />
              <Route path="/trips/:tripId/group" element={<GroupTripPage />} />
              <Route path="/expenses" element={<ExpensesPage />} />
              <Route path="/saved" element={<SavedPlacesPage />} />
              <Route path="/assistant" element={<AssistantPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
