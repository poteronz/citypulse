import { startTransition, useCallback, useDeferredValue, useEffect, useState } from "react";
import { AdjustmentsHorizontalIcon, CalendarDaysIcon, MagnifyingGlassIcon, MapPinIcon, StarIcon, TicketIcon } from "@heroicons/react/24/outline";
import api from "../api/client";
import EventCard from "../components/EventCard";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = ["Все", "Концерты", "Выставки", "Лекции", "Фестивали"];
const STATS = [
  { icon: CalendarDaysIcon, value: "500+", label: "Событий" },
  { icon: TicketIcon, value: "50K+", label: "Билетов" },
  { icon: MapPinIcon, value: "200+", label: "Площадок" },
  { icon: StarIcon, value: "4.8", label: "Рейтинг" },
];
const SORT_OPTIONS = [
  { value: "date", label: "По дате" },
  { value: "popular", label: "Популярные" },
  { value: "rating", label: "По рейтингу" },
  { value: "price_asc", label: "Дешевле" },
];

export default function Home() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Все");
  const [sort, setSort] = useState("date");
  const [freeOnly, setFreeOnly] = useState(false);
  const [favorites, setFavorites] = useState(new Set());
  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    let cancelled = false;

    if (!user) {
      setFavorites(new Set());
      return undefined;
    }

    api
      .get("/favorites/my")
      .then(({ data }) => {
        if (!cancelled) {
          setFavorites(new Set(data.favorites.map((favorite) => favorite.id)));
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [user]);

  const fetchEvents = useCallback(
    async (signal, searchTerm = deferredSearch) => {
      setLoading(true);

      try {
        const params = { sort };
        const normalizedSearch = searchTerm.trim();

        if (category !== "Все") params.category = category;
        if (normalizedSearch) params.search = normalizedSearch;
        if (freeOnly) params.free = "true";

        const { data } = await api.get("/events", { params, signal });
        startTransition(() => {
          setEvents(data.events);
        });
      } catch (error) {
        if (error.code !== "ERR_CANCELED") {
          setEvents([]);
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [category, deferredSearch, freeOnly, sort]
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void fetchEvents(controller.signal);
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fetchEvents]);

  const toggleFavorite = async (eventId) => {
    if (!user) return;

    try {
      const { data } = await api.post("/favorites/toggle", { event_id: eventId });
      setFavorites((currentFavorites) => {
        const nextFavorites = new Set(currentFavorites);
        if (data.favorited) {
          nextFavorites.add(eventId);
        } else {
          nextFavorites.delete(eventId);
        }
        return nextFavorites;
      });
    } catch {
      // Ignore favorite toggle failures and keep the current optimistic state.
    }
  };

  return (
    <main>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-600 via-primary-700 to-purple-900" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-primary-400/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-24">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white/90 text-xs font-semibold px-3.5 py-1.5 rounded-full mb-6 border border-white/15">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              {events.length || "..."} событий доступно
            </div>
            <h1 className="font-display text-4xl md:text-6xl font-extrabold text-white leading-[1.1] mb-5">
              Город пульсирует.{" "}
              <span className="bg-gradient-to-r from-accent-400 to-pink-400 bg-clip-text text-transparent">Поймай ритм.</span>
            </h1>
            <p className="text-white/60 text-lg mb-8 max-w-lg">
              Концерты, выставки, лекции, фестивали с персональными рекомендациями и мгновенной покупкой билетов.
            </p>
            <div className="flex gap-2 flex-col sm:flex-row max-w-lg">
              <div className="relative flex-1">
                <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Джаз, выставка, лекция..."
                  className="w-full pl-12 pr-4 py-3.5 bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl text-white placeholder-white/40 outline-none focus:bg-white/15 focus:border-white/30 transition text-sm"
                />
              </div>
              <button onClick={() => void fetchEvents(undefined, search)} className="px-6 py-3.5 bg-white text-primary-700 font-bold rounded-2xl hover:bg-primary-50 transition text-sm flex-shrink-0 shadow-lg shadow-white/10" type="button">
                Найти
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-14 pt-8 border-t border-white/10">
            {STATS.map((stat) => (
              <div key={stat.label} className="flex items-center gap-3">
                <stat.icon className="w-7 h-7 text-accent-400 flex-shrink-0" />
                <div>
                  <div className="text-lg font-extrabold text-white">{stat.value}</div>
                  <div className="text-xs text-white/50">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
          {CATEGORIES.map((item) => (
            <button key={item} onClick={() => setCategory(item)} className={`category-pill ${category === item ? "category-pill--active" : ""}`} type="button">
              {item === "Все" ? "🔥 Все" : item}
            </button>
          ))}
          <button onClick={() => setFreeOnly((currentValue) => !currentValue)} className={`category-pill ${freeOnly ? "category-pill--active" : ""}`} type="button">
            {freeOnly ? "✅ Бесплатно" : "Бесплатно"}
          </button>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <AdjustmentsHorizontalIcon className="w-4 h-4 text-zinc-400" />
            <select value={sort} onChange={(event) => setSort(event.target.value)} className="text-sm font-semibold text-zinc-600 bg-transparent outline-none cursor-pointer" aria-label="Сортировка событий">
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          {!loading && (
            <span className="text-sm text-zinc-400">
              <span className="font-bold text-zinc-700">{events.length}</span> событий
            </span>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, index) => (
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
        ) : events.length === 0 ? (
          <div className="text-center py-20 text-zinc-400">
            <MagnifyingGlassIcon className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="text-lg font-semibold">Ничего не найдено</p>
            <p className="text-sm mt-1">Попробуйте другие параметры</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event, index) => (
              <EventCard
                key={event.id}
                event={event}
                index={index}
                isFavorited={favorites.has(event.id)}
                onToggleFavorite={user ? toggleFavorite : undefined}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
