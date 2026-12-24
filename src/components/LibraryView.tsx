import React, { useCallback, useRef, useState } from 'react';
import { BookOpen, FileUp } from 'lucide-react';
import { BookReader, type ReaderBook } from '../reader/BookReader';

const BUILT_IN_BOOKS: ReaderBook[] = [
  {
    id: 'ozel-guvenlik-el-kitabi',
    title: 'Özel Güvenlik Görevlisi El Kitabı',
    source: '/books/ozel-guvenlik-el-kitabi.pdf',
  },
];

export function LibraryView() {
  const [openBook, setOpenBook] = useState<ReaderBook | null>(null);
  const [uploaded, setUploaded] = useState<ReaderBook[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const close = useCallback(() => setOpenBook(null), []);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Lütfen bir PDF dosyası seçin.');
      return;
    }
    setError(null);
    const data = await file.arrayBuffer();
    const book: ReaderBook = {
      id: `upload-${file.name}-${file.size}`,
      title: file.name.replace(/\.pdf$/i, ''),
      source: data,
    };
    setUploaded((list) => [book, ...list.filter((b) => b.id !== book.id)]);
    setOpenBook(book);
  };

  const books = [...uploaded, ...BUILT_IN_BOOKS];

  return (
    <section aria-labelledby="library-title" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="library-title" className="text-2xl font-bold tracking-tight">
            Kitaplık
          </h1>
          <p className="text-sm text-[#4F686B] mt-1">
            Eğitim kitaplarını gerçek bir kitap gibi, sayfayı parmağınızla çevirerek okuyun.
          </p>
        </div>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-[#149B9B] hover:bg-[#0F8282] text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          <FileUp className="w-4 h-4" aria-hidden="true" />
          PDF aç
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={onFile}
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-[#B4443A]">
          {error}
        </p>
      )}

      <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
        {books.map((book) => (
          <li key={book.id}>
            <button
              type="button"
              onClick={() => setOpenBook(book)}
              className="group w-full text-left cursor-pointer"
            >
              <div className="relative aspect-[148/210] rounded-r-lg rounded-l-sm bg-[#0B5E5E] shadow-[0_10px_24px_-10px_rgba(11,94,94,0.6)] overflow-hidden transition-transform group-hover:-translate-y-1">
                <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/30 to-transparent" />
                <div className="absolute inset-0 p-4 flex flex-col justify-end">
                  <BookOpen className="w-6 h-6 text-[#9FE0DC] mb-3" aria-hidden="true" />
                  <span className="text-white font-bold leading-snug line-clamp-4">
                    {book.title}
                  </span>
                </div>
              </div>
              <span className="block mt-2 text-xs font-semibold text-[#4F686B]">
                {typeof book.source === 'string' ? 'Örnek kitap' : 'Cihazınızdan'}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {openBook && <BookReader book={openBook} onClose={close} />}
    </section>
  );
}
