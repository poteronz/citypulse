import { Link } from "react-router-dom";
import { CalendarDaysIcon, MapPinIcon, TicketIcon, HeartIcon, ClockIcon } from "@heroicons/react/24/outline";
import { HeartIcon as HeartSolid } from "@heroicons/react/24/solid";

const CAT_COLORS = {
  "Концерты":  { bg: "bg-purple-50", text: "text-purple-700", dot: "bg-purple-400" },
  "Выставки":  { bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-400" },
  "Лекции":    { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-400" },
  "Фестивали": { bg: "bg-orange-50", text: "text-orange-700", dot: "bg-orange-400" },
};

function formatDate(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  const today = new Date(); today.setHours(0,0,0,0);
  const diff = Math.round((d - today) / 86400000);
  if (diff === 0) return "Сегодня";
  if (diff === 1) return "Завтра";
  return d.toLocaleDateString("ru-RU", { day: "numeric", month: "short", weekday: "short" });
}

export default function EventCard({ event, index = 0, isFavorited, onToggleFavorite }) {
  const cat = CAT_COLORS[event.category] || CAT_COLORS["Концерты"];
  const ticketsLeft = event.total_tickets - event.tickets_sold;
  const almostSold = ticketsLeft > 0 && ticketsLeft < 20;
  const isFree = event.price === 0;

  return (
    <div className="event-card animate-fade-up" style={{ animationDelay: `${index * 50}ms` }}>
      {/* Image placeholder with gradient */}
      <div className="h-44 relative overflow-hidden bg-gradient-to-br from-primary-100 via-primary-50 to-accent-50">
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-5xl opacity-30 animate-float" style={{ animationDelay: `${index * 200}ms` }}>
            {event.category === "Концерты" ? "🎵" : event.category === "Выставки" ? "🎨" : event.category === "Лекции" ? "💡" : "🎪"}
          </span>
        </div>
        {/* Category badge */}
        <div className={`absolute top-3 left-3 ${cat.bg} ${cat.text} px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5`}>
          <span className={`w-1.5 h-1.5 rounded-full ${cat.dot}`}></span>
          {event.category}
        </div>
        {/* Favorite button */}
        {onToggleFavorite && (
          <button onClick={(e) => { e.preventDefault(); onToggleFavorite(event.id); }}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-colors shadow-sm">
            {isFavorited ? <HeartSolid className="w-4 h-4 text-pink-500" /> : <HeartIcon className="w-4 h-4 text-zinc-400" />}
          </button>
        )}
        {/* Tags */}
        <div className="absolute bottom-3 left-3 flex gap-1.5">
          {isFree && <span className="tag tag--free">Бесплатно</span>}
          {almostSold && <span className="tag tag--hot">Мало мест</span>}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col gap-2.5">
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <CalendarDaysIcon className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="font-semibold text-primary-600">{formatDate(event.date)}</span>
          <span>·</span>
          <ClockIcon className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{event.time}</span>
        </div>

        <h3 className="font-bold text-zinc-900 leading-snug line-clamp-2">{event.title}</h3>

        {event.short_desc && (
          <p className="text-xs text-zinc-500 leading-relaxed line-clamp-2">{event.short_desc}</p>
        )}

        <div className="flex items-center gap-1.5 text-xs text-zinc-400">
          <MapPinIcon className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="truncate">{event.venue}</span>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-zinc-50 mt-auto">
          <div>
            {isFree ? (
              <span className="text-base font-extrabold text-emerald-600">Бесплатно</span>
            ) : (
              <>
                <span className="text-base font-extrabold text-zinc-900">от {event.price.toLocaleString("ru-RU")} ₽</span>
                {event.price_max && <span className="text-xs text-zinc-400 ml-1">– {event.price_max.toLocaleString("ru-RU")} ₽</span>}
              </>
            )}
          </div>
          <Link to={`/event/${event.id}`} className="btn-primary text-xs px-4 py-2">
            Подробнее →
          </Link>
        </div>
      </div>
    </div>
  );
}
