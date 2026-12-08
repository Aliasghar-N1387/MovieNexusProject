import { useEffect } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import { Film } from "lucide-react";
import Navbar from "./components/layout/Navbar.jsx";
import Footer from "./components/layout/Footer.jsx";
import EmptyState from "./components/ui/EmptyState.jsx";
import Home from "./pages/Home.jsx";
import Watchlist from "./pages/Watchlist.jsx";
import MovieDetails from "./pages/MovieDetails.jsx";
import Explore from "./pages/Explore.jsx";
import Genres from "./pages/Genres.jsx";
import usePageTitle from "./hooks/usePageTitle.js";
import Auth from "./pages/Auth.jsx";
import ProtectedRoute from "./components/auth/ProtectedRoute.jsx";
import Profile from "./pages/Profile.jsx";
import ModalProvider from "./context/ModalProvider.jsx";
import WatchMovie from "./pages/WatchMovie.jsx";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const NotFound = () => {
  usePageTitle("Page not found");
  return (
    <div className="pt-24">
      <EmptyState
        icon={Film}
        title="Page not found"
        text="That page doesn't exist."
      >
        <Link
          to="/"
          className="rounded-full bg-crimson px-6 py-3 font-semibold text-white hover:bg-crimson-deep"
        >
          Back to home
        </Link>
      </EmptyState>
    </div>
  );
};
export default function App() {
  const { pathname } = useLocation();
  const bare = pathname === "/auth";
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      {!bare && <Navbar />}
      <div className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />

          <Route
            path="/explore"
            element={
              <ProtectedRoute>
                <Explore />
              </ProtectedRoute>
            }
          />

          <Route
            path="/genres"
            element={
              <ProtectedRoute>
                <Genres />
              </ProtectedRoute>
            }
          />

          <Route
            path="/movie/:id"
            element={
              <ProtectedRoute>
                <MovieDetails />
              </ProtectedRoute>
            }
          />

          <Route
            path="/watchlist"
            element={
              <ProtectedRoute>
                <Watchlist />
              </ProtectedRoute>
            }
          />
          <Route
            path="/watch/:id"
            element={
              <ProtectedRoute>
                <WatchMovie />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route path="/auth" element={<Auth />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      {!bare && <Footer />}
    </div>
  );
}
