import { Suspense, lazy, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CalendarDaysIcon, CheckCircleIcon, ChevronLeftIcon, ClockIcon, HeartIcon, MinusIcon, MapPinIcon, PlusIcon, TicketIcon } from "@heroicons/react/24/outline";
import { HeartIcon as HeartSolid, StarIcon as StarSolid } from "@heroicons/react/24/solid";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

const AuthModal = lazy(() => import("../components/AuthModal"));

function formatDateFull(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getEventIcon(category) {
  switch (category) {
    case "Концерты":
      return "🎵";
    case "Выставки":
      return "🎨";
    case "Лекции":
      return "💡";
    default:
      return "🎪";
  }
}

export default function EventPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [ticketsLeft, setTicketsLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isFav, setIsFav] = useState(false);
  const [qty, setQty] = useState(1);
  const [buying, setBuying] = useState(false);
  const [bought, setBought] = useState(null);
  const [error, setError] = useState("");
  const [authModal, setAuthModal] = useState(null);

  useEffect(() => {
    let cancelled = false;

    api
      .get(`/events/${id}`)
      .then(({ data }) => {
        if (cancelled) return;
        setEvent(data.event);
        setReviews(data.reviews);
        setTicketsLeft(data.ticketsLeft);
      })
      .catch(() => {
        if (!cancelled) {
          navigate("/");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  useEffect(() => {
    let cancelled = false;

    if (!user || !id) {
      setIsFav(false);
      return undefined;
    }

    api
      .get(`/favorites/check/${id}`)
      .then(({ data }) => {
        if (!cancelled) {
          setIsFav(data.favorited);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [id, user]);

  useEffect(() => {
    const maxSelectableTickets = Math.max(1, Math.min(10, ticketsLeft || 1));
    setQty((currentQty) => Math.min(currentQty, maxSelectableTickets));
  }, [ticketsLeft]);

  const toggleFavorite = async () => {
    if (!user) {
      setAuthModal("login");
      return;
    }

    try {
      const { data } = await api.post("/favorites/toggle", { event_id: Number(id) });
      setIsFav(data.favorited);
    } catch {
      // Ignore favorite toggle failures to keep the page responsive.
    }
  };

  const buyTicket = async () => {
    if (!user) {
      setAuthModal("login");
      return;
    }

    setBuying(true);
    setError("");

    try {
      const { data } = await api.post("/tickets", { event_id: Number(id), quantity: qty });
      setBought(data.ticket);
      setTicketsLeft(typeof data.ticketsLeft === "number" ? data.ticketsLeft : Math.max(ticketsLeft - qty, 0));
    } catch (requestError) {
      const nextTicketsLeft = requestError.response?.data?.ticketsLeft;
      if (typeof nextTicketsLeft === "number") {
        setTicketsLeft(nextTicketsLeft);
      }
      setError(requestError.response?.data?.error || "Ошибка покупки");
    } finally {
      setBuying(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-4 animate-pulse">
        <div className="h-6 skeleton w-1/4" />
        <div className="h-64 skeleton" />
        <div className="h-48 skeleton" />
      </div>
    );
  }

  if (!event) return null;

  const isFree = event.price === 0;
  const maxSelectableTickets = Math.max(1, Math.min(10, ticketsLeft || 1));

  return (
    <>
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-zinc-400 hover:text-primary-600 mb-5 transition-colors font-medium" type="button">
          <ChevronLeftIcon className="w-4 h-4" /> Назад к афише
        </button>

        <div className="event-card mb-5 animate-fade-up">
          <div className="h-52 bg-gradient-to-br from-primary-100 via-primary-50 to-accent-50 flex items-center justify-center relative">
            <span className="text-7xl opacity-20 animate-float">{getEventIcon(event.category)}</span>
            <button
              onClick={toggleFavorite}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-colors shadow-sm"
              aria-label={isFav ? "Убрать из избранного" : "Добавить в избранное"}
              type="button"
            >
              {isFav ? <HeartSolid className="w-5 h-5 text-pink-500" /> : <HeartIcon className="w-5 h-5 text-zinc-400" />}
            </button>
          </div>
          <div className="p-6">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="tag tag--category">{event.category}</span>
              {isFree && <span className="tag tag--free">Бесплатно</span>}
              {ticketsLeft < 20 && ticketsLeft > 0 && <span className="tag tag--hot">Осталось {ticketsLeft} мест</span>}
              {ticketsLeft === 0 && <span className="tag tag--hot">Распродано</span>}
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-extrabold text-zinc-900 mb-3">{event.title}</h1>
            <div className="flex flex-wrap gap-4 text-sm text-zinc-500 mb-4">
              <span className="flex items-center gap-1.5">
                <CalendarDaysIcon className="w-4 h-4 text-primary-400" />
                {formatDateFull(event.date)}
              </span>
              <span className="flex items-center gap-1.5">
                <ClockIcon className="w-4 h-4 text-primary-400" />
                {event.time}
                {event.end_time ? ` - ${event.end_time}` : ""}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPinIcon className="w-4 h-4 text-primary-400" />
                {event.venue}
              </span>
            </div>
            {event.address && <p className="text-xs text-zinc-400 mb-4">{event.address}</p>}
            <p className="text-zinc-600 leading-relaxed text-sm whitespace-pre-line">{event.description}</p>
            {event.organizer && (
              <p className="mt-3 text-xs text-zinc-400">
                Организатор: <span className="font-semibold text-zinc-600">{event.organizer}</span>
              </p>
            )}
            {event.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-4">
                {event.tags.map((tag) => (
                  <span key={tag} className="text-xs bg-zinc-100 text-zinc-500 px-2 py-0.5 rounded-full">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {!bought ? (
          <div className="event-card p-6 mb-5 animate-fade-up" style={{ animationDelay: "80ms" }}>
            <h2 className="font-display font-bold text-zinc-900 mb-4 flex items-center gap-2">
              <TicketIcon className="w-5 h-5 text-primary-500" /> Купить билет
            </h2>
            {ticketsLeft === 0 ? (
              <p className="text-zinc-400 text-sm">Все билеты распроданы</p>
            ) : (
              <>
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-sm text-zinc-500">Количество:</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setQty((currentQty) => Math.max(1, currentQty - 1))}
                      className="w-8 h-8 rounded-lg border border-zinc-200 flex items-center justify-center hover:border-primary-400 transition-colors"
                      aria-label="Уменьшить количество билетов"
                      type="button"
                    >
                      <MinusIcon className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center font-bold text-lg">{qty}</span>
                    <button
                      onClick={() => setQty((currentQty) => Math.min(maxSelectableTickets, currentQty + 1))}
                      className="w-8 h-8 rounded-lg border border-zinc-200 flex items-center justify-center hover:border-primary-400 transition-colors"
                      aria-label="Увеличить количество билетов"
                      type="button"
                    >
                      <PlusIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-primary-50 to-accent-50 rounded-2xl mb-4 border border-primary-100">
                  <span className="text-sm text-zinc-600">Итого</span>
                  <span className="text-2xl font-display font-extrabold text-primary-700">
                    {isFree ? "Бесплатно" : `${(event.price * qty).toLocaleString("ru-RU")} ₽`}
                  </span>
                </div>
                {error && <div className="mb-3 px-3 py-2 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">{error}</div>}
                <button onClick={buyTicket} disabled={buying || ticketsLeft === 0} className="btn-primary w-full py-3 text-sm disabled:opacity-50" type="button">
                  {buying ? "Оформление..." : isFree ? "Зарегистрироваться бесплатно" : `Купить за ${(event.price * qty).toLocaleString("ru-RU")} ₽`}
                </button>
                <p className="text-xs text-zinc-400 text-center mt-2">Осталось {ticketsLeft} мест &middot; Мгновенное подтверждение</p>
              </>
            )}
          </div>
        ) : (
          <div className="event-card p-6 mb-5 text-center animate-scale-in">
            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircleIcon className="w-9 h-9 text-emerald-500" />
            </div>
            <h2 className="text-xl font-display font-extrabold text-zinc-900 mb-1">Билет оформлен!</h2>
            <p className="text-zinc-500 text-sm mb-3">{event.title}</p>
            <div className="ticket-code mx-auto w-fit mb-4">{bought.ticket_code}</div>
            <p className="text-xs text-zinc-400">Код билета сохранен в разделе «Мои билеты»</p>
          </div>
        )}

        {reviews.length > 0 && (
          <div className="event-card p-6 animate-fade-up" style={{ animationDelay: "160ms" }}>
            <h2 className="font-display font-bold text-zinc-900 mb-4">
              Отзывы <span className="text-zinc-400 font-normal text-sm">({reviews.length})</span>
            </h2>
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="border-b border-zinc-50 last:border-0 pb-4 last:pb-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-200 to-accent-200 flex items-center justify-center">
                        <span className="text-primary-700 text-xs font-bold">{review.user_name?.[0] || "?"}</span>
                      </div>
                      <span className="text-sm font-semibold text-zinc-800">{review.user_name}</span>
                    </div>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <StarSolid key={rating} className={`w-3.5 h-3.5 ${rating <= review.rating ? "text-amber-400" : "text-zinc-200"}`} />
                      ))}
                    </div>
                  </div>
                  {review.text && <p className="text-sm text-zinc-600 ml-9">{review.text}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {authModal && (
        <Suspense fallback={null}>
          <AuthModal mode={authModal} onClose={() => setAuthModal(null)} onSwitch={setAuthModal} />
        </Suspense>
      )}
    </>
  );
}
