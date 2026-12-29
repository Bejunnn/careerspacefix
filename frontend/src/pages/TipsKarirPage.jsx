import { useState } from 'react';
import ArticleDrawer from '../components/ArticleDrawer';
import { ARTICLES } from '../data/articles';

export default function TipsKarirPage() {
  const [selected, setSelected] = useState(null);

  return (
    <div className="pb-8">
      <header>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Tips Karir</h1>
        <p className="mt-2 max-w-2xl text-secondary">
          Panduan singkat seputar wawancara, CV, dan cara bekerja yang lebih baik.
        </p>
      </header>

      <ul className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {ARTICLES.map((article) => (
          <li key={article.slug}>
            {/* Tautan "Baca artikel" diperluas sehingga seluruh kartu bisa diklik */}
            <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white focus-within:ring-2 focus-within:ring-[#2554e8]">
              <img src={article.cover} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs text-slate-500">
                  {article.category} · {article.readTime}
                </p>
                <h2 className="mt-2 text-lg font-bold leading-snug text-[#0f172a] transition-colors group-hover:text-[#2554e8]">
                  {article.title}
                </h2>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{article.summary}</p>
                <div className="mt-auto pt-4">
                  <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <span className="text-xs text-slate-500">Terinspirasi dari {article.figure.split(' (')[0]}</span>
                    <button
                      type="button"
                      onClick={() => setSelected(article)}
                      aria-label={`Baca artikel: ${article.title}`}
                      className="shrink-0 text-xs font-semibold text-[#2554e8] after:absolute after:inset-0 focus:outline-none"
                    >
                      Baca artikel →
                    </button>
                  </div>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>

      {selected && <ArticleDrawer article={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
