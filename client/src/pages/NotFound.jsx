import { Link } from "react-router-dom";
export default function NotFound() {
  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center">
        <div className="text-8xl font-display font-extrabold bg-gradient-to-r from-primary-200 to-accent-200 bg-clip-text text-transparent mb-4 select-none">404</div>
        <h1 className="text-2xl font-bold text-zinc-800 mb-2">Страница не найдена</h1>
        <p className="text-zinc-500 mb-8">Возможно, она переехала или вы перешли по неверной ссылке.</p>
        <Link to="/" className="btn-primary px-6 py-3 text-sm">← На главную</Link>
      </div>
    </main>
  );
}
