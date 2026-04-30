import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { UserCircleIcon, Cog6ToothIcon, ClockIcon, TicketIcon, HeartIcon, ShieldCheckIcon, PencilIcon, CheckIcon, XMarkIcon, EyeIcon, EyeSlashIcon, SparklesIcon } from "@heroicons/react/24/outline";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

const INTEREST_OPTIONS = ["музыка", "искусство", "технологии", "еда", "спорт", "театр", "кино", "наука", "мода", "юмор", "дети", "бизнес", "фотография", "йога"];
const TABS = [
  { key: "overview", label: "Обзор", icon: UserCircleIcon },
  { key: "settings", label: "Настройки", icon: Cog6ToothIcon },
  { key: "history", label: "История", icon: ClockIcon },
  { key: "security", label: "Безопасность", icon: ShieldCheckIcon },
];

export default function Profile() {
  const { user, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("overview");
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [recentTickets, setRecentTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  // Settings state
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editInterests, setEditInterests] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  // Password state
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [pwdMsg, setPwdMsg] = useState("");
  const [pwdError, setPwdError] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [changingPwd, setChangingPwd] = useState(false);

  // History
  const [history, setHistory] = useState([]);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyTotal, setHistoryTotal] = useState(0);

  useEffect(() => { if (!authLoading && !user) navigate("/"); }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user) return;
    api.get("/profile").then(({ data }) => {
      setProfile(data.user); setStats(data.stats); setRecentTickets(data.recentTickets);
      setEditName(data.user.name); setEditPhone(data.user.phone || ""); setEditInterests(data.user.interests || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    if (tab === "history" && user) {
      api.get("/profile/history", { params: { page: historyPage } }).then(({ data }) => {
        setHistory(data.tickets); setHistoryTotal(data.pagination.pages);
      });
    }
  }, [tab, historyPage, user]);

  const saveProfile = async () => {
    setSaving(true); setSaveMsg("");
    try {
      const { data } = await api.put("/profile/update", { name: editName, phone: editPhone, interests: editInterests });
      setProfile(data.user); setSaveMsg("Профиль сохранён!");
      setTimeout(() => setSaveMsg(""), 3000);
    } catch (err) { setSaveMsg(err.response?.data?.error || "Ошибка"); }
    finally { setSaving(false); }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (newPwd !== confirmPwd) { setPwdError("Пароли не совпадают"); return; }
    setChangingPwd(true); setPwdError(""); setPwdMsg("");
    try {
      await api.put("/profile/password", { currentPassword: currentPwd, newPassword: newPwd });
      setPwdMsg("Пароль изменён!"); setCurrentPwd(""); setNewPwd(""); setConfirmPwd("");
      setTimeout(() => setPwdMsg(""), 3000);
    } catch (err) { setPwdError(err.response?.data?.error || "Ошибка"); }
    finally { setChangingPwd(false); }
  };

  const toggleInterest = (i) => {
    setEditInterests(prev => prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]);
  };

  const fmt = (d) => new Date(d + "T00:00:00").toLocaleDateString("ru-RU", { day: "numeric", month: "short", year: "numeric" });

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse"><div className="h-40 skeleton mb-4" /><div className="h-64 skeleton" /></div>;

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Header card */}
      <div className="event-card p-6 mb-6 animate-fade-up">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-accent-400 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg">
            <span className="text-white text-2xl font-display font-bold">{profile?.name?.[0]}</span>
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-display font-extrabold text-zinc-900">{profile?.name}</h1>
            <p className="text-sm text-zinc-500">{profile?.email}</p>
            {profile?.phone && <p className="text-xs text-zinc-400 mt-0.5">{profile.phone}</p>}
          </div>
          <button onClick={logout} className="btn-ghost text-sm hidden sm:block">Выйти</button>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-zinc-100">
            {[
              { label: "Билетов", value: stats.active_tickets, icon: TicketIcon, color: "text-primary-500" },
              { label: "Избранное", value: stats.favorites, icon: HeartIcon, color: "text-pink-500" },
              { label: "Потрачено", value: `${stats.total_spent.toLocaleString("ru-RU")} ₽`, icon: SparklesIcon, color: "text-accent-500" },
              { label: "Всего покупок", value: stats.total_tickets, icon: ClockIcon, color: "text-zinc-500" },
            ].map(s => (
              <div key={s.label} className="flex items-center gap-2.5 p-3 bg-zinc-50 rounded-xl">
                <s.icon className={`w-5 h-5 ${s.color} flex-shrink-0`} />
                <div><div className="text-base font-extrabold text-zinc-900">{s.value}</div><div className="text-xs text-zinc-400">{s.label}</div></div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-zinc-100 p-1 rounded-2xl mb-6">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${tab === t.key ? "bg-white text-primary-700 shadow-sm" : "text-zinc-500 hover:text-zinc-700"}`}>
            <t.icon className="w-4 h-4" /><span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "overview" && (
        <div className="space-y-4 animate-fade-up">
          <div className="event-card p-5">
            <h2 className="font-display font-bold text-zinc-900 mb-3">Интересы</h2>
            <div className="flex flex-wrap gap-2">
              {(profile?.interests || []).map(i => (
                <span key={i} className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-xs font-bold">#{i}</span>
              ))}
              {(!profile?.interests || profile.interests.length === 0) && <span className="text-sm text-zinc-400">Не указаны — настройте в разделе «Настройки»</span>}
            </div>
          </div>
          <div className="event-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display font-bold text-zinc-900">Последние билеты</h2>
              <Link to="/tickets" className="text-xs text-primary-600 font-bold hover:underline">Все →</Link>
            </div>
            {recentTickets.length === 0 ? (
              <p className="text-sm text-zinc-400">Пока нет покупок</p>
            ) : (
              <div className="space-y-2">
                {recentTickets.map(t => (
                  <div key={t.id} className="flex items-center justify-between p-3 bg-zinc-50 rounded-xl">
                    <div>
                      <p className="text-sm font-semibold text-zinc-800">{t.event_title}</p>
                      <p className="text-xs text-zinc-400">{fmt(t.event_date)} · {t.event_time}</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${t.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-zinc-200 text-zinc-500"}`}>
                      {t.status === "active" ? "Активен" : "Отменён"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "settings" && (
        <div className="event-card p-6 animate-fade-up">
          <h2 className="font-display font-bold text-zinc-900 mb-4">Редактировать профиль</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-zinc-500 mb-1.5 uppercase tracking-wide">Имя</label>
              <input type="text" value={editName} onChange={e => setEditName(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-500 mb-1.5 uppercase tracking-wide">Телефон</label>
              <input type="tel" value={editPhone} onChange={e => setEditPhone(e.target.value)} placeholder="+7 (999) 000-00-00" className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-wide">Интересы <span className="text-zinc-300 normal-case">— для рекомендаций</span></label>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map(i => (
                  <button key={i} onClick={() => toggleInterest(i)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${editInterests.includes(i) ? "bg-primary-600 text-white shadow-sm" : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"}`}>
                    {editInterests.includes(i) ? "✓ " : ""}#{i}
                  </button>
                ))}
              </div>
            </div>
            {saveMsg && <div className={`px-3 py-2 rounded-xl text-sm ${saveMsg.includes("Ошибка") ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"}`}>{saveMsg}</div>}
            <button onClick={saveProfile} disabled={saving} className="btn-primary py-2.5 px-6 text-sm disabled:opacity-50">
              {saving ? "Сохранение..." : "Сохранить изменения"}
            </button>
          </div>
        </div>
      )}

      {tab === "history" && (
        <div className="space-y-3 animate-fade-up">
          {history.length === 0 ? (
            <div className="text-center py-16 text-zinc-400"><ClockIcon className="w-12 h-12 mx-auto mb-3 opacity-20" /><p className="font-semibold">История пуста</p></div>
          ) : history.map(t => (
            <div key={t.id} className="event-card p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${t.status === "active" ? "bg-primary-50" : "bg-zinc-100"}`}>
                <TicketIcon className={`w-5 h-5 ${t.status === "active" ? "text-primary-500" : "text-zinc-400"}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-zinc-800 truncate">{t.event_title}</p>
                <p className="text-xs text-zinc-400">{fmt(t.event_date)} · {t.event_venue} · {t.quantity} шт</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-bold text-zinc-700">{t.total_price > 0 ? `${t.total_price.toLocaleString("ru-RU")} ₽` : "Бесплатно"}</p>
                <span className={`text-xs font-bold ${t.status === "active" ? "text-emerald-600" : "text-zinc-400"}`}>{t.status === "active" ? "Активен" : "Отменён"}</span>
              </div>
            </div>
          ))}
          {historyTotal > 1 && (
            <div className="flex justify-center gap-2 mt-4">
              {Array.from({ length: historyTotal }).map((_, i) => (
                <button key={i} onClick={() => setHistoryPage(i + 1)}
                  className={`w-8 h-8 rounded-lg text-sm font-bold transition-colors ${historyPage === i + 1 ? "bg-primary-600 text-white" : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"}`}>
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "security" && (
        <div className="event-card p-6 animate-fade-up">
          <h2 className="font-display font-bold text-zinc-900 mb-4 flex items-center gap-2"><ShieldCheckIcon className="w-5 h-5 text-primary-500" /> Смена пароля</h2>
          <form onSubmit={changePassword} className="space-y-4 max-w-md">
            <div>
              <label className="block text-xs font-bold text-zinc-500 mb-1.5 uppercase tracking-wide">Текущий пароль</label>
              <div className="relative">
                <input type={showPwd ? "text" : "password"} value={currentPwd} onChange={e => setCurrentPwd(e.target.value)} required className="input-field pr-10" />
                <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400">
                  {showPwd ? <EyeSlashIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-500 mb-1.5 uppercase tracking-wide">Новый пароль</label>
              <input type="password" value={newPwd} onChange={e => setNewPwd(e.target.value)} required minLength={6} placeholder="Минимум 6 символов" className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-500 mb-1.5 uppercase tracking-wide">Подтвердите пароль</label>
              <input type="password" value={confirmPwd} onChange={e => setConfirmPwd(e.target.value)} required className="input-field" />
            </div>
            {pwdError && <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">{pwdError}</div>}
            {pwdMsg && <div className="px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-600">{pwdMsg}</div>}
            <button type="submit" disabled={changingPwd} className="btn-primary py-2.5 px-6 text-sm disabled:opacity-50">
              {changingPwd ? "Сохранение..." : "Изменить пароль"}
            </button>
          </form>
          <div className="mt-8 pt-6 border-t border-zinc-100">
            <h3 className="font-bold text-zinc-900 mb-2 text-sm">Данные аккаунта</h3>
            <div className="text-sm text-zinc-500 space-y-1">
              <p>Email: <span className="font-semibold text-zinc-700">{profile?.email}</span></p>
              <p>Зарегистрирован: <span className="font-semibold text-zinc-700">{profile?.created_at ? new Date(profile.created_at).toLocaleDateString("ru-RU") : "—"}</span></p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
