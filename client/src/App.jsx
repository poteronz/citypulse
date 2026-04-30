import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Header from "./components/Header";
import Home from "./pages/Home";
import EventPage from "./pages/EventPage";
import Favorites from "./pages/Favorites";
import MyTickets from "./pages/MyTickets";
import Profile from "./pages/Profile";
import About from "./pages/About";
import NotFound from "./pages/NotFound";
import "./index.css";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen flex flex-col">
          <Header />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/event/:id" element={<EventPage />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/tickets" element={<MyTickets />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/about" element={<About />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
          <footer className="border-t border-zinc-100 bg-white py-6 mt-8">
            <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-zinc-400">
              <span className="font-semibold">
                <span className="text-primary-600">City</span><span className="text-accent-500">Pulse</span>
                <span className="font-normal ml-2">© 2026</span>
              </span>
              <div className="flex gap-4 text-xs">
                <span>demo@citypulse.ru / demo1234</span>
              </div>
            </div>
          </footer>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
