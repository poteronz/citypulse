import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { HeartIcon } from "@heroicons/react/24/outline";
import { HeartIcon as HeartSolid } from "@heroicons/react/24/solid";
import EventCard from "../components/EventCard";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function Favorites() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (!authLoading && !user) navigate("/"); }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user) return;
    api.get("/favorites/my").then(({ data }) => setFavorites(data.favorites)).catch(() => {}).finally(() => setLoading(false));
  }, [user]);

  const toggleFav = async (eventId) => {
    await api.post("/favorites/toggle", { event_id: eventId });
    setFavorites(prev => prev.filter(f => f.id !== eventId));
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-rose-500 rounded-xl flex items-center justify-center"><HeartSolid className="w-5 h-5 text-white" /></div>
        <div><h1 className="text-2xl font-display font-extrabold text-zinc-900">Избранное</h1><p className="text-xs text-zinc-400">{favorites.length} событий</p></div>
      </div>
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{[1,2,3].map(i => <div key={i} className="event-card h-72 skeleton" />)}</div>
      ) : favorites.length === 0 ? (
        <div className="text-center py-20 text-zinc-400"><HeartIcon className="w-12 h-12 mx-auto mb-3 opacity-20" /><p className="font-semibold">Нет избранных событий</p><p className="text-sm mt-1">Нажмите ❤️ на карточке события</p></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((event, i) => <EventCard key={event.id} event={event} index={i} isFavorited={true} onToggleFavorite={toggleFav} />)}
        </div>
      )}
    </main>
  );
}
