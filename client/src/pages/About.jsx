import { SparklesIcon, ShieldCheckIcon, BoltIcon, HeartIcon, GlobeAltIcon, DevicePhoneMobileIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import { useState } from "react";

const FEATURES = [
  { icon: SparklesIcon, title: "Персональные рекомендации", desc: "Алгоритм подбирает события по вашим интересам и истории посещений. Чем больше пользуетесь — тем точнее." },
  { icon: BoltIcon, title: "Мгновенная покупка", desc: "От выбора до билета — 3 клика. Без обязательной регистрации, без скрытых комиссий." },
  { icon: ShieldCheckIcon, title: "Безопасность", desc: "JWT-аутентификация, шифрование паролей, защита от XSS и CSRF атак." },
  { icon: HeartIcon, title: "Избранное с уведомлениями", desc: "Сохраняйте события и получайте напоминания о начале продаж и скором начале." },
  { icon: GlobeAltIcon, title: "Все площадки города", desc: "200+ площадок Москвы: от баров и клубов до музеев и парков." },
  { icon: DevicePhoneMobileIcon, title: "Адаптивный дизайн", desc: "Работает идеально на любом устройстве — от смартфона до десктопа." },
];

const FAQ = [
  { q: "Как купить билет?", a: "Выберите событие, нажмите «Подробнее», затем «Купить билет». Оплата проходит мгновенно, код билета появится на экране и в разделе «Мои билеты»." },
  { q: "Можно ли вернуть билет?", a: "Да, вы можете отменить билет в разделе «Мои билеты». Деньги будут возвращены, место освободится для других пользователей." },
  { q: "Как работают рекомендации?", a: "При регистрации вы выбираете интересы (музыка, искусство, технологии и др.). На основе этих данных и истории просмотров система подбирает релевантные события." },
  { q: "Есть ли скрытые комиссии?", a: "Нет. Цена, указанная на карточке события — финальная. Никаких дополнительных сборов при оплате." },
  { q: "Нужна ли регистрация для покупки?", a: "Да, для покупки нужен аккаунт — это позволяет сохранить историю билетов, отправить уведомления и обеспечить возможность возврата." },
];

function FaqItem({ item }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-zinc-100 last:border-0">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between py-4 text-left group">
        <span className="text-sm font-semibold text-zinc-800 group-hover:text-primary-600 transition-colors">{item.q}</span>
        <ChevronDownIcon className={`w-5 h-5 text-zinc-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <p className="text-sm text-zinc-500 pb-4 leading-relaxed animate-fade-in">{item.a}</p>}
    </div>
  );
}

export default function About() {
  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 text-white">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent-500/10 rounded-full blur-3xl" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 py-20 text-center">
          <h1 className="font-display text-4xl md:text-5xl font-extrabold mb-4">
            О <span className="text-primary-400">City</span><span className="text-accent-400">Pulse</span>
          </h1>
          <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
            Мы создали сервис, который помогает не пропускать лучшие события города. Без информационного шума, скрытых комиссий и бесконечного скроллинга.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-14">
        <div className="text-center mb-12">
          <h2 className="font-display text-2xl font-extrabold text-zinc-900 mb-3">Наша миссия</h2>
          <p className="text-zinc-500 max-w-xl mx-auto">Сделать городской досуг доступным и персональным. Каждый человек заслуживает событий, которые резонируют именно с ним.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <div key={f.title} className="event-card p-5 text-center animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-accent-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <f.icon className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="font-bold text-zinc-900 text-sm mb-1.5">{f.title}</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tech stack */}
      <section className="bg-zinc-50 py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h2 className="font-display text-2xl font-extrabold text-zinc-900 mb-8 text-center">Технологический стек</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { name: "React 18", desc: "UI-библиотека" },
              { name: "Tailwind CSS", desc: "CSS-фреймворк" },
              { name: "Node.js", desc: "Серверная платформа" },
              { name: "Express", desc: "API-фреймворк" },
              { name: "SQLite", desc: "База данных" },
              { name: "JWT", desc: "Аутентификация" },
              { name: "Vite", desc: "Сборщик" },
              { name: "SCSS", desc: "Препроцессор" },
            ].map(t => (
              <div key={t.name} className="bg-white p-4 rounded-2xl border border-zinc-200 text-center">
                <div className="font-bold text-sm text-primary-700">{t.name}</div>
                <div className="text-xs text-zinc-400 mt-0.5">{t.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-2xl mx-auto px-4 sm:px-6 py-14">
        <h2 className="font-display text-2xl font-extrabold text-zinc-900 mb-6 text-center">Часто задаваемые вопросы</h2>
        <div className="event-card p-6">
          {FAQ.map((item, i) => <FaqItem key={i} item={item} />)}
        </div>
      </section>
    </main>
  );
}
