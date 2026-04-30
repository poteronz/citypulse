import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthModal from "./AuthModal";
import { SparklesIcon, UserCircleIcon, HeartIcon, TicketIcon, Bars3Icon, XMarkIcon, ArrowRightOnRectangleIcon } from "@heroicons/react/24/outline";

export default function Header() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [authModal, setAuthModal] = useState(null);

  const navLinks = [
    { to: "/", label: "Афиша" },
    { to: "/about", label: "О сервисе" },
    ...(user ? [
      { to: "/favorites", label: "Избранное" },
      { to: "/tickets", label: "Билеты" },
      { to: "/profile", label: "Кабинет" },
    ] : []),
  ];

  const isActive = (p) => location.pathname === p;

  return (
    <>
      <header className="bg-white/90 backdrop-blur-md sticky top-0 z-40 border-b border-zinc-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                <SparklesIcon className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold tracking-tight">
                <span className="text-primary-600">City</span><span className="text-accent-500">Pulse</span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map(l => (
                <Link key={l.to} to={l.to}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${isActive(l.to)
                    ? "bg-primary-50 text-primary-700"
                    : "text-zinc-500 hover:text-primary-600 hover:bg-zinc-50"}`}>
                  {l.label}
                </Link>
              ))}
            </nav>

            <div className="hidden md:flex items-center gap-2">
              {user ? (
                <>
                  <Link to="/favorites" className="p-2 text-zinc-400 hover:text-pink-500 transition-colors">
                    <HeartIcon className="w-5 h-5" />
                  </Link>
                  <Link to="/tickets" className="p-2 text-zinc-400 hover:text-primary-600 transition-colors">
                    <TicketIcon className="w-5 h-5" />
                  </Link>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-semibold text-zinc-700 bg-zinc-50">
                    <div className="w-7 h-7 bg-gradient-to-br from-primary-400 to-accent-400 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">{user.name[0]}</span>
                    </div>
                    <span className="max-w-[100px] truncate">{user.name}</span>
                  </div>
                  <button onClick={logout} className="p-2 text-zinc-400 hover:text-red-500 transition-colors" title="Выйти">
                    <ArrowRightOnRectangleIcon className="w-5 h-5" />
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => setAuthModal("login")} className="px-4 py-2 text-sm font-semibold text-zinc-600 hover:text-primary-600 transition-colors">
                    Войти
                  </button>
                  <button onClick={() => setAuthModal("register")} className="btn-primary text-sm px-5 py-2">
                    Регистрация
                  </button>
                </>
              )}
            </div>

            <button className="md:hidden p-2 text-zinc-500" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-zinc-100 bg-white animate-slide-down">
            <div className="px-4 py-3 space-y-1">
              {navLinks.map(l => (
                <Link key={l.to} to={l.to} onClick={() => setMenuOpen(false)}
                  className={`block px-3 py-2.5 rounded-xl text-sm font-semibold ${isActive(l.to) ? "bg-primary-50 text-primary-700" : "text-zinc-600 hover:bg-zinc-50"}`}>
                  {l.label}
                </Link>
              ))}
              <div className="pt-3 border-t border-zinc-100">
                {user ? (
                  <button onClick={() => { logout(); setMenuOpen(false); }} className="w-full text-left px-3 py-2 text-sm text-red-500 font-semibold">
                    Выйти ({user.name})
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={() => { setAuthModal("login"); setMenuOpen(false); }} className="flex-1 py-2.5 text-sm font-semibold text-primary-600 border border-primary-200 rounded-xl">Войти</button>
                    <button onClick={() => { setAuthModal("register"); setMenuOpen(false); }} className="flex-1 py-2.5 text-sm font-semibold bg-primary-600 text-white rounded-xl">Регистрация</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </header>
      {authModal && <AuthModal mode={authModal} onClose={() => setAuthModal(null)} onSwitch={setAuthModal} />}
    </>
  );
}
