import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Header from "./components/Header/Header";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";
import HomeView from "./pages/Home/HomeView";
import FavouritesView from "./pages/Favourites/FavouritesView";
import AuthView from "./pages/Auth/AuthView";
import { useAuth } from "./context/AuthContext";

function AuthRoute() {
  const { user, authLoading } = useAuth();
  if (authLoading) return <p className="home-status">Checking your session…</p>;
  if (user) return <Navigate to="/" replace />;
  return <AuthView />;
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <>
      <Header searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <main>
        <Routes>
          <Route path="/" element={<HomeView searchQuery={searchQuery} />} />
          <Route path="/auth" element={<AuthRoute />} />
          <Route
            path="/favourites"
            element={
              <ProtectedRoute>
                <FavouritesView />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </>
  );
}
