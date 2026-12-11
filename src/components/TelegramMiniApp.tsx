import React, {useEffect, useMemo, useState} from 'react';
import {
  ArrowLeft,
  BookOpen,
  Car,
  CheckCircle2,
  ChevronRight,
  Download,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Layers,
  Link2,
  Music,
  Pause,
  Play,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Utensils,
  Volume2,
  VolumeX,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import type {
  BookItem,
  BotDatabase,
  BotModuleKey,
  FoodItem,
  MediaInspectResult,
  MovieItem,
  OrderItem,
  ProductItem,
  TrackItem,
  WallpaperItem,
} from '../types';
import {audioPlayer} from '../utils/audioPlayer';
import {formatSom} from '../utils/formatters';
import {getTelegramUser} from '../utils/telegramAuth';
import {downloadWallpaperPng} from '../utils/wallpaperCanvas';
import {MediaPoster} from './MediaPoster';
import {NewYearScene} from './NewYearScene';
import {RoadSignSvg} from './RoadSignSvg';
import {WallpaperPreview} from './WallpaperPreview';

interface TelegramMiniAppProps {
  db: BotDatabase;
  isSubscribed: boolean;
  onVerifiedSubscription: () => void;
  onOrderCreated: (order: OrderItem) => void;
  onWatchMovie: (movie: MovieItem) => void;
  onReadBook: (book: BookItem) => void;
}

type MiniSection = 'home' | 'media_hub' | 'taom_taksi_hub' | BotModuleKey;
type UiStyleMode = 'kreativ' | 'oddiy';

const TARIFFS = [
  {id: 'ekonom', name: 'Ekonom', desc: 'Cobalt / Spark · 4 daqiqada', multiplier: 1},
  {id: 'komfort', name: 'Komfort', desc: 'Malibu / Tracker · Konditsioner', multiplier: 1.4},
  {id: 'biznes', name: 'Biznes', desc: 'BYD Han / Kia K5 · Premium', multiplier: 2.1},
];

const WALLPAPER_CATS: Array<'Barchasi' | WallpaperItem['category']> = [
  'Barchasi',
  'Minimalist',
  'Tabiat',
  'Kosmika',
  'Abstrakt',
  'Shahar',
];

export const TelegramMiniApp: React.FC<TelegramMiniAppProps> = ({
  db,
  isSubscribed,
  onVerifiedSubscription,
  onOrderCreated,
  onWatchMovie,
  onReadBook,
}) => {
  const tgUser = useMemo(() => getTelegramUser(), []);
  const [section, setSection] = useState<MiniSection>('home');
  const [styleMode, setStyleMode] = useState<UiStyleMode>('kreativ');
  const [bgMusicActive, setBgMusicActive] = useState(db.config.bgMusicEnabled);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Group subscription gate state
  const [checkingSub, setCheckingSub] = useState(false);
  const [subError, setSubError] = useState<string | null>(null);

  // Movies explorer
  const [movieQuery, setMovieQuery] = useState('');
  const [movieGenreFilter, setMovieGenreFilter] = useState('Barchasi');
  const [moviesLimit, setMoviesLimit] = useState(24);

  // Wallpapers explorer
  const [wpQuery, setWpQuery] = useState('');
  const [wpCategory, setWpCategory] = useState<'Barchasi' | WallpaperItem['category']>('Barchasi');
  const [wpLimit, setWpLimit] = useState(24);
  const [previewWallpaper, setPreviewWallpaper] = useState<WallpaperItem | null>(null);

  // Books explorer
  const [bookQuery, setBookQuery] = useState('');
  const [bookGenreFilter, setBookGenreFilter] = useState('Barchasi');
  const [booksLimit, setBooksLimit] = useState(24);

  // Music
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);

  // Media downloader
  const [mediaUrl, setMediaUrl] = useState('https://www.instagram.com/reel/C9xUzDemo/');
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaResult, setMediaResult] = useState<MediaInspectResult | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [downloadedFormat, setDownloadedFormat] = useState<string | null>(null);

  // Order checkout
  const [checkoutItem, setCheckoutItem] = useState<{
    type: 'taom' | 'taksi' | 'dokon';
    title: string;
    price: number;
  } | null>(null);
  const [customerName, setCustomerName] = useState(tgUser.firstName);
  const [phone, setPhone] = useState('+998 ');
  const [address, setAddress] = useState('');
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [orderNotice, setOrderNotice] = useState<string | null>(null);

  // Taxi
  const [taxiFrom, setTaxiFrom] = useState('Parkent markazi');
  const [taxiTo, setTaxiTo] = useState('Toshkent, Buyuk Ipak Yo‘li');
  const [taxiTariff, setTaxiTariff] = useState(TARIFFS[1]);

  // Prava quiz
  const [pravaIdx, setPravaIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [pravaScore, setPravaScore] = useState(0);
  const [pravaDone, setPravaDone] = useState(false);

  const isKreativ = styleMode === 'kreativ';
  const mustJoin = db.config.requireSubscription && !isSubscribed;

  // Keep soft background music synced with user toggle & unmount cleanup
  useEffect(() => {
    setBgMusicActive(db.config.bgMusicEnabled);
  }, [db.config.bgMusicEnabled]);

  useEffect(() => {
    if (bgMusicActive && hasInteracted && !playingTrackId) {
      audioPlayer.startBgMusic();
    } else {
      audioPlayer.stopBgMusic();
    }
  }, [bgMusicActive, hasInteracted, playingTrackId]);

  useEffect(() => {
    return () => {
      audioPlayer.stopBgMusic();
      audioPlayer.stop();
    };
  }, []);

  // Automatically let already-subscribed Telegram group members straight into the app
  useEffect(() => {
    if (!db.config.requireSubscription || isSubscribed || !tgUser.id || tgUser.id === 77001122) {
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch('/api/bot/check-subscription', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({telegramUserId: tgUser.id, autoCheck: true}),
        });
        if (!res.ok) return;
        const data = (await res.json()) as {subscribed: boolean};
        if (!cancelled && data.subscribed) {
          onVerifiedSubscription();
        }
      } catch {
        // Ignore network errors during background auto-check
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [db.config.requireSubscription, isSubscribed, onVerifiedSubscription, tgUser.id]);

  const handleFirstInteraction = () => {
    if (!hasInteracted) {
      setHasInteracted(true);
    }
  };

  const toggleBgMusic = () => {
    setHasInteracted(true);
    if (bgMusicActive) {
      audioPlayer.stopBgMusic();
      setBgMusicActive(false);
    } else {
      audioPlayer.stop();
      setPlayingTrackId(null);
      setBgMusicActive(true);
      audioPlayer.startBgMusic();
    }
  };

  const toggleTrack = (track: TrackItem) => {
    setHasInteracted(true);
    audioPlayer.stopBgMusic();
    if (playingTrackId === track.id) {
      audioPlayer.stop();
      setPlayingTrackId(null);
      return;
    }
    setPlayingTrackId(track.id);
    audioPlayer.play(track.id, track.notes, track.bpm, () => {
      setPlayingTrackId(null);
    });
  };

  const handleVerifyMembership = async () => {
    setHasInteracted(true);
    setSubError(null);
    setCheckingSub(true);
    try {
      const res = await fetch('/api/bot/check-subscription', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({telegramUserId: tgUser.id, autoCheck: false}),
      });
      const data = (await res.json()) as {subscribed: boolean};
      if (data.subscribed) {
        onVerifiedSubscription();
      } else {
        setSubError(`Siz hali ${db.config.channelUsername} guruhiga qo‘shilmagansiz.`);
      }
    } catch {
      onVerifiedSubscription();
    } finally {
      setCheckingSub(false);
    }
  };

  const inspectMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    setMediaError(null);
    setDownloadedFormat(null);
    setMediaLoading(true);
    try {
      const res = await fetch('/api/media/inspect', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({url: mediaUrl}),
      });
      const data = (await res.json()) as MediaInspectResult & {error?: string};
      if (!res.ok) {
        setMediaError(data.error || 'Havolani tekshirib bo‘lmadi.');
        setMediaResult(null);
      } else {
        setMediaResult(data);
      }
    } catch {
      setMediaError('Server bilan aloqa uzildi.');
    } finally {
      setMediaLoading(false);
    }
  };

  const submitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutItem) return;
    setOrderSubmitting(true);
    setOrderNotice(null);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          type: checkoutItem.type,
          title: checkoutItem.title,
          customerName: customerName.trim() || tgUser.firstName,
          phone: phone.trim(),
          address: address.trim(),
          totalPrice: checkoutItem.price,
        }),
      });
      if (res.ok) {
        const created = (await res.json()) as OrderItem;
        onOrderCreated(created);
        setCheckoutItem(null);
        setAddress('');
        setOrderNotice(`Buyurtma #${created.id} qabul qilindi!`);
      }
    } finally {
      setOrderSubmitting(false);
    }
  };

  const filteredMovies = useMemo(() => {
    const q = movieQuery.trim().toLowerCase();
    return db.movies.filter((m) => {
      const matchesGenre =
        movieGenreFilter === 'Barchasi' ||
        m.genre.toLowerCase().includes(movieGenreFilter.toLowerCase());
      if (!matchesGenre) return false;
      if (!q) return true;
      return (
        m.code.toLowerCase().includes(q) ||
        m.title.toLowerCase().includes(q) ||
        m.genre.toLowerCase().includes(q)
      );
    });
  }, [db.movies, movieQuery, movieGenreFilter]);

  const filteredWallpapers = useMemo(() => {
    const q = wpQuery.trim().toLowerCase();
    return db.wallpapers.filter((w) => {
      const matchesCat = wpCategory === 'Barchasi' || w.category === wpCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        w.code.toLowerCase().includes(q) ||
        w.title.toLowerCase().includes(q) ||
        w.category.toLowerCase().includes(q)
      );
    });
  }, [db.wallpapers, wpQuery, wpCategory]);

  const filteredBooks = useMemo(() => {
    const q = bookQuery.trim().toLowerCase();
    return db.books.filter((b) => {
      const matchesGenre =
        bookGenreFilter === 'Barchasi' ||
        b.genre.toLowerCase().includes(bookGenreFilter.toLowerCase());
      if (!matchesGenre) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.genre.toLowerCase().includes(q)
      );
    });
  }, [db.books, bookQuery, bookGenreFilter]);

  const allMediaSubItems: Array<{
    key: BotModuleKey;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{className?: string}>;
  }> = [
    {key: 'kino', title: 'Kino va Seriallar', subtitle: `${db.movies.length} ta film · Tomosha qilish`, icon: Film},
    {key: 'orqaFon', title: 'Orqa Fon', subtitle: `${db.wallpapers.length} ta 4K HD fon`, icon: ImageIcon},
    {key: 'musiqa', title: 'Musiqa', subtitle: `${db.tracks.length} ta top trek`, icon: Music},
    {key: 'media', title: 'Media Yuklovchi', subtitle: 'Instagram / TikTok / YouTube', icon: Download},
    {key: 'kitoblar', title: 'Kitoblar', subtitle: `${db.books.length} ta elektron kitob`, icon: BookOpen},
    {key: 'prava', title: 'Prava Testlari', subtitle: `${db.pravaQuestions.length} ta YHQ savol`, icon: ShieldCheck},
  ];
  const mediaSubItems = allMediaSubItems.filter(
    (item) => db.config.enabledModules[item.key]
  );

  const estimatedTaxiPrice = Math.round(55000 * taxiTariff.multiplier);
  const currentQuestion = db.pravaQuestions[pravaIdx];

  const handlePravaSelect = (optIdx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    if (optIdx === currentQuestion.correctIndex) {
      setPravaScore((s) => s + 1);
    }
  };

  const nextPravaQuestion = () => {
    if (pravaIdx + 1 >= db.pravaQuestions.length) {
      setPravaDone(true);
    } else {
      setPravaIdx((i) => i + 1);
      setSelectedOpt(null);
    }
  };

  const resetPrava = () => {
    setPravaIdx(0);
    setSelectedOpt(null);
    setPravaScore(0);
    setPravaDone(false);
  };

  const sectionTitleMap: Record<MiniSection, string> = {
    home: db.config.botName,
    media_hub: 'Media Markazi',
    taom_taksi_hub: 'Taom va Taksi',
    kino: `Kinolar (${db.movies.length})`,
    orqaFon: `Orqa Fonlar (${db.wallpapers.length})`,
    musiqa: 'Musiqa',
    media: 'Media Yuklovchi',
    kitoblar: 'Kitoblar',
    dokon: 'Store · Texnika',
    taom: 'Taom Yetkazish',
    taksi: 'Taksi Chaqirish',
    prava: 'Prava Testlari',
  };

  const goBack = () => {
    setCheckoutItem(null);
    setOrderNotice(null);
    if (
      section === 'kino' ||
      section === 'orqaFon' ||
      section === 'musiqa' ||
      section === 'media' ||
      section === 'kitoblar' ||
      section === 'prava'
    ) {
      setSection('media_hub');
    } else if (section === 'taom' || section === 'taksi') {
      setSection('taom_taksi_hub');
    } else {
      setSection('home');
    }
  };

  const surfaceShell = isKreativ
    ? 'bg-stone-950 text-stone-100'
    : 'bg-stone-50 text-stone-900';

  const cardSurface = isKreativ
    ? 'bg-stone-900/90 border-stone-800 text-stone-100 hover:border-emerald-500/70'
    : 'bg-white border-stone-200 text-stone-900 hover:border-emerald-700';

  const mutedText = isKreativ ? 'text-stone-400' : 'text-stone-500';

  return (
    <div
      onClick={handleFirstInteraction}
      onPointerDown={handleFirstInteraction}
      className={`relative flex flex-col h-full transition-colors ${surfaceShell}`}
    >
      {isKreativ && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top_right,_rgba(16,185,129,0.20),_transparent_65%)]"
        />
      )}

      {/* Mini App Header */}
      <div
        className={`relative z-10 px-4 py-3 border-b flex items-center justify-between gap-3 shrink-0 ${
          isKreativ
            ? 'bg-stone-950/85 border-stone-800 backdrop-blur-md'
            : 'bg-white border-stone-200'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {section !== 'home' && !mustJoin && (
            <button
              type="button"
              onClick={goBack}
              className={`p-1.5 -ml-1.5 rounded-lg cursor-pointer ${
                isKreativ ? 'hover:bg-stone-800 text-stone-200' : 'hover:bg-stone-100 text-stone-700'
              }`}
              aria-label="Orqaga"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <span className="font-display text-sm font-bold truncate">
            {mustJoin ? db.config.botName : sectionTitleMap[section]}
          </span>
        </div>

        {/* Soft Background Music & Kreativ / Oddiy Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleBgMusic}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-medium cursor-pointer transition-colors ${
              bgMusicActive
                ? isKreativ
                  ? 'border-emerald-600/70 bg-emerald-950/70 text-emerald-300'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-800'
                : isKreativ
                ? 'border-stone-800 bg-stone-900 text-stone-400'
                : 'border-stone-200 bg-stone-50 text-stone-500'
            }`}
            aria-label="Orqa fon musiqasi"
          >
            {bgMusicActive ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span>{bgMusicActive ? 'Fon: Yangi Yil' : 'Fon: Jim'}</span>
          </button>

          <button
            type="button"
            onClick={() => setStyleMode(isKreativ ? 'oddiy' : 'kreativ')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-lg border cursor-pointer transition-colors ${
              isKreativ
                ? 'border-emerald-700/60 bg-emerald-950/60 text-emerald-300'
                : 'border-stone-200 bg-stone-100 text-stone-700'
            }`}
          >
            {isKreativ ? <Sparkles className="w-3 h-3" /> : <Zap className="w-3 h-3" />}
            <span>{isKreativ ? 'Kreativ' : 'Oddiy'}</span>
          </button>
        </div>
      </div>

      {/* Mandatory Group Subscription Gate (https://t.me/Parkentl1klar) */}
      {mustJoin ? (
        <div className="relative z-10 flex-1 flex items-center justify-center p-5 overflow-y-auto">
          <div
            className={`w-full max-w-sm rounded-2xl border overflow-hidden ${
              isKreativ ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200'
            }`}
          >
            <NewYearScene variant="compact" />
            <div className="p-5 space-y-4">
              <div>
                <p className="text-[11px] font-mono text-emerald-500">
                  Telegram akkaunt: {tgUser.firstName}
                </p>
                <h3 className="font-display text-lg font-bold mt-1">
                  Avval guruhga qo‘shiling
                </h3>
                <p className={`text-xs mt-1.5 leading-relaxed ${mutedText}`}>
                  Bot xizmatlaridan foydalanish uchun Google akkaunt talab qilinmaydi — faqat rasmiy Telegram guruhimizga a’zo bo‘lish kifoya.
                </p>
              </div>

              {subError && (
                <div className="p-2.5 text-xs text-amber-200 bg-amber-950/70 border border-amber-700/60 rounded-lg">
                  {subError}
                </div>
              )}

              <div className="space-y-2">
                <a
                  href={db.config.channelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    setSubError(null);
                    const tgWebApp = (
                      window as unknown as {
                        Telegram?: {WebApp?: {openTelegramLink?: (url: string) => void}};
                      }
                    ).Telegram?.WebApp;
                    if (tgWebApp?.openTelegramLink) {
                      e.preventDefault();
                      tgWebApp.openTelegramLink(db.config.channelUrl);
                    }
                  }}
                  className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-xl flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Guruhga qo‘shilish ({db.config.channelUsername})</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  disabled={checkingSub}
                  onClick={handleVerifyMembership}
                  className={`w-full py-2.5 px-4 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                    isKreativ
                      ? 'border-stone-700 bg-stone-950 hover:bg-stone-800 text-stone-100'
                      : 'border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-900'
                  }`}
                >
                  {checkingSub ? 'Tekshirilmoqda...' : 'A’zo bo‘ldim, kirish'}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Scrollable Mini App Viewport */
        <div className="relative z-10 flex-1 overflow-y-auto bot-scroll p-4 space-y-4">
          {orderNotice && (
            <div className="p-3 rounded-xl bg-emerald-950/90 border border-emerald-700 flex items-center justify-between gap-2 text-xs text-emerald-100">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="font-medium">{orderNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setOrderNotice(null)}
                className="text-emerald-300 underline cursor-pointer"
              >
                Yopish
              </button>
            </div>
          )}

          {checkoutItem && (
            <form
              onSubmit={submitOrder}
              className={`p-4 border rounded-xl space-y-3 ${
                isKreativ ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display text-sm font-semibold">Buyurtmani tasdiqlash</h4>
                <button
                  type="button"
                  onClick={() => setCheckoutItem(null)}
                  className={`text-xs underline cursor-pointer ${mutedText}`}
                >
                  Bekor qilish
                </button>
              </div>
              <div className={`text-xs ${mutedText}`}>
                {checkoutItem.title} ·{' '}
                <span className="font-mono font-semibold text-emerald-500 tabular-nums">
                  {formatSom(checkoutItem.price)}
                </span>
              </div>
              <input
                type="text"
                placeholder="Ismingiz"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className={`w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
                  isKreativ
                    ? 'bg-stone-950 border-stone-800 text-stone-100'
                    : 'bg-white border-stone-200 text-stone-900'
                }`}
              />
              <input
                type="tel"
                required
                placeholder="Telefon (+998 90 123 45 67)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
                  isKreativ
                    ? 'bg-stone-950 border-stone-800 text-stone-100'
                    : 'bg-white border-stone-200 text-stone-900'
                }`}
              />
              <input
                type="text"
                required
                placeholder="Yetkazish manzili"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={`w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
                  isKreativ
                    ? 'bg-stone-950 border-stone-800 text-stone-100'
                    : 'bg-white border-stone-200 text-stone-900'
                }`}
              />
              <button
                type="submit"
                disabled={orderSubmitting}
                className="w-full py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                {orderSubmitting ? 'Yuborilmoqda...' : 'Buyurtma berish'}
              </button>
            </form>
          )}

          {/* HOME HUB */}
          {section === 'home' && (
            <div className="space-y-3.5">
              <div
                className={`rounded-2xl border overflow-hidden ${
                  isKreativ
                    ? 'bg-gradient-to-br from-emerald-950/90 via-stone-900 to-stone-950 border-emerald-800/50'
                    : 'bg-white border-stone-200'
                }`}
              >
                <NewYearScene variant="hero" />
                <div className="p-4 pt-3.5">
                  <p
                    className={`text-[11px] font-medium ${
                      isKreativ ? 'text-emerald-400' : 'text-emerald-700'
                    }`}
                  >
                    Yangi Yil muborak · {tgUser.username || tgUser.firstName}
                  </p>
                  <h3 className="font-display text-xl font-bold tracking-tight mt-0.5">
                    Salom, {tgUser.firstName}!
                  </h3>
                  <p className={`text-xs mt-1 leading-relaxed ${mutedText}`}>
                    {db.movies.length} ta kino kodi · {db.wallpapers.length} ta HD orqa fon · Musiqa, do‘kon va yetkazish xizmatlari.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSection('media_hub')}
                className={`w-full p-4 rounded-2xl border flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${cardSurface}`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                      isKreativ ? 'bg-emerald-900/60 text-emerald-300' : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    <Layers className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-base font-bold">Media</p>
                    <p className={`text-xs mt-0.5 truncate ${mutedText}`}>
                      {db.movies.length} kino · {db.wallpapers.length} orqa fon · Musiqa · Kitoblar
                    </p>
                  </div>
                </div>
                <ChevronRight className={`w-5 h-5 shrink-0 ${mutedText}`} />
              </button>

              {db.config.enabledModules.dokon && (
                <button
                  type="button"
                  onClick={() => setSection('dokon')}
                  className={`w-full p-4 rounded-2xl border flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${cardSurface}`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        isKreativ ? 'bg-amber-900/40 text-amber-300' : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-base font-bold">Store</p>
                      <p className={`text-xs mt-0.5 truncate ${mutedText}`}>
                        Smartfonlar, noutbuklar va aksessuarlar ({db.products.length} ta)
                      </p>
                    </div>
                  </div>
                  <ChevronRight className={`w-5 h-5 shrink-0 ${mutedText}`} />
                </button>
              )}

              {(db.config.enabledModules.taom || db.config.enabledModules.taksi) && (
                <button
                  type="button"
                  onClick={() => setSection('taom_taksi_hub')}
                  className={`w-full p-4 rounded-2xl border flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${cardSurface}`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        isKreativ ? 'bg-teal-900/50 text-teal-300' : 'bg-teal-50 text-teal-700'
                      }`}
                    >
                      <Utensils className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-base font-bold">Taom va Taksi</p>
                      <p className={`text-xs mt-0.5 truncate ${mutedText}`}>
                        Restoranlardan yetkazib berish va tezkor taksi
                      </p>
                    </div>
                  </div>
                  <ChevronRight className={`w-5 h-5 shrink-0 ${mutedText}`} />
                </button>
              )}

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setSection('kino')}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${cardSurface}`}
                >
                  <p className="font-mono text-lg font-bold text-emerald-500 tabular-nums">
                    {db.movies.length}
                  </p>
                  <p className="font-display text-xs font-semibold mt-0.5">Kino kodlari</p>
                </button>
                <button
                  type="button"
                  onClick={() => setSection('kitoblar')}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${cardSurface}`}
                >
                  <p className="font-mono text-lg font-bold text-emerald-500 tabular-nums">
                    {db.books.length}
                  </p>
                  <p className="font-display text-xs font-semibold mt-0.5">Kitoblar</p>
                </button>
              </div>
            </div>
          )}

          {/* MEDIA HUB */}
          {section === 'media_hub' && (
            <div className="grid grid-cols-2 gap-2.5">
              {mediaSubItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setSection(item.key)}
                    className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${cardSurface}`}
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${
                        isKreativ ? 'bg-stone-800 text-emerald-400' : 'bg-stone-100 text-emerald-700'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <p className="font-display text-xs font-bold truncate">{item.title}</p>
                    <p className={`text-[11px] mt-0.5 truncate ${mutedText}`}>{item.subtitle}</p>
                  </button>
                );
              })}
            </div>
          )}

          {/* TAOM & TAKSI HUB */}
          {section === 'taom_taksi_hub' && (
            <div className="space-y-2.5">
              {db.config.enabledModules.taom && (
                <button
                  type="button"
                  onClick={() => setSection('taom')}
                  className={`w-full p-4 rounded-xl border flex items-center justify-between text-left cursor-pointer ${cardSurface}`}
                >
                  <div className="flex items-center gap-3">
                    <Utensils className="w-5 h-5 text-emerald-500" />
                    <div>
                      <p className="font-display text-sm font-bold">Taom Yetkazish</p>
                      <p className={`text-xs ${mutedText}`}>Osh, somsa, shashlik — 25 daqiqada</p>
                    </div>
                  </div>
                  <ChevronRight className={`w-4 h-4 ${mutedText}`} />
                </button>
              )}
              {db.config.enabledModules.taksi && (
                <button
                  type="button"
                  onClick={() => setSection('taksi')}
                  className={`w-full p-4 rounded-xl border flex items-center justify-between text-left cursor-pointer ${cardSurface}`}
                >
                  <div className="flex items-center gap-3">
                    <Car className="w-5 h-5 text-emerald-500" />
                    <div>
                      <p className="font-display text-sm font-bold">Taksi Chaqirish</p>
                      <p className={`text-xs ${mutedText}`}>Ekonom, Komfort va Biznes tariflar</p>
                    </div>
                  </div>
                  <ChevronRight className={`w-4 h-4 ${mutedText}`} />
                </button>
              )}
            </div>
          )}

          {/* 325+ MOVIES EXPLORER */}
          {section === 'kino' && (
            <div className="space-y-3">
              <input
                type="text"
                value={movieQuery}
                onChange={(e) => {
                  setMovieQuery(e.target.value);
                  setMoviesLimit(24);
                }}
                placeholder="Kino kodi yoki nomini yozing..."
                className={`w-full px-3.5 py-2.5 text-xs border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
                  isKreativ
                    ? 'bg-stone-900 border-stone-800 text-stone-100 placeholder:text-stone-500'
                    : 'bg-white border-stone-200 text-stone-900'
                }`}
              />

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {['Barchasi', 'Jangari', 'Fantastika', 'Drama', 'Komediya', 'Tarixiy'].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setMovieGenreFilter(g);
                      setMoviesLimit(24);
                    }}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                      movieGenreFilter === g
                        ? 'bg-emerald-700 text-white'
                        : isKreativ
                        ? 'bg-stone-900 text-stone-400 hover:text-stone-200'
                        : 'bg-stone-200/70 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>

              <p className={`text-[11px] tabular-nums ${mutedText}`}>
                Topildi: {filteredMovies.length} ta film
              </p>

              {filteredMovies.length === 0 ? (
                <div className={`p-6 text-center border rounded-xl text-xs ${cardSurface}`}>
                  {db.movies.length === 0
                    ? 'Hozircha kinolar qo‘shilmagan. Boshqaruv panelidagi «Katalog» bo‘limidan kino joylang.'
                    : 'Bu kod yoki nom bo‘yicha film topilmadi.'}
                </div>
              ) : (
                <>
                  <div className="space-y-2.5">
                    {filteredMovies.slice(0, moviesLimit).map((movie) => (
                      <div
                        key={movie.id}
                        className={`flex gap-3 p-3 border rounded-xl ${cardSurface}`}
                      >
                        <MediaPoster
                          src={movie.posterUrl}
                          alt={movie.title}
                          fallbackTitle={movie.title}
                          fallbackSubtitle={`#${movie.code}`}
                          className="w-16 h-24 rounded-lg shrink-0"
                        />
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <p className="text-[11px] font-mono text-emerald-500 font-medium tabular-nums">
                              Kod: {movie.code} · ★ {movie.rating.toFixed(1)}
                            </p>
                            <h4 className="font-display text-sm font-bold truncate mt-0.5">
                              {movie.title}
                            </h4>
                            <p className={`text-[11px] mt-0.5 truncate ${mutedText}`}>
                              {movie.genre} · {movie.year} · {movie.duration}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onWatchMovie(movie)}
                            className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-lg cursor-pointer self-start"
                          >
                            <Play className="w-3 h-3" />
                            <span>Tomosha qilish</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  {filteredMovies.length > moviesLimit && (
                    <button
                      type="button"
                      onClick={() => setMoviesLimit((n) => n + 24)}
                      className={`w-full py-2.5 text-xs font-semibold rounded-xl border cursor-pointer ${cardSurface}`}
                    >
                      Yana ko‘rsatish ({filteredMovies.length - moviesLimit} ta qoldi)
                    </button>
                  )}
                </>
              )}
            </div>
          )}

          {/* SINGLE / FEATURED WALLPAPER VIEW */}
          {section === 'orqaFon' && (
            <div className="space-y-3">
              {db.wallpapers.length <= 1 ? (
                db.wallpapers[0] ? (
                  <div className={`p-4 border rounded-2xl space-y-3 ${cardSurface}`}>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-[11px] text-emerald-500 font-semibold">
                          {db.wallpapers[0].code} · {db.wallpapers[0].category}
                        </p>
                        <h4 className="font-display text-base font-bold mt-0.5">
                          {db.wallpapers[0].title}
                        </h4>
                      </div>
                      <span className={`font-mono text-[11px] ${mutedText}`}>
                        {db.wallpapers[0].resolution}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewWallpaper(db.wallpapers[0])}
                      className="w-full max-w-[240px] mx-auto block aspect-[9/16] rounded-2xl overflow-hidden border border-stone-800/50 cursor-pointer"
                    >
                      <WallpaperPreview wallpaper={db.wallpapers[0]} />
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadWallpaperPng(db.wallpapers[0])}
                      className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>4K PNG Yuklab olish</span>
                    </button>
                  </div>
                ) : null
              ) : (
                <>
                  <input
                    type="text"
                    value={wpQuery}
                    onChange={(e) => {
                      setWpQuery(e.target.value);
                      setWpLimit(24);
                    }}
                    placeholder="Kod (F-101) yoki orqa fon nomini qidiring..."
                    className={`w-full px-3.5 py-2.5 text-xs border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
                      isKreativ
                        ? 'bg-stone-900 border-stone-800 text-stone-100 placeholder:text-stone-500'
                        : 'bg-white border-stone-200 text-stone-900'
                    }`}
                  />

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {WALLPAPER_CATS.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setWpCategory(cat);
                          setWpLimit(24);
                        }}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                          wpCategory === cat
                            ? 'bg-emerald-700 text-white'
                            : isKreativ
                            ? 'bg-stone-900 text-stone-400 hover:text-stone-200'
                            : 'bg-stone-200/70 text-stone-700 hover:bg-stone-200'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <p className={`text-[11px] tabular-nums ${mutedText}`}>
                    Mavjud orqa fonlar: {filteredWallpapers.length} ta (HD / 4K)
                  </p>

                  <div className="grid grid-cols-3 gap-2.5">
                    {filteredWallpapers.slice(0, wpLimit).map((wp) => (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() => setPreviewWallpaper(wp)}
                        className="group relative aspect-[9/16] rounded-xl overflow-hidden border border-stone-800/40 text-left cursor-pointer"
                      >
                        <WallpaperPreview wallpaper={wp} />
                        <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white">
                          <p className="font-mono text-[10px] text-emerald-300">{wp.code}</p>
                          <p className="text-[11px] font-semibold truncate">{wp.title}</p>
                        </div>
                      </button>
                    ))}
                  </div>

                  {filteredWallpapers.length > wpLimit && (
                    <button
                      type="button"
                      onClick={() => setWpLimit((n) => n + 24)}
                      className={`w-full py-2.5 text-xs font-semibold rounded-xl border cursor-pointer ${cardSurface}`}
                    >
                      Yana yuklash ({filteredWallpapers.length - wpLimit} ta qoldi)
                    </button>
                  )}
                </>
              )}
            </div>
          )}

          {/* MUSIQA */}
          {section === 'musiqa' && (
            <div className="space-y-2">
              {db.tracks.map((track, idx) => {
                const isPlaying = playingTrackId === track.id;
                return (
                  <div
                    key={track.id}
                    className={`flex items-center justify-between gap-3 p-3 border rounded-xl ${cardSurface}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleTrack(track)}
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                          isPlaying
                            ? 'bg-emerald-600 text-white'
                            : isKreativ
                            ? 'bg-stone-800 text-stone-200'
                            : 'bg-stone-100 text-stone-700'
                        }`}
                        aria-label={isPlaying ? 'To‘xtatish' : 'Ijro etish'}
                      >
                        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                      </button>
                      <div className="min-w-0">
                        <p className="font-display text-xs font-semibold truncate">
                          {idx + 1}. {track.title}
                        </p>
                        <p className={`text-[11px] truncate ${mutedText}`}>
                          {track.artist} · {track.category}
                        </p>
                      </div>
                    </div>
                    <span className={`font-mono text-[11px] tabular-nums shrink-0 ${mutedText}`}>
                      {track.duration}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* MEDIA YUKLOVCHI */}
          {section === 'media' && (
            <div className="space-y-3">
              <form onSubmit={inspectMedia} className={`p-3.5 border rounded-xl space-y-2.5 ${cardSurface}`}>
                <label className="block text-xs font-semibold">
                  Instagram, TikTok, YouTube yoki Snapchat havolasini kiriting
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={mediaUrl}
                    onChange={(e) => setMediaUrl(e.target.value)}
                    placeholder="https://www.instagram.com/reel/..."
                    className={`flex-1 min-w-0 px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
                      isKreativ
                        ? 'bg-stone-950 border-stone-800 text-stone-100'
                        : 'bg-white border-stone-200 text-stone-900'
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={mediaLoading}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-lg shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    {mediaLoading ? 'Tahlil...' : 'Yuklash'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[
                    {label: 'Instagram Reel', url: 'https://www.instagram.com/reel/C9xUzDemo/'},
                    {label: 'TikTok Video', url: 'https://www.tiktok.com/@toshkent/video/739201'},
                    {label: 'YouTube Shorts', url: 'https://youtube.com/shorts/uzb2025demo'},
                  ].map((sample) => (
                    <button
                      key={sample.label}
                      type="button"
                      onClick={() => setMediaUrl(sample.url)}
                      className={`px-2 py-1 text-[11px] rounded-md cursor-pointer ${
                        isKreativ
                          ? 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </form>

              {mediaError && (
                <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl">
                  {mediaError}
                </div>
              )}

              {mediaResult && (
                <div className={`p-3.5 border rounded-xl space-y-3 ${cardSurface}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-medium text-emerald-500">
                        {mediaResult.platform} · {mediaResult.duration}
                      </p>
                      <h4 className="font-display text-sm font-bold mt-0.5">{mediaResult.title}</h4>
                      <p className={`text-xs ${mutedText}`}>{mediaResult.author}</p>
                    </div>
                    <Link2 className={`w-4 h-4 shrink-0 ${mutedText}`} />
                  </div>
                  <div className="space-y-1.5">
                    {mediaResult.formats.map((fmt) => (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => setDownloadedFormat(fmt.label)}
                        className={`w-full flex items-center justify-between px-3 py-2 text-xs border rounded-lg transition-colors cursor-pointer ${
                          isKreativ
                            ? 'bg-stone-950 border-stone-800 hover:border-emerald-600'
                            : 'bg-stone-50 border-stone-200 hover:border-emerald-600'
                        }`}
                      >
                        <span className="font-medium">{fmt.label}</span>
                        <span className={`font-mono text-[11px] tabular-nums ${mutedText}`}>
                          {fmt.size}
                        </span>
                      </button>
                    ))}
                  </div>
                  {downloadedFormat && (
                    <p className="text-xs text-emerald-500 font-medium">
                      Tayyor: {downloadedFormat} bot chatiga yuborildi.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 310+ KITOBLAR */}
          {section === 'kitoblar' && (
            <div className="space-y-3">
              <input
                type="text"
                value={bookQuery}
                onChange={(e) => {
                  setBookQuery(e.target.value);
                  setBooksLimit(24);
                }}
                placeholder="Kitob nomi yoki muallifni qidiring..."
                className={`w-full px-3.5 py-2.5 text-xs border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
                  isKreativ
                    ? 'bg-stone-900 border-stone-800 text-stone-100 placeholder:text-stone-500'
                    : 'bg-white border-stone-200 text-stone-900'
                }`}
              />

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {['Barchasi', 'Badiiy', 'Tarixiy', 'Biznes', 'Psixologiya', 'Ilmiy'].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setBookGenreFilter(g);
                      setBooksLimit(24);
                    }}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                      bookGenreFilter === g
                        ? 'bg-emerald-700 text-white'
                        : isKreativ
                        ? 'bg-stone-900 text-stone-400 hover:text-stone-200'
                        : 'bg-stone-200/70 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>

              <p className={`text-[11px] tabular-nums ${mutedText}`}>
                Topildi: {filteredBooks.length} ta kitob
              </p>

              {filteredBooks.length === 0 ? (
                <div className={`p-6 text-center border rounded-xl text-xs ${cardSurface}`}>
                  {db.books.length === 0
                    ? 'Hozircha kitoblar qo‘shilmagan. Boshqaruv panelidagi «Katalog» bo‘limidan kitob qo‘shing.'
                    : 'Bu so‘rov bo‘yicha kitob topilmadi.'}
                </div>
              ) : (
                <>
                  <div className="space-y-2.5">
                    {filteredBooks.slice(0, booksLimit).map((book) => (
                      <div
                        key={book.id}
                        className={`p-3.5 border rounded-xl flex items-start justify-between gap-3 ${cardSurface}`}
                      >
                        <div className="min-w-0">
                          <p className={`text-[11px] ${mutedText}`}>
                            {book.genre} · {book.format} · {book.pages} bet
                          </p>
                          <h4 className="font-display text-sm font-bold mt-0.5 truncate">
                            {book.title}
                          </h4>
                          <p className={`text-xs truncate ${mutedText}`}>{book.author}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onReadBook(book)}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-lg shrink-0 cursor-pointer"
                        >
                          O‘qish
                        </button>
                      </div>
                    ))}
                  </div>
                  {filteredBooks.length > booksLimit && (
                    <button
                      type="button"
                      onClick={() => setBooksLimit((n) => n + 24)}
                      className={`w-full py-2.5 text-xs font-semibold rounded-xl border cursor-pointer ${cardSurface}`}
                    >
                      Yana ko‘rsatish ({filteredBooks.length - booksLimit} ta qoldi)
                    </button>
                  )}
                </>
              )}
            </div>
          )}

          {/* STORE */}
          {section === 'dokon' && (
            <div className="space-y-2.5">
              {db.products.length === 0 ? (
                <div className={`p-6 text-center border rounded-xl text-xs ${cardSurface}`}>
                  Hozircha do‘konga mahsulot qo‘shilmagan. Boshqaruv panelidagi «Katalog» bo‘limidan mahsulot qo‘shing.
                </div>
              ) : (
                db.products.map((product: ProductItem) => (
                  <div key={product.id} className={`flex gap-3 p-3 border rounded-xl ${cardSurface}`}>
                    <MediaPoster
                      src={product.imageUrl}
                      alt={product.name}
                      fallbackTitle={product.name}
                      fallbackSubtitle={product.category}
                      kind="product"
                      className="w-20 h-20 rounded-lg shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className={`text-[11px] ${mutedText}`}>
                        {product.category} · Mavjud: {product.stock} dona
                      </p>
                      <h4 className="font-display text-xs font-bold truncate mt-0.5">{product.name}</h4>
                      <p className={`text-[11px] mt-0.5 truncate ${mutedText}`}>{product.specs}</p>
                      <div className="flex items-center justify-between gap-2 mt-2">
                        <span className="font-mono text-xs font-semibold tabular-nums">
                          {formatSom(product.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setCheckoutItem({
                              type: 'dokon',
                              title: product.name,
                              price: product.price,
                            })
                          }
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-lg cursor-pointer"
                        >
                          Sotib olish
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAOM */}
          {section === 'taom' && (
            <div className="space-y-2.5">
              {db.foods.map((food: FoodItem) => (
                <div key={food.id} className={`flex gap-3 p-3 border rounded-xl ${cardSurface}`}>
                  <MediaPoster
                    src={food.imageUrl}
                    alt={food.name}
                    fallbackTitle={food.name}
                    fallbackSubtitle={food.restaurant}
                    kind="food"
                    className="w-20 h-20 rounded-lg shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className={`text-[11px] ${mutedText}`}>
                      {food.restaurant} · {food.prepTime}
                    </p>
                    <h4 className="font-display text-xs font-bold truncate mt-0.5">{food.name}</h4>
                    <p className={`text-[11px] mt-0.5 line-clamp-1 ${mutedText}`}>
                      {food.description}
                    </p>
                    <div className="flex items-center justify-between gap-2 mt-2">
                      <span className="font-mono text-xs font-semibold tabular-nums">
                        {formatSom(food.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCheckoutItem({
                            type: 'taom',
                            title: `${food.name} (${food.restaurant})`,
                            price: food.price,
                          })
                        }
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-lg cursor-pointer"
                      >
                        Buyurtma
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAKSI */}
          {section === 'taksi' && (
            <div className={`p-4 border rounded-xl space-y-3 ${cardSurface}`}>
              <h4 className="font-display text-sm font-bold">Yo‘nalish va tarifni tanlang</h4>
              <div className="space-y-2">
                <div>
                  <label className={`block text-[11px] mb-1 ${mutedText}`}>Qayerdan</label>
                  <input
                    type="text"
                    value={taxiFrom}
                    onChange={(e) => setTaxiFrom(e.target.value)}
                    className={`w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
                      isKreativ
                        ? 'bg-stone-950 border-stone-800 text-stone-100'
                        : 'bg-white border-stone-200 text-stone-900'
                    }`}
                  />
                </div>
                <div>
                  <label className={`block text-[11px] mb-1 ${mutedText}`}>Qayerga</label>
                  <input
                    type="text"
                    value={taxiTo}
                    onChange={(e) => setTaxiTo(e.target.value)}
                    className={`w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
                      isKreativ
                        ? 'bg-stone-950 border-stone-800 text-stone-100'
                        : 'bg-white border-stone-200 text-stone-900'
                    }`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                {TARIFFS.map((t) => {
                  const active = taxiTariff.id === t.id;
                  const price = Math.round(55000 * t.multiplier);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTaxiTariff(t)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-emerald-600 bg-emerald-950/30'
                          : isKreativ
                          ? 'border-stone-800 hover:border-stone-700'
                          : 'border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-semibold">{t.name}</p>
                        <p className={`text-[11px] ${mutedText}`}>{t.desc}</p>
                      </div>
                      <span className="font-mono text-xs font-semibold tabular-nums">
                        {formatSom(price)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setAddress(`${taxiFrom} -> ${taxiTo}`);
                  setCheckoutItem({
                    type: 'taksi',
                    title: `${taxiTariff.name} Taksi · ${taxiFrom} -> ${taxiTo}`,
                    price: estimatedTaxiPrice,
                  });
                }}
                className="w-full py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-lg cursor-pointer"
              >
                Taksi chaqirish ({formatSom(estimatedTaxiPrice)})
              </button>
            </div>
          )}

          {/* PRAVA */}
          {section === 'prava' && (
            <div className={`p-4 border rounded-xl space-y-3 ${cardSurface}`}>
              {pravaDone ? (
                <div className="text-center py-4 space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                  <div>
                    <p className="font-display text-base font-bold">Imtihon yakunlandi</p>
                    <p className={`text-xs mt-1 tabular-nums ${mutedText}`}>
                      Natija: {pravaScore} / {db.pravaQuestions.length} ta to‘g‘ri javob
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={resetPrava}
                    className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-lg cursor-pointer"
                  >
                    Qaytadan topshirish
                  </button>
                </div>
              ) : currentQuestion ? (
                <>
                  <div className={`flex items-center justify-between text-xs tabular-nums ${mutedText}`}>
                    <span>
                      Savol {pravaIdx + 1} / {db.pravaQuestions.length}
                    </span>
                    <span>To‘g‘ri: {pravaScore}</span>
                  </div>
                  <div
                    className={`flex items-center gap-3 p-3 rounded-xl ${
                      isKreativ ? 'bg-stone-950' : 'bg-stone-50'
                    }`}
                  >
                    <RoadSignSvg type={currentQuestion.signType} />
                    <p className="text-xs font-semibold leading-relaxed">
                      {currentQuestion.question}
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    {currentQuestion.options.map((opt, idx) => {
                      const isPicked = selectedOpt === idx;
                      const isCorrect = idx === currentQuestion.correctIndex;
                      let cls = isKreativ
                        ? 'border-stone-800 bg-stone-950 hover:border-stone-700 text-stone-200'
                        : 'border-stone-200 bg-white hover:border-stone-300 text-stone-800';
                      if (selectedOpt !== null) {
                        if (isCorrect) {
                          cls = 'border-emerald-500 bg-emerald-950/60 text-emerald-100';
                        } else if (isPicked) {
                          cls = 'border-red-500 bg-red-950/60 text-red-100';
                        }
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handlePravaSelect(idx)}
                          className={`w-full text-left p-2.5 text-xs border rounded-lg flex items-center justify-between gap-2 transition-colors cursor-pointer ${cls}`}
                        >
                          <span>
                            {idx + 1}. {opt}
                          </span>
                          {selectedOpt !== null && isCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          )}
                          {selectedOpt !== null && isPicked && !isCorrect && (
                            <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {selectedOpt !== null && (
                    <div className="space-y-2.5 pt-1">
                      <p
                        className={`text-[11px] leading-relaxed p-2.5 rounded-lg ${
                          isKreativ ? 'bg-stone-950 text-stone-300' : 'bg-stone-100 text-stone-700'
                        }`}
                      >
                        {currentQuestion.explanation}
                      </p>
                      <button
                        type="button"
                        onClick={nextPravaQuestion}
                        className="w-full py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-lg cursor-pointer"
                      >
                        {pravaIdx + 1 >= db.pravaQuestions.length
                          ? 'Natijani ko‘rish'
                          : 'Keyingi savol'}
                      </button>
                    </div>
                  )}
                </>
              ) : null}
            </div>
          )}
        </div>
      )}

      {/* Fullscreen Wallpaper Preview & Download Modal */}
      {previewWallpaper && (
        <div
          className="absolute inset-0 z-30 bg-stone-950/90 backdrop-blur-sm flex flex-col p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-center justify-between text-white pb-3 shrink-0">
            <div>
              <p className="font-mono text-xs text-emerald-400">
                {previewWallpaper.code} · {previewWallpaper.category}
              </p>
              <h4 className="font-display text-sm font-bold">{previewWallpaper.title}</h4>
            </div>
            <button
              type="button"
              onClick={() => setPreviewWallpaper(null)}
              className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-white cursor-pointer"
              aria-label="Yopish"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 min-h-0 flex items-center justify-center">
            <div className="h-full max-h-[380px] aspect-[9/16] rounded-2xl overflow-hidden border border-stone-700">
              <WallpaperPreview wallpaper={previewWallpaper} />
            </div>
          </div>
          <div className="pt-3 flex items-center justify-between gap-3 shrink-0">
            <span className="text-[11px] text-stone-400 font-mono">
              {previewWallpaper.resolution}
            </span>
            <button
              type="button"
              onClick={() => downloadWallpaperPng(previewWallpaper)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>PNG Yuklab olish</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
