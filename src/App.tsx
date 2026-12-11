import {useCallback, useEffect, useState} from 'react';
import {Film, BookOpen, Play, X} from 'lucide-react';
import {BotCodeExport} from './components/BotCodeExport';
import {CatalogManager} from './components/CatalogManager';
import {OrdersConsole} from './components/OrdersConsole';
import {TelegramMiniApp} from './components/TelegramMiniApp';
import {TelegramSimulator} from './components/TelegramSimulator';
import {TopBar, type AppView} from './components/TopBar';
import type {
  BookItem,
  BotConfig,
  BotDatabase,
  BotStatusInfo,
  MovieItem,
  OrderItem,
} from './types';

function detectStandaloneMiniApp(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('miniapp') === '1') return true;
  const tg = (
    window as unknown as {
      Telegram?: {WebApp?: {initData?: string}};
    }
  ).Telegram?.WebApp;
  return Boolean(tg && tg.initData && tg.initData.length > 0);
}

export default function App() {
  const [isStandaloneMiniApp] = useState<boolean>(() => detectStandaloneMiniApp());
  const [activeView, setActiveView] = useState<AppView>('simulator');
  const [db, setDb] = useState<BotDatabase | null>(null);
  const [botStatus, setBotStatus] = useState<BotStatusInfo>({
    mode: 'simulator',
    connected: false,
    botUsername: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quickAddMovieOpen, setQuickAddMovieOpen] = useState(false);

  // Standalone MiniApp state
  const [miniAppSubscribed, setMiniAppSubscribed] = useState(false);
  const [watchingMovie, setWatchingMovie] = useState<MovieItem | null>(null);
  const [readingBook, setReadingBook] = useState<BookItem | null>(null);

  const fetchAll = useCallback(async () => {
    try {
      setError(null);
      const [stateRes, statusRes] = await Promise.all([
        fetch('/api/state'),
        fetch('/api/bot/status'),
      ]);
      if (!stateRes.ok) {
        throw new Error('Ma’lumotlarni yuklab bo‘lmadi');
      }
      const stateData = (await stateRes.json()) as BotDatabase;
      setDb(stateData);

      if (statusRes.ok) {
        const statusData = (await statusRes.json()) as BotStatusInfo;
        setBotStatus(statusData);
      }
    } catch {
      setError('Server bilan bog‘lanishda xatolik yuz berdi. Qayta urinib ko‘ring.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  const handleConfigSaved = (config: BotConfig) => {
    setDb((prev) => (prev ? {...prev, config} : prev));
  };

  const handleOrderCreated = (order: OrderItem) => {
    setDb((prev) => (prev ? {...prev, orders: [order, ...prev.orders]} : prev));
  };

  const handleQuickAddMovie = () => {
    setActiveView('catalog');
    setQuickAddMovieOpen(true);
  };

  // Full-screen Telegram Mini-App view when launched inside Telegram (?miniapp=1)
  if (isStandaloneMiniApp) {
    if (loading || !db) {
      return (
        <div className="h-screen w-full bg-stone-950 text-stone-200 flex items-center justify-center text-xs">
          {error ? error : 'Ilova yuklanmoqda...'}
        </div>
      );
    }
    return (
      <div className="h-screen w-full bg-stone-950 overflow-hidden">
        <TelegramMiniApp
          db={db}
          isSubscribed={miniAppSubscribed}
          onVerifiedSubscription={() => setMiniAppSubscribed(true)}
          onOrderCreated={handleOrderCreated}
          onWatchMovie={(m) => setWatchingMovie(m)}
          onReadBook={(b) => setReadingBook(b)}
        />

        {watchingMovie && (
          <div className="fixed inset-0 z-50 bg-stone-950/90 flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-stone-900 text-white rounded-2xl border border-stone-800 overflow-hidden">
              <div className="px-4 py-3 border-b border-stone-800 flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <Film className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="font-display text-sm font-bold truncate">
                    {watchingMovie.title} (#{watchingMovie.code})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setWatchingMovie(null)}
                  className="p-1 text-stone-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-emerald-700 flex items-center justify-center mx-auto">
                  <Play className="w-5 h-5 text-white ml-0.5" />
                </div>
                <p className="text-xs text-stone-300">
                  {watchingMovie.genre} · {watchingMovie.year} · ★ {watchingMovie.rating}
                </p>
                <p className="text-xs text-stone-400">{watchingMovie.description}</p>
              </div>
            </div>
          </div>
        )}

        {readingBook && (
          <div className="fixed inset-0 z-50 bg-stone-950/80 flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-white text-stone-900 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-emerald-700" />
                  <h3 className="font-display text-sm font-bold">{readingBook.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setReadingBook(null)}
                  className="p-1 text-stone-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm leading-relaxed text-stone-800">{readingBook.excerpt}</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
      <TopBar
        activeView={activeView}
        onNavigate={setActiveView}
        onQuickAddMovie={handleQuickAddMovie}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-6 sm:py-8">
        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-8 w-64 bg-stone-200 rounded-lg" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 h-[620px] bg-white border border-stone-200 rounded-2xl" />
              <div className="lg:col-span-5 h-[620px] bg-white border border-stone-200 rounded-2xl" />
            </div>
          </div>
        ) : error || !db ? (
          <div className="max-w-md mx-auto my-16 p-6 bg-white border border-stone-200 rounded-2xl text-center space-y-3">
            <p className="font-display text-base font-bold text-stone-900">
              Yuklashda xatolik
            </p>
            <p className="text-xs text-stone-600">
              {error || 'Bot bazasini yuklab bo‘lmadi.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                void fetchAll();
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
            >
              Qayta yuklash
            </button>
          </div>
        ) : (
          <>
            {activeView === 'simulator' && (
              <TelegramSimulator
                db={db}
                botStatus={botStatus}
                onConfigSaved={handleConfigSaved}
                onOrderCreated={handleOrderCreated}
              />
            )}

            {activeView === 'catalog' && (
              <CatalogManager
                db={db}
                onRefresh={fetchAll}
                externalAddOpen={quickAddMovieOpen}
                onCloseExternalAdd={() => setQuickAddMovieOpen(false)}
              />
            )}

            {activeView === 'orders' && (
              <OrdersConsole orders={db.orders} onRefresh={fetchAll} />
            )}

            {activeView === 'code' && (
              <BotCodeExport db={db} botStatus={botStatus} />
            )}
          </>
        )}
      </main>
    </div>
  );
}
