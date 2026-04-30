import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { XMarkIcon, EyeIcon, EyeSlashIcon, SparklesIcon } from "@heroicons/react/24/outline";

export default function AuthModal({ mode, onClose, onSwitch }) {
  const { login, register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const isLogin = mode === "login";

  const onChange = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setError(""); };

  const onSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError("");
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.name, form.email, form.password, form.phone);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.errors?.[0]?.msg || "Ошибка");
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center">
              <SparklesIcon className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-lg font-bold text-zinc-900">{isLogin ? "Вход в CityPulse" : "Создать аккаунт"}</h2>
          </div>
          <button onClick={onClose} className="p-1.5 text-zinc-400 hover:text-zinc-600 rounded-lg hover:bg-zinc-100 transition-colors">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>
        {error && <div className="mb-4 px-3 py-2.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">{error}</div>}
        <form onSubmit={onSubmit} className="space-y-3.5">
          {!isLogin && (
            <div>
              <label className="block text-xs font-bold text-zinc-500 mb-1.5 uppercase tracking-wide">Имя</label>
              <input type="text" name="name" value={form.name} onChange={onChange} required placeholder="Ваше имя" className="input-field" />
            </div>
          )}
          <div>
            <label className="block text-xs font-bold text-zinc-500 mb-1.5 uppercase tracking-wide">Email</label>
            <input type="email" name="email" value={form.email} onChange={onChange} required placeholder="example@mail.ru" className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-500 mb-1.5 uppercase tracking-wide">Пароль</label>
            <div className="relative">
              <input type={showPwd ? "text" : "password"} name="password" value={form.password} onChange={onChange} required minLength={6} placeholder="Минимум 6 символов" className="input-field pr-10" />
              <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600">
                {showPwd ? <EyeSlashIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 text-sm disabled:opacity-50 mt-1">
            {loading ? "Загрузка…" : isLogin ? "Войти" : "Создать аккаунт"}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-zinc-500">
          {isLogin ? "Нет аккаунта? " : "Уже есть аккаунт? "}
          <button onClick={() => onSwitch(isLogin ? "register" : "login")} className="text-primary-600 font-bold hover:text-primary-700">{isLogin ? "Зарегистрироваться" : "Войти"}</button>
        </p>
        {isLogin && (
          <div className="mt-3 p-2.5 bg-zinc-50 rounded-xl text-center text-xs text-zinc-400 border border-zinc-100">
            Демо: <span className="font-mono font-semibold text-zinc-600">demo@citypulse.ru</span> / <span className="font-mono font-semibold text-zinc-600">demo1234</span>
          </div>
        )}
      </div>
    </div>
  );
}
