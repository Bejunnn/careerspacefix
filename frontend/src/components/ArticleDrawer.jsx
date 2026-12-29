import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { focusRing } from './ui';

/** Panel baca artikel dari sisi kanan. <dialog> menangani fokus dan tombol Escape. */
export default function ArticleDrawer({ article, onClose }) {
  const dialog = useRef(null);

  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
      node.close();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="article-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // Klik pada backdrop mengenai elemen dialog itu sendiri
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="fixed inset-y-0 left-auto right-0 z-50 m-0 h-dvh max-h-none w-full max-w-xl overflow-y-auto overscroll-contain bg-white p-0 shadow-2xl backdrop:bg-slate-900/40 backdrop:backdrop-blur-[2px]"
    >
      <article className="min-h-full px-5 pb-10 sm:px-8">
        <div className="sticky top-0 flex items-center justify-between gap-4 bg-white py-4">
          <p className="text-xs font-semibold text-[#2554e8]">{article.category}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup artikel"
            className={`rounded-lg p-2 text-slate-600 hover:bg-slate-100 ${focusRing}`}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <h2 id="article-title" className="text-2xl font-bold text-[#0f172a] sm:text-3xl">
          {article.title}
        </h2>
        <p className="mt-3 text-xs text-slate-500">
          Terinspirasi dari {article.figure} · {article.date} · {article.readTime}
        </p>
        <img src={article.cover} alt="" className="my-6 aspect-[16/10] w-full rounded-xl object-cover" />
        <div className="space-y-4 text-sm leading-relaxed text-slate-700 sm:text-base">
          {article.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <p className="mt-8 border-t border-slate-100 pt-4 text-xs text-slate-500">
          Ditulis oleh redaksi CareerSpace berdasarkan gagasan publik tokoh tersebut, bukan tulisan atau kutipan
          langsung darinya.
        </p>
      </article>
    </dialog>
  );
}
