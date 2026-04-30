import { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Header from "./components/Header";
import Home from "./pages/Home";
import "./index.css";

const EventPage = lazy(() => import("./pages/EventPage"));
const Favorites = lazy(() => import("./pages/Favorites"));
const MyTickets = lazy(() => import("./pages/MyTickets"));
const Profile = lazy(() => import("./pages/Profile"));
const About = lazy(() => import("./pages/About"));
const NotFound = lazy(() => import("./pages/NotFound"));

function RouteFallback() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10" aria-busy="true" aria-live="polite">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="event-card">
            <div className="h-44 skeleton" />
            <div className="p-4 space-y-3">
              <div className="h-3 skeleton w-1/3" />
              <div className="h-4 skeleton w-4/5" />
              <div className="h-3 skeleton w-2/3" />
              <div className="h-10 skeleton w-full mt-3" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <div className="min-h-screen flex flex-col">
          <Header />
          <div className="flex-1">
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/event/:id" element={<EventPage />} />
                <Route path="/favorites" element={<Favorites />} />
                <Route path="/tickets" element={<MyTickets />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/about" element={<About />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </div>
          <footer className="border-t border-zinc-100 bg-white py-6 mt-8">
            <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-zinc-400">
              <span className="font-semibold">
                <span className="text-primary-600">City</span>
                <span className="text-accent-500">Pulse</span>
                <span className="font-normal ml-2">&copy; 2026</span>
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
