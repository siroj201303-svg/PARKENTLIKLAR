import React, {useState} from 'react';
import {CheckCircle2, Film, Plus, Search, Trash2, Upload, X} from 'lucide-react';
import type {
  BookItem,
  BotDatabase,
  FoodItem,
  MovieItem,
  ProductItem,
  TrackItem,
  WallpaperItem,
} from '../types';
import {formatSom} from '../utils/formatters';

type CatalogTab = 'movies' | 'wallpapers' | 'products' | 'foods' | 'tracks' | 'books';

interface CatalogManagerProps {
  db: BotDatabase;
  onRefresh: () => Promise<void>;
  externalAddOpen?: boolean;
  onCloseExternalAdd?: () => void;
}

const PAGE_SIZE = 25;

export const CatalogManager: React.FC<CatalogManagerProps> = ({
  db,
  onRefresh,
  externalAddOpen = false,
  onCloseExternalAdd,
}) => {
  const [tab, setTab] = useState<CatalogTab>('movies');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [localAddOpen, setLocalAddOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Movie form
  const [movieCode, setMovieCode] = useState('');
  const [movieTitle, setMovieTitle] = useState('');
  const [movieGenre, setMovieGenre] = useState('Jangari / Drama');
  const [movieYear, setMovieYear] = useState('2025');
  const [movieVideoUrl, setMovieVideoUrl] = useState('');
  const [movieDesc, setMovieDesc] = useState('');
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Wallpaper form
  const [wpTitle, setWpTitle] = useState('');
  const [wpCat, setWpCat] = useState<WallpaperItem['category']>('Minimalist');

  // Product form
  const [prodName, setProdName] = useState('');
  const [prodCat, setProdCat] = useState('Smartfonlar');
  const [prodPrice, setProdPrice] = useState('');
  const [prodSpecs, setProdSpecs] = useState('');

  // Food form
  const [foodName, setFoodName] = useState('');
  const [foodRest, setFoodRest] = useState('');
  const [foodPrice, setFoodPrice] = useState('');

  // Track form
  const [trackTitle, setTrackTitle] = useState('');
  const [trackArtist, setTrackArtist] = useState('');
  const [trackDuration, setTrackDuration] = useState('03:30');

  // Book form
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookGenre, setBookGenre] = useState('Badiiy adabiyot');
  const [bookFormat, setBookFormat] = useState<'PDF / EPUB' | 'Audiokitob'>('PDF / EPUB');
  const [bookPages, setBookPages] = useState('240');
  const [bookExcerpt, setBookExcerpt] = useState('');

  const modalOpen = externalAddOpen || localAddOpen;
  const activeFormTab: CatalogTab = externalAddOpen ? 'movies' : tab;

  const resetUploadState = () => {
    setUploadingVideo(false);
    setUploadProgress(0);
    setUploadedFileName(null);
    setUploadError(null);
  };

  const closeModal = () => {
    setLocalAddOpen(false);
    setErrorMsg(null);
    resetUploadState();
    onCloseExternalAdd?.();
  };

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 250 * 1024 * 1024) {
      setUploadError('Video fayl hajmi 250 MB dan oshmasligi kerak.');
      return;
    }
    setUploadError(null);
    setUploadingVideo(true);
    setUploadProgress(0);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload-video');
    xhr.setRequestHeader('X-Filename', encodeURIComponent(file.name));
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        setUploadProgress(Math.round((ev.loaded / ev.total) * 100));
      }
    };

    xhr.onload = () => {
      setUploadingVideo(false);
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText) as {videoUrl: string; filename?: string};
          setMovieVideoUrl(data.videoUrl);
          setUploadedFileName(data.filename || file.name);
          setUploadProgress(100);
          if (!movieTitle.trim()) {
            const cleanTitle = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
            if (cleanTitle) setMovieTitle(cleanTitle);
          }
        } catch {
          setUploadError('Server javobini o‘qishda xatolik.');
        }
      } else {
        setUploadError('Video faylni yuklab bo‘lmadi.');
      }
    };

    xhr.onerror = () => {
      setUploadingVideo(false);
      setUploadError('Video yuklashda tarmoq xatoligi yuz berdi.');
    };

    xhr.send(file);
  };

  const handleDelete = async (endpoint: string, id: string) => {
    await fetch(`/api/${endpoint}/${id}`, {method: 'DELETE'});
    await onRefresh();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      let url = '/api/movies';
      let payload: Record<string, unknown> = {};

      if (activeFormTab === 'movies') {
        url = '/api/movies';
        payload = {
          code: movieCode,
          title: movieTitle,
          genre: movieGenre,
          year: Number(movieYear) || 2025,
          videoUrl: movieVideoUrl,
          description: movieDesc,
        };
      } else if (activeFormTab === 'wallpapers') {
        url = '/api/wallpapers';
        payload = {
          title: wpTitle,
          category: wpCat,
        };
      } else if (activeFormTab === 'products') {
        url = '/api/products';
        payload = {
          name: prodName,
          category: prodCat,
          price: Number(prodPrice),
          specs: prodSpecs,
        };
      } else if (activeFormTab === 'foods') {
        url = '/api/foods';
        payload = {
          name: foodName,
          restaurant: foodRest,
          price: Number(foodPrice),
        };
      } else if (activeFormTab === 'tracks') {
        url = '/api/tracks';
        payload = {
          title: trackTitle,
          artist: trackArtist,
          duration: trackDuration,
        };
      } else {
        url = '/api/books';
        payload = {
          title: bookTitle,
          author: bookAuthor,
          genre: bookGenre,
          format: bookFormat,
          pages: Number(bookPages) || 240,
          excerpt: bookExcerpt,
        };
      }

      const res = await fetch(url, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = (await res.json()) as {error?: string};
        setErrorMsg(err.error || 'Saqlashda xatolik yuz berdi.');
        return;
      }

      setMovieCode('');
      setMovieTitle('');
      setMovieVideoUrl('');
      setMovieDesc('');
      resetUploadState();
      setWpTitle('');
      setProdName('');
      setProdPrice('');
      setProdSpecs('');
      setFoodName('');
      setFoodRest('');
      setFoodPrice('');
      setTrackTitle('');
      setTrackArtist('');
      setBookTitle('');
      setBookAuthor('');
      setBookExcerpt('');

      await onRefresh();
      closeModal();
    } finally {
      setSubmitting(false);
    }
  };

  const q = search.trim().toLowerCase();

  const filteredMovies = db.movies.filter(
    (m: MovieItem) =>
      m.code.toLowerCase().includes(q) ||
      m.title.toLowerCase().includes(q) ||
      m.genre.toLowerCase().includes(q)
  );
  const filteredWallpapers = db.wallpapers.filter(
    (w: WallpaperItem) =>
      w.code.toLowerCase().includes(q) ||
      w.title.toLowerCase().includes(q) ||
      w.category.toLowerCase().includes(q)
  );
  const filteredProducts = db.products.filter(
    (p: ProductItem) =>
      p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
  );
  const filteredFoods = db.foods.filter(
    (f: FoodItem) =>
      f.name.toLowerCase().includes(q) || f.restaurant.toLowerCase().includes(q)
  );
  const filteredTracks = db.tracks.filter(
    (t: TrackItem) =>
      t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q)
  );
  const filteredBooks = db.books.filter(
    (b: BookItem) =>
      b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
  );

  const tabs: Array<{id: CatalogTab; label: string; count: number}> = [
    {id: 'movies', label: 'Kinolar', count: db.movies.length},
    {id: 'wallpapers', label: 'Orqa Fonlar', count: db.wallpapers.length},
    {id: 'products', label: 'Texnika Do‘koni', count: db.products.length},
    {id: 'foods', label: 'Taomlar', count: db.foods.length},
    {id: 'tracks', label: 'Musiqa', count: db.tracks.length},
    {id: 'books', label: 'Kitoblar', count: db.books.length},
  ];

  const activeListLength =
    tab === 'movies'
      ? filteredMovies.length
      : tab === 'wallpapers'
      ? filteredWallpapers.length
      : tab === 'books'
      ? filteredBooks.length
      : 0;
  const totalPages = Math.max(1, Math.ceil(activeListLength / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-stone-900">
            Bot Kontent Bazasi
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            {db.movies.length} ta kino kodi, {db.wallpapers.length} ta orqa fon va do‘kon mahsulotlarini boshqaring.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setLocalAddOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-stone-900 hover:bg-stone-800 rounded-lg cursor-pointer self-start whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Yangi qo‘shish</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-stone-200/70 rounded-lg overflow-x-auto">
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  active
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {t.label} ({t.count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Kod yoki nom bilan qidirish..."
            className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          {tab === 'movies' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50/80 text-[11px] font-semibold text-stone-500">
                  <th className="py-3 px-4">Kino kodi</th>
                  <th className="py-3 px-4">Nomi</th>
                  <th className="py-3 px-4">Janr</th>
                  <th className="py-3 px-4 text-right">Yil</th>
                  <th className="py-3 px-4 text-right">Reyting</th>
                  <th className="py-3 px-4 text-right">Ko‘rishlar</th>
                  <th className="py-3 px-4 text-right">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {filteredMovies.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-stone-500">
                      {db.movies.length === 0
                        ? 'Hozircha kino qo‘shilmagan. «Yangi qo‘shish» tugmasi orqali kino joylang.'
                        : 'Qidiruv bo‘yicha kino topilmadi.'}
                    </td>
                  </tr>
                ) : (
                  filteredMovies.slice(startIdx, startIdx + PAGE_SIZE).map((m) => (
                    <tr key={m.id} className="hover:bg-stone-50/70">
                      <td className="py-3 px-4 font-mono font-semibold text-emerald-700 tabular-nums">
                        #{m.code}
                      </td>
                      <td className="py-3 px-4 font-medium text-stone-900">{m.title}</td>
                      <td className="py-3 px-4 text-stone-600">{m.genre}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-stone-600">
                        {m.year}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-stone-700">
                        ★ {m.rating.toFixed(1)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-stone-600">
                        {m.views.toLocaleString('uz-UZ')}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete('movies', m.id)}
                          className="p-1.5 text-stone-400 hover:text-red-600 rounded-md cursor-pointer"
                          aria-label="O'chirish"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {tab === 'wallpapers' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50/80 text-[11px] font-semibold text-stone-500">
                  <th className="py-3 px-4">Kod</th>
                  <th className="py-3 px-4">Rang</th>
                  <th className="py-3 px-4">Nomi</th>
                  <th className="py-3 px-4">Bo‘lim</th>
                  <th className="py-3 px-4">O‘lcham</th>
                  <th className="py-3 px-4 text-right">Yuklashlar</th>
                  <th className="py-3 px-4 text-right">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {filteredWallpapers.slice(startIdx, startIdx + PAGE_SIZE).map((w) => (
                  <tr key={w.id} className="hover:bg-stone-50/70">
                    <td className="py-3 px-4 font-mono font-semibold text-emerald-700 tabular-nums">
                      {w.code}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className="inline-block w-6 h-4 rounded border border-stone-200"
                        style={{
                          background: `linear-gradient(135deg, ${w.palette[0]}, ${w.palette[1]})`,
                        }}
                      />
                    </td>
                    <td className="py-3 px-4 font-medium text-stone-900">{w.title}</td>
                    <td className="py-3 px-4 text-stone-600">{w.category}</td>
                    <td className="py-3 px-4 font-mono text-stone-600">{w.resolution}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-stone-600">
                      {w.downloads.toLocaleString('uz-UZ')}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete('wallpapers', w.id)}
                        className="p-1.5 text-stone-400 hover:text-red-600 rounded-md cursor-pointer"
                        aria-label="O'chirish"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'products' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50/80 text-[11px] font-semibold text-stone-500">
                  <th className="py-3 px-4">Mahsulot</th>
                  <th className="py-3 px-4">Bo‘lim</th>
                  <th className="py-3 px-4">Xususiyatlar</th>
                  <th className="py-3 px-4 text-right">Zaxira</th>
                  <th className="py-3 px-4 text-right">Narxi</th>
                  <th className="py-3 px-4 text-right">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-stone-500">
                      {db.products.length === 0
                        ? 'Hozircha mahsulot qo‘shilmagan. «Yangi qo‘shish» tugmasidan foydalaning.'
                        : 'Qidiruv bo‘yicha mahsulot topilmadi.'}
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-stone-50/70">
                      <td className="py-3 px-4 font-medium text-stone-900">{p.name}</td>
                      <td className="py-3 px-4 text-stone-600">{p.category}</td>
                      <td className="py-3 px-4 text-stone-600">{p.specs}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-stone-600">
                        {p.stock} dona
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums text-stone-900">
                        {formatSom(p.price)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete('products', p.id)}
                          className="p-1.5 text-stone-400 hover:text-red-600 rounded-md cursor-pointer"
                          aria-label="O'chirish"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {tab === 'foods' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50/80 text-[11px] font-semibold text-stone-500">
                  <th className="py-3 px-4">Taom nomi</th>
                  <th className="py-3 px-4">Restoran</th>
                  <th className="py-3 px-4">Tayyorlanish vaqti</th>
                  <th className="py-3 px-4 text-right">Narxi</th>
                  <th className="py-3 px-4 text-right">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {filteredFoods.map((f) => (
                  <tr key={f.id} className="hover:bg-stone-50/70">
                    <td className="py-3 px-4 font-medium text-stone-900">{f.name}</td>
                    <td className="py-3 px-4 text-stone-600">{f.restaurant}</td>
                    <td className="py-3 px-4 text-stone-600">{f.prepTime}</td>
                    <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums text-stone-900">
                      {formatSom(f.price)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete('foods', f.id)}
                        className="p-1.5 text-stone-400 hover:text-red-600 rounded-md cursor-pointer"
                        aria-label="O'chirish"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'tracks' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50/80 text-[11px] font-semibold text-stone-500">
                  <th className="py-3 px-4">Qo‘shiq nomi</th>
                  <th className="py-3 px-4">Ijrochi</th>
                  <th className="py-3 px-4">Kategoriya</th>
                  <th className="py-3 px-4 text-right">Davomiyligi</th>
                  <th className="py-3 px-4 text-right">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {filteredTracks.map((t) => (
                  <tr key={t.id} className="hover:bg-stone-50/70">
                    <td className="py-3 px-4 font-medium text-stone-900">{t.title}</td>
                    <td className="py-3 px-4 text-stone-600">{t.artist}</td>
                    <td className="py-3 px-4 text-stone-600">{t.category}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-stone-600">
                      {t.duration}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete('tracks', t.id)}
                        className="p-1.5 text-stone-400 hover:text-red-600 rounded-md cursor-pointer"
                        aria-label="O'chirish"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'books' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50/80 text-[11px] font-semibold text-stone-500">
                  <th className="py-3 px-4">Kitob nomi</th>
                  <th className="py-3 px-4">Muallif</th>
                  <th className="py-3 px-4">Janr</th>
                  <th className="py-3 px-4">Format</th>
                  <th className="py-3 px-4 text-right">Sahifalar</th>
                  <th className="py-3 px-4 text-right">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {filteredBooks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-stone-500">
                      {db.books.length === 0
                        ? 'Hozircha kitob qo‘shilmagan. «Yangi qo‘shish» tugmasidan foydalaning.'
                        : 'Qidiruv bo‘yicha kitob topilmadi.'}
                    </td>
                  </tr>
                ) : (
                  filteredBooks.slice(startIdx, startIdx + PAGE_SIZE).map((b) => (
                    <tr key={b.id} className="hover:bg-stone-50/70">
                      <td className="py-3 px-4 font-medium text-stone-900">{b.title}</td>
                      <td className="py-3 px-4 text-stone-600">{b.author}</td>
                      <td className="py-3 px-4 text-stone-600">{b.genre}</td>
                      <td className="py-3 px-4 text-stone-600">{b.format}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-stone-600">
                        {b.pages}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete('books', b.id)}
                          className="p-1.5 text-stone-400 hover:text-red-600 rounded-md cursor-pointer"
                          aria-label="O'chirish"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Bar for 300+ item tabs */}
        {(tab === 'movies' || tab === 'wallpapers' || tab === 'books') && totalPages > 1 && (
          <div className="px-4 py-3 border-t border-stone-200 bg-stone-50/60 flex items-center justify-between text-xs text-stone-600 tabular-nums">
            <span>
              Sahifa {safePage} / {totalPages} · Jami {activeListLength} ta
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 bg-white border border-stone-200 rounded-lg disabled:opacity-50 cursor-pointer"
              >
                Oldingi
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 bg-white border border-stone-200 rounded-lg disabled:opacity-50 cursor-pointer"
              >
                Keyingi
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Item Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md bg-white rounded-2xl border border-stone-200 overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-stone-900">
                {activeFormTab === 'movies'
                  ? 'Yangi kino kodi qo‘shish'
                  : activeFormTab === 'wallpapers'
                  ? 'Yangi orqa fon qo‘shish'
                  : activeFormTab === 'products'
                  ? 'Yangi mahsulot qo‘shish'
                  : activeFormTab === 'foods'
                  ? 'Yangi taom qo‘shish'
                  : activeFormTab === 'tracks'
                  ? 'Yangi musiqa qo‘shish'
                  : 'Yangi kitob qo‘shish'}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="p-1 rounded-lg hover:bg-stone-100 text-stone-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3">
              {errorMsg && (
                <div className="p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
                  {errorMsg}
                </div>
              )}

              {activeFormTab === 'movies' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">
                        Kino kodi *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="777"
                        value={movieCode}
                        onChange={(e) => setMovieCode(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">
                        Yili
                      </label>
                      <input
                        type="number"
                        value={movieYear}
                        onChange={(e) => setMovieYear(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Kino nomi *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Masalan: Shaytanat"
                      value={movieTitle}
                      onChange={(e) => setMovieTitle(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Janr
                    </label>
                    <input
                      type="text"
                      value={movieGenre}
                      onChange={(e) => setMovieGenre(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Kinoni joylash (Video fayl yuklash · MP4 / WebM / MOV)
                    </label>
                    <label className="flex flex-col items-center justify-center gap-1.5 px-3 py-3 border border-dashed border-stone-300 hover:border-emerald-600 rounded-xl bg-stone-50/70 cursor-pointer transition-colors">
                      <input
                        type="file"
                        accept="video/*,.mp4,.webm,.mov,.mkv"
                        onChange={handleVideoFileChange}
                        className="sr-only"
                      />
                      {uploadingVideo ? (
                        <div className="w-full space-y-1.5 text-center">
                          <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-700">
                            <Film className="w-4 h-4 animate-pulse" />
                            <span>Yuklanmoqda... {uploadProgress}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-600 transition-all"
                              style={{width: `${uploadProgress}%`}}
                            />
                          </div>
                        </div>
                      ) : uploadedFileName || movieVideoUrl.startsWith('/uploads/') ? (
                        <div className="flex items-center gap-2 text-xs text-emerald-700 font-medium">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span className="truncate max-w-[260px]">
                            Joylandi: {uploadedFileName || movieVideoUrl}
                          </span>
                        </div>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 text-emerald-700" />
                          <span className="text-xs font-medium text-stone-700">
                            Qurilmadan kino faylini tanlang (250 MB gacha)
                          </span>
                        </>
                      )}
                    </label>
                    {uploadError && (
                      <p className="text-[11px] text-red-600 mt-1">{uploadError}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Yoki tayyor video havola (ixtiyoriy)
                    </label>
                    <input
                      type="text"
                      placeholder="https://.../movie.mp4 yoki /uploads/..."
                      value={movieVideoUrl}
                      onChange={(e) => {
                        setMovieVideoUrl(e.target.value);
                        if (!e.target.value.startsWith('/uploads/')) {
                          setUploadedFileName(null);
                        }
                      }}
                      className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Qisqa tavsif
                    </label>
                    <textarea
                      rows={2}
                      value={movieDesc}
                      onChange={(e) => setMovieDesc(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 resize-none"
                    />
                  </div>
                </>
              )}

              {activeFormTab === 'wallpapers' && (
                <>
                  <input
                    type="text"
                    required
                    placeholder="Orqa fon nomi *"
                    value={wpTitle}
                    onChange={(e) => setWpTitle(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg"
                  />
                  <select
                    value={wpCat}
                    onChange={(e) => setWpCat(e.target.value as WallpaperItem['category'])}
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg"
                  >
                    <option value="Minimalist">Minimalist</option>
                    <option value="Tabiat">Tabiat</option>
                    <option value="Kosmika">Kosmika</option>
                    <option value="Abstrakt">Abstrakt</option>
                    <option value="Shahar">Shahar</option>
                  </select>
                </>
              )}

              {activeFormTab === 'products' && (
                <>
                  <input
                    type="text"
                    required
                    placeholder="Mahsulot nomi *"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="Kategoriya"
                    value={prodCat}
                    onChange={(e) => setProdCat(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Narxi (so‘m) *"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="Qisqa texnik xususiyatlar"
                    value={prodSpecs}
                    onChange={(e) => setProdSpecs(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg"
                  />
                </>
              )}

              {activeFormTab === 'foods' && (
                <>
                  <input
                    type="text"
                    required
                    placeholder="Taom nomi *"
                    value={foodName}
                    onChange={(e) => setFoodName(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Restoran nomi *"
                    value={foodRest}
                    onChange={(e) => setFoodRest(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Narxi (so‘m) *"
                    value={foodPrice}
                    onChange={(e) => setFoodPrice(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg"
                  />
                </>
              )}

              {activeFormTab === 'tracks' && (
                <>
                  <input
                    type="text"
                    required
                    placeholder="Qo‘shiq nomi *"
                    value={trackTitle}
                    onChange={(e) => setTrackTitle(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Ijrochi *"
                    value={trackArtist}
                    onChange={(e) => setTrackArtist(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="Davomiyligi (03:30)"
                    value={trackDuration}
                    onChange={(e) => setTrackDuration(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg"
                  />
                </>
              )}

              {activeFormTab === 'books' && (
                <>
                  <input
                    type="text"
                    required
                    placeholder="Kitob nomi *"
                    value={bookTitle}
                    onChange={(e) => setBookTitle(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Muallif *"
                    value={bookAuthor}
                    onChange={(e) => setBookAuthor(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Janr"
                      value={bookGenre}
                      onChange={(e) => setBookGenre(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg"
                    />
                    <input
                      type="number"
                      placeholder="Sahifalar"
                      value={bookPages}
                      onChange={(e) => setBookPages(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg"
                    />
                  </div>
                  <select
                    value={bookFormat}
                    onChange={(e) =>
                      setBookFormat(e.target.value as 'PDF / EPUB' | 'Audiokitob')
                    }
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg"
                  >
                    <option value="PDF / EPUB">PDF / EPUB</option>
                    <option value="Audiokitob">Audiokitob</option>
                  </select>
                  <textarea
                    rows={3}
                    placeholder="Kitobdan parcha yoki matn (ixtiyoriy)"
                    value={bookExcerpt}
                    onChange={(e) => setBookExcerpt(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg resize-none"
                  />
                </>
              )}
            </div>

            <div className="px-5 py-3.5 bg-stone-50 border-t border-stone-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeModal}
                className="px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-200/60 rounded-lg cursor-pointer"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={submitting || uploadingVideo}
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer disabled:opacity-60"
              >
                {uploadingVideo ? 'Video yuklanmoqda...' : submitting ? 'Saqlanmoqda...' : 'Saqlash'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
