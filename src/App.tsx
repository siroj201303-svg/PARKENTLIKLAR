import {useCallback, useEffect, useState} from 'react';
import {BookOpen, X} from 'lucide-react';
import {BotCodeExport} from './components/BotCodeExport';
import {CatalogManager} from './components/CatalogManager';
import {MoviePlayerModal} from './components/MoviePlayerModal';
import {NewYearScene} from './components/NewYearScene';
import {OrdersConsole} from './components/OrdersConsole';
import {SnowfallOverlay} from './components/SnowfallOverlay';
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
      <div className="h-screen w-full bg-stone-950 overflow-hidden relative">
        <SnowfallOverlay theme="dark" />
        <TelegramMiniApp
          db={db}
          isSubscribed={miniAppSubscribed}
          onVerifiedSubscription={() => setMiniAppSubscribed(true)}
          onOrderCreated={handleOrderCreated}
          onWatchMovie={(m) => setWatchingMovie(m)}
          onReadBook={(b) => setReadingBook(b)}
        />

        {watchingMovie && (
          <MoviePlayerModal movie={watchingMovie} onClose={() => setWatchingMovie(null)} />
        )}

        {readingBook && (
          <div className="fixed inset-0 z-50 bg-stone-950/80 flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-white text-stone-900 rounded-2xl p-5 space-y-3 max-h-[85vh] flex flex-col">
              <div className="flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <BookOpen className="w-4 h-4 text-emerald-700 shrink-0" />
                  <h3 className="font-display text-sm font-bold truncate">
                    {readingBook.title} — {readingBook.author}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setReadingBook(null)}
                  className="p-1 text-stone-500 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-stone-500 shrink-0">
                {readingBook.genre} · {readingBook.pages} bet · {readingBook.format}
              </p>
              <div className="overflow-y-auto bot-scroll pr-1">
                <p className="text-sm leading-relaxed text-stone-800 whitespace-pre-line">
                  {readingBook.excerpt}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900 relative">
      <SnowfallOverlay theme="mixed" />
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
      <footer className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 pb-6">
        <div className="rounded-2xl overflow-hidden border border-stone-200 bg-stone-950">
          <NewYearScene variant="compact" />
        </div>
      </footer>
    </div>
  );
}
