import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { TicketIcon, CalendarDaysIcon, ClockIcon, MapPinIcon, XCircleIcon } from "@heroicons/react/24/outline";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function MyTickets() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelId, setCancelId] = useState(null);

  useEffect(() => { if (!authLoading && !user) navigate("/"); }, [user, authLoading, navigate]);
  useEffect(() => {
    if (!user) return;
    api.get("/tickets/my").then(({ data }) => setTickets(data.tickets)).catch(() => {}).finally(() => setLoading(false));
  }, [user]);

  const cancel = async (id) => {
    try {
      await api.delete(`/tickets/${id}`);
      setTickets(prev => prev.map(t => t.id === id ? { ...t, status: "cancelled" } : t));
      setCancelId(null);
    } catch (err) { alert(err.response?.data?.error || "Ошибка"); }
  };

  const fmt = (d) => new Date(d + "T00:00:00").toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
  const active = tickets.filter(t => t.status === "active");
  const cancelled = tickets.filter(t => t.status === "cancelled");

  return (
    <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center"><TicketIcon className="w-5 h-5 text-white" /></div>
        <div><h1 className="text-2xl font-display font-extrabold text-zinc-900">Мои билеты</h1><p className="text-xs text-zinc-400">{active.length} активных</p></div>
      </div>
      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="event-card p-5 h-28 skeleton" />)}</div>
      ) : tickets.length === 0 ? (
        <div className="text-center py-20 text-zinc-400"><TicketIcon className="w-12 h-12 mx-auto mb-3 opacity-20" /><p className="font-semibold">Нет билетов</p><Link to="/" className="mt-3 inline-block text-primary-600 text-sm font-bold hover:underline">Найти событие →</Link></div>
      ) : (
        <div className="space-y-3">
          {[...active, ...cancelled].map(ticket => (
            <div key={ticket.id} className={`event-card p-5 animate-fade-up ${ticket.status === "cancelled" ? "opacity-50" : ""}`}>
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-100 to-accent-100 flex items-center justify-center flex-shrink-0">
                  <TicketIcon className="w-6 h-6 text-primary-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link to={`/event/${ticket.event_id}`} className="font-bold text-zinc-900 text-sm hover:text-primary-600 transition-colors">{ticket.event_title}</Link>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${ticket.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-zinc-100 text-zinc-500"}`}>
                      {ticket.status === "active" ? "Активен" : "Отменён"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-zinc-500">
                    <span className="flex items-center gap-1"><CalendarDaysIcon className="w-3.5 h-3.5" />{fmt(ticket.event_date)}</span>
                    <span className="flex items-center gap-1"><ClockIcon className="w-3.5 h-3.5" />{ticket.event_time}</span>
                    <span className="flex items-center gap-1"><MapPinIcon className="w-3.5 h-3.5" />{ticket.event_venue}</span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="ticket-code text-xs py-1 px-2">{ticket.ticket_code}</div>
                    <span className="text-sm font-bold text-zinc-700">{ticket.quantity} шт · {ticket.total_price > 0 ? `${ticket.total_price.toLocaleString("ru-RU")} ₽` : "Бесплатно"}</span>
                  </div>
                </div>
              </div>
              {ticket.status === "active" && (
                <div className="mt-3 flex justify-end">
                  <button onClick={() => setCancelId(ticket.id)} className="text-xs text-red-400 hover:text-red-600 font-bold flex items-center gap-1 transition-colors"><XCircleIcon className="w-4 h-4" /> Отменить</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {cancelId && (
        <div className="modal-overlay" onClick={() => setCancelId(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3 className="text-base font-extrabold text-zinc-900 mb-2">Отменить билет?</h3>
            <p className="text-sm text-zinc-500 mb-5">Деньги будут возвращены, место освободится.</p>
            <div className="flex gap-2">
              <button onClick={() => setCancelId(null)} className="flex-1 py-2.5 border border-zinc-200 rounded-xl text-sm font-semibold text-zinc-600 hover:bg-zinc-50">Оставить</button>
              <button onClick={() => cancel(cancelId)} className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-bold transition-colors">Отменить</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
