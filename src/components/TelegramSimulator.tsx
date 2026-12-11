import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  BookOpen,
  Check,
  Download,
  ExternalLink,
  Film,
  LayoutGrid,
  MessageSquare,
  Paperclip,
  Pause,
  Play,
  Send,
  Smartphone,
  X,
} from 'lucide-react';
import type {
  BookItem,
  BotConfig,
  BotDatabase,
  BotModuleKey,
  BotStatusInfo,
  MovieItem,
  OrderItem,
  TrackItem,
  WallpaperItem,
} from '../types';
import {audioPlayer} from '../utils/audioPlayer';
import {MODULE_LABELS} from '../utils/formatters';
import {getTelegramUser} from '../utils/telegramAuth';
import {downloadWallpaperPng} from '../utils/wallpaperCanvas';
import {MediaPoster} from './MediaPoster';
import {RoadSignSvg} from './RoadSignSvg';
import {TelegramMiniApp} from './TelegramMiniApp';
import {WallpaperPreview} from './WallpaperPreview';

interface TelegramSimulatorProps {
  db: BotDatabase;
  botStatus: BotStatusInfo;
  onConfigSaved: (config: BotConfig) => void;
  onOrderCreated: (order: OrderItem) => void;
}

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  time: string;
  movie?: MovieItem;
  wallpaper?: WallpaperItem;
  tracks?: TrackItem[];
  pravaIdx?: number;
  inlineButtons?: Array<{label: string; action: string; href?: string}>;
}

function nowTime(): string {
  return new Date().toLocaleTimeString('uz-UZ', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const TelegramSimulator: React.FC<TelegramSimulatorProps> = ({
  db,
  botStatus,
  onConfigSaved,
  onOrderCreated,
}) => {
  const tgUser = useMemo(() => getTelegramUser(), []);
  const [viewMode, setViewMode] = useState<'chat' | 'miniapp'>('chat');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [clickedJoinInChat, setClickedJoinInChat] = useState(false);
  const [inputText, setInputText] = useState('');
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const [watchingMovie, setWatchingMovie] = useState<MovieItem | null>(null);
  const [readingBook, setReadingBook] = useState<BookItem | null>(null);

  const [draftConfig, setDraftConfig] = useState<BotConfig>(db.config);
  const [savingConfig, setSavingConfig] = useState(false);
  const [configSavedNotice, setConfigSavedNotice] = useState(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setDraftConfig(db.config);
  }, [db.config]);

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (db.config.requireSubscription) {
      return [
        {
          id: 'm-init-sub',
          sender: 'bot',
          text: `Salom, ${tgUser.firstName}! Telegram akkauntingiz orqali avtomatik kirdingiz.\n\nBotdan foydalanish uchun avval rasmiy guruhimizga qo‘shiling: ${db.config.channelUsername}`,
          time: nowTime(),
          inlineButtons: [
            {
              label: `Guruhga qo‘shilish (${db.config.channelUsername})`,
              action: 'join_group',
              href: db.config.channelUrl,
            },
            {label: 'A’zo bo‘ldim, tekshirish', action: 'check_sub'},
          ],
        },
      ];
    }
    return [
      {
        id: 'm-init-1',
        sender: 'bot',
        text: db.config.welcomeText,
        time: nowTime(),
        inlineButtons: [
          {label: 'Ilovani ochish', action: 'open_miniapp'},
          {label: 'Kod 101 · Toshkent Tuni', action: 'code:101'},
          {label: 'F-105 · Orqa fon', action: 'wp:F-105'},
        ],
      },
    ];
  });

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({behavior: 'smooth'});
  }, [messages, viewMode]);

  const pushMessage = (msg: ChatMessage) => {
    setMessages((prev) => [...prev, msg]);
  };

  const sendSubscriptionGateMessage = () => {
    pushMessage({
      id: `b-sub-${Date.now()}`,
      sender: 'bot',
      text: `Botni ishlatish uchun avval ${db.config.channelUsername} guruhiga qo‘shilishingiz kerak.`,
      time: nowTime(),
      inlineButtons: [
        {
          label: `Guruhga qo‘shilish (${db.config.channelUsername})`,
          action: 'join_group',
          href: db.config.channelUrl,
        },
        {label: 'A’zo bo‘ldim, tekshirish', action: 'check_sub'},
      ],
    });
  };

  const handleBotCommand = (rawCommand: string) => {
    const text = rawCommand.trim();
    if (!text) return;

    setViewMode('chat');
    pushMessage({
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      time: nowTime(),
    });

    if (db.config.requireSubscription && !isSubscribed) {
      sendSubscriptionGateMessage();
      return;
    }

    const lower = text.toLowerCase();

    if (lower === '/start' || lower === 'bosh menyu') {
      pushMessage({
        id: `b-${Date.now() + 1}`,
        sender: 'bot',
        text: `${db.config.welcomeText}\n\nBazada ${db.movies.length} ta kino va ${db.wallpapers.length} ta HD orqa fon mavjud.`,
        time: nowTime(),
        inlineButtons: [
          {label: 'Ilovani ochish', action: 'open_miniapp'},
          {label: 'Kino 101', action: 'code:101'},
          {label: 'Kino 250', action: 'code:250'},
        ],
      });
      return;
    }

    if (lower.startsWith('http://') || lower.startsWith('https://')) {
      const platform = lower.includes('tiktok')
        ? 'TikTok'
        : lower.includes('youtube') || lower.includes('youtu.be')
        ? 'YouTube'
        : lower.includes('snapchat')
        ? 'Snapchat'
        : 'Instagram';
      pushMessage({
        id: `b-${Date.now() + 1}`,
        sender: 'bot',
        text: `${platform} havolasi aniqlandi! Video MP4 1080p Full HD va MP3 320 kbps formatlarda yuklashga tayyor.`,
        time: nowTime(),
        inlineButtons: [{label: 'Ilovada yuklab olish', action: 'open_miniapp'}],
      });
      return;
    }

    const foundWp = db.wallpapers.find(
      (w) => w.code.toLowerCase() === lower || w.title.toLowerCase() === lower
    );
    if (foundWp) {
      pushMessage({
        id: `b-${Date.now() + 1}`,
        sender: 'bot',
        text: `Orqa fon topildi! ${foundWp.code} · ${foundWp.title}`,
        time: nowTime(),
        wallpaper: foundWp,
        inlineButtons: [
          {label: 'PNG Yuklab olish', action: `dl_wp:${foundWp.id}`},
          {label: 'Barcha fonlar (320+)', action: 'open_miniapp'},
        ],
      });
      return;
    }

    const foundMovie = db.movies.find(
      (m) => m.code.toLowerCase() === lower || m.title.toLowerCase().includes(lower)
    );
    if (foundMovie) {
      pushMessage({
        id: `b-${Date.now() + 1}`,
        sender: 'bot',
        text: `Kino topildi! Kod: ${foundMovie.code}`,
        time: nowTime(),
        movie: foundMovie,
        inlineButtons: [
          {label: 'Tomosha qilish', action: `watch:${foundMovie.id}`},
          {label: `Barcha kinolar (${db.movies.length})`, action: 'open_miniapp'},
        ],
      });
      return;
    }

    const matchingTracks = db.tracks.filter(
      (t) =>
        t.title.toLowerCase().includes(lower) ||
        t.artist.toLowerCase().includes(lower) ||
        lower.includes('musiqa')
    );
    if (matchingTracks.length > 0) {
      pushMessage({
        id: `b-${Date.now() + 1}`,
        sender: 'bot',
        text: 'Musiqa natijalari — tinglash uchun tugmani bosing:',
        time: nowTime(),
        tracks: matchingTracks.slice(0, 4),
      });
      return;
    }

    if (lower.includes('prava')) {
      pushMessage({
        id: `b-${Date.now() + 1}`,
        sender: 'bot',
        text: 'YHQ Imtihon savoli:',
        time: nowTime(),
        pravaIdx: 0,
      });
      return;
    }

    pushMessage({
      id: `b-${Date.now() + 1}`,
      sender: 'bot',
      text: `"${text}" bo‘yicha natija topilmadi. Kino kodini (101–425), orqa fon kodini (F-101–F-420), qo‘shiq nomini yoki havolani yuboring.`,
      time: nowTime(),
      inlineButtons: [{label: 'Ilovani ochish', action: 'open_miniapp'}],
    });
  };

  const handleInlineAction = async (action: string) => {
    if (action === 'check_sub') {
      if (!clickedJoinInChat) {
        pushMessage({
          id: `b-warn-${Date.now()}`,
          sender: 'bot',
          text: `Avval «Guruhga qo‘shilish (${db.config.channelUsername})» havolasini ochib guruhga a’zo bo‘ling.`,
          time: nowTime(),
          inlineButtons: [
            {
              label: `Guruhga qo‘shilish (${db.config.channelUsername})`,
              action: 'join_group',
              href: db.config.channelUrl,
            },
            {label: 'A’zo bo‘ldim, tekshirish', action: 'check_sub'},
          ],
        });
        return;
      }
      const res = await fetch('/api/bot/check-subscription', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({telegramUserId: tgUser.id}),
      });
      const data = (await res.json()) as {subscribed: boolean};
      if (data.subscribed) {
        setIsSubscribed(true);
        pushMessage({
          id: `b-ok-${Date.now()}`,
          sender: 'bot',
          text: `Rahmat, ${tgUser.firstName}! A’zolik tasdiqlandi.\n\n${db.config.welcomeText}`,
          time: nowTime(),
          inlineButtons: [
            {label: 'Ilovani ochish', action: 'open_miniapp'},
            {label: 'Kod 101 · Toshkent Tuni', action: 'code:101'},
          ],
        });
      }
      return;
    }
    if (action === 'open_miniapp') {
      setViewMode('miniapp');
      return;
    }
    if (action.startsWith('code:')) {
      handleBotCommand(action.replace('code:', ''));
      return;
    }
    if (action.startsWith('wp:')) {
      handleBotCommand(action.replace('wp:', ''));
      return;
    }
    if (action.startsWith('dl_wp:')) {
      const id = action.replace('dl_wp:', '');
      const wp = db.wallpapers.find((w) => w.id === id);
      if (wp) downloadWallpaperPng(wp);
      return;
    }
    if (action.startsWith('watch:')) {
      const id = action.replace('watch:', '');
      const movie = db.movies.find((m) => m.id === id);
      if (movie) setWatchingMovie(movie);
    }
  };

  const toggleTrackInChat = (track: TrackItem) => {
    audioPlayer.stopBgMusic();
    if (playingTrackId === track.id) {
      audioPlayer.stop();
      setPlayingTrackId(null);
      return;
    }
    setPlayingTrackId(track.id);
    audioPlayer.play(track.id, track.notes, track.bpm, () => setPlayingTrackId(null));
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    setConfigSavedNotice(false);
    try {
      const cleanUrl = draftConfig.channelUrl.trim() || 'https://t.me/Parkentl1klar';
      const derivedHandle = cleanUrl.includes('t.me/')
        ? `@${cleanUrl.split('t.me/')[1].replace(/\/.*$/, '')}`
        : draftConfig.channelUsername;
      const payload = {
        ...draftConfig,
        channelUrl: cleanUrl,
        channelUsername: derivedHandle,
      };
      const res = await fetch('/api/config', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const updated = (await res.json()) as BotConfig;
        onConfigSaved(updated);
        setConfigSavedNotice(true);
        setTimeout(() => setConfigSavedNotice(false), 2500);
      }
    } finally {
      setSavingConfig(false);
    }
  };

  const toggleModule = (key: BotModuleKey) => {
    setDraftConfig((prev) => ({
      ...prev,
      enabledModules: {
        ...prev.enabledModules,
        [key]: !prev.enabledModules[key],
      },
    }));
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-stone-900">
            Telegram Super-Bot Simulyatori
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Google akkauntsiz Telegram bilan avtomatik kirish · {db.config.channelUsername} majburiy obuna · Past fon musiqasi.
          </p>
        </div>

        <div className="inline-flex items-center p-1 bg-stone-200/80 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setViewMode('chat')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              viewMode === 'chat'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Chat Rejimi</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('miniapp')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              viewMode === 'miniapp'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Ilova (Mini-App)</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Telegram Client Frame */}
        <div className="lg:col-span-7 flex flex-col bg-stone-950 border border-stone-800 rounded-2xl overflow-hidden min-h-[640px] max-h-[760px]">
          {viewMode === 'miniapp' ? (
            <TelegramMiniApp
              db={db}
              isSubscribed={isSubscribed}
              onVerifiedSubscription={() => setIsSubscribed(true)}
              onOrderCreated={onOrderCreated}
              onWatchMovie={(m) => setWatchingMovie(m)}
              onReadBook={(b) => setReadingBook(b)}
            />
          ) : (
            <>
              {/* Telegram Chat Header */}
              <div className="px-5 py-3.5 bg-stone-900 border-b border-stone-800 text-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-emerald-700 flex items-center justify-center font-display font-bold text-sm shrink-0">
                    {db.config.botName.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-semibold truncate">
                      {db.config.botName}
                    </p>
                    <p className="text-[11px] text-stone-400 truncate tabular-nums">
                      Telegram: {tgUser.firstName} · {db.movies.length} kino
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setViewMode('miniapp')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Ilova</span>
                </button>
              </div>

              {/* Chat Thread */}
              <div className="flex-1 overflow-y-auto bot-scroll p-4 space-y-3 bg-stone-950">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.sender === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-emerald-700 text-white rounded-br-sm'
                          : 'bg-stone-900 text-stone-100 border border-stone-800 rounded-bl-sm'
                      }`}
                    >
                      <p className="whitespace-pre-line">{msg.text}</p>

                      {msg.movie && (
                        <div className="mt-2.5 pt-2.5 border-t border-stone-800 flex gap-3">
                          <MediaPoster
                            src={msg.movie.posterUrl}
                            alt={msg.movie.title}
                            fallbackTitle={msg.movie.title}
                            fallbackSubtitle={`#${msg.movie.code}`}
                            className="w-16 h-24 rounded-lg shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-display text-sm font-bold text-white">
                              {msg.movie.title}
                            </p>
                            <p className="text-[11px] text-emerald-400 mt-0.5 tabular-nums">
                              {msg.movie.genre} · {msg.movie.year} · ★ {msg.movie.rating}
                            </p>
                            <p className="text-[11px] text-stone-400 mt-1.5 line-clamp-3">
                              {msg.movie.description}
                            </p>
                          </div>
                        </div>
                      )}

                      {msg.wallpaper && (
                        <div className="mt-2.5 pt-2.5 border-t border-stone-800 flex gap-3 items-center">
                          <div className="w-16 h-24 rounded-lg overflow-hidden border border-stone-700 shrink-0">
                            <WallpaperPreview wallpaper={msg.wallpaper} />
                          </div>
                          <div className="min-w-0">
                            <p className="font-mono text-[11px] text-emerald-400">
                              {msg.wallpaper.code} · {msg.wallpaper.category}
                            </p>
                            <p className="font-display text-sm font-bold text-white mt-0.5">
                              {msg.wallpaper.title}
                            </p>
                            <p className="text-[11px] text-stone-400 mt-0.5">
                              {msg.wallpaper.resolution}
                            </p>
                          </div>
                        </div>
                      )}

                      {msg.tracks && (
                        <div className="mt-2.5 space-y-1.5">
                          {msg.tracks.map((track) => {
                            const isPlaying = playingTrackId === track.id;
                            return (
                              <div
                                key={track.id}
                                className="flex items-center justify-between gap-3 p-2 rounded-lg bg-stone-950 border border-stone-800"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <button
                                    type="button"
                                    onClick={() => toggleTrackInChat(track)}
                                    className="w-7 h-7 rounded-full bg-emerald-700 text-white flex items-center justify-center shrink-0 cursor-pointer"
                                    aria-label="Play"
                                  >
                                    {isPlaying ? (
                                      <Pause className="w-3.5 h-3.5" />
                                    ) : (
                                      <Play className="w-3.5 h-3.5 ml-0.5" />
                                    )}
                                  </button>
                                  <div className="min-w-0">
                                    <p className="font-semibold text-white truncate">
                                      {track.title}
                                    </p>
                                    <p className="text-[10px] text-stone-400 truncate">
                                      {track.artist}
                                    </p>
                                  </div>
                                </div>
                                <span className="font-mono text-[10px] text-stone-400 tabular-nums">
                                  {track.duration}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {typeof msg.pravaIdx === 'number' && db.pravaQuestions[msg.pravaIdx] && (
                        <div className="mt-2.5 p-2.5 rounded-lg bg-stone-950 border border-stone-800 space-y-2">
                          <div className="flex items-center gap-2.5">
                            <RoadSignSvg type={db.pravaQuestions[msg.pravaIdx].signType} />
                            <p className="font-medium text-stone-100">
                              {db.pravaQuestions[msg.pravaIdx].question}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setViewMode('miniapp')}
                            className="w-full py-1.5 text-xs font-semibold text-emerald-300 bg-emerald-950 hover:bg-emerald-900 rounded-md cursor-pointer"
                          >
                            Testni Ilovada ishlash
                          </button>
                        </div>
                      )}

                      <div
                        className={`text-[10px] mt-1.5 text-right tabular-nums ${
                          msg.sender === 'user' ? 'text-emerald-200' : 'text-stone-500'
                        }`}
                      >
                        {msg.time}
                      </div>
                    </div>

                    {/* Inline Buttons below Bot Message */}
                    {msg.sender === 'bot' && msg.inlineButtons && msg.inlineButtons.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5 max-w-[85%]">
                        {msg.inlineButtons.map((btn, i) =>
                          btn.href ? (
                            <a
                              key={i}
                              href={btn.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setClickedJoinInChat(true)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-medium bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg transition-colors"
                            >
                              <span>{btn.label}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <button
                              key={i}
                              type="button"
                              onClick={() => void handleInlineAction(btn.action)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-medium bg-stone-900 hover:bg-stone-800 text-emerald-400 border border-stone-800 rounded-lg transition-colors cursor-pointer"
                            >
                              {btn.action.startsWith('dl_wp:') && (
                                <Download className="w-3 h-3" />
                              )}
                              <span>{btn.label}</span>
                            </button>
                          )
                        )}
                      </div>
                    )}
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* Signature Telegram Bottom Bar with Ilova button */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!inputText.trim()) return;
                  handleBotCommand(inputText);
                  setInputText('');
                }}
                className="px-3 py-2.5 bg-stone-900 border-t border-stone-800 flex items-center gap-2 shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('miniapp')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-full transition-colors cursor-pointer shrink-0"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Ilova</span>
                </button>

                <button
                  type="button"
                  onClick={() => setInputText('https://www.instagram.com/reel/C9xUzDemo/')}
                  className="p-2 text-stone-400 hover:text-stone-200 rounded-lg cursor-pointer shrink-0"
                  title="Namuna havola qo‘yish"
                  aria-label="Namuna havola"
                >
                  <Paperclip className="w-4 h-4" />
                </button>

                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Havola / qo‘shiq nomi / kino kodi (101–425)..."
                  className="flex-1 min-w-0 px-2 py-2 text-xs bg-transparent text-stone-100 placeholder:text-stone-500 focus:outline-none"
                />

                <button
                  type="submit"
                  className="p-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg cursor-pointer shrink-0"
                  aria-label="Yuborish"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>

        {/* Right Column: Quick Triggers & Bot Config */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="p-5 bg-white border border-stone-200 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-stone-900">
                Tezkor Sinov Buyruqlari
              </h2>
              <span className="text-xs text-stone-500">1-bosishda test</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {['/start', '101', '245', '410', 'F-105', 'Konsta', 'https://tiktok.com/@demo'].map(
                (cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    onClick={() => handleBotCommand(cmd)}
                    className="px-3 py-1.5 text-xs font-mono font-medium text-stone-700 bg-stone-100 hover:bg-emerald-50 hover:text-emerald-800 rounded-lg transition-colors cursor-pointer"
                  >
                    {cmd}
                  </button>
                )
              )}
            </div>
          </div>

          <form
            onSubmit={handleSaveConfig}
            className="flex-1 p-5 bg-white border border-stone-200 rounded-2xl space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-stone-900">
                  Bot Sozlamalari va Majburiy Guruh
                </h2>
                <span className="text-xs text-stone-500">
                  {botStatus.connected
                    ? `Ulangan (${botStatus.botUsername})`
                    : 'Telegram avtomatik kirish'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Bot nomi
                  </label>
                  <input
                    type="text"
                    value={draftConfig.botName}
                    onChange={(e) =>
                      setDraftConfig((p) => ({...p, botName: e.target.value}))
                    }
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Bot username
                  </label>
                  <input
                    type="text"
                    value={draftConfig.botUsername}
                    onChange={(e) =>
                      setDraftConfig((p) => ({...p, botUsername: e.target.value}))
                    }
                    className="w-full px-3 py-2 text-xs font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Majburiy guruh havolasi
                </label>
                <input
                  type="url"
                  value={draftConfig.channelUrl}
                  onChange={(e) =>
                    setDraftConfig((p) => ({...p, channelUrl: e.target.value}))
                  }
                  placeholder="https://t.me/Parkentl1klar"
                  className="w-full px-3 py-2 text-xs font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setDraftConfig((p) => ({
                      ...p,
                      requireSubscription: !p.requireSubscription,
                    }))
                  }
                  className={`flex items-center justify-between px-3 py-2 text-xs rounded-lg border cursor-pointer ${
                    draftConfig.requireSubscription
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-medium'
                      : 'bg-stone-50 border-stone-200 text-stone-600'
                  }`}
                >
                  <span>Majburiy guruhga obuna</span>
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center ${
                      draftConfig.requireSubscription
                        ? 'bg-emerald-700 text-white'
                        : 'bg-stone-200 text-transparent'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setDraftConfig((p) => ({
                      ...p,
                      bgMusicEnabled: !p.bgMusicEnabled,
                    }))
                  }
                  className={`flex items-center justify-between px-3 py-2 text-xs rounded-lg border cursor-pointer ${
                    draftConfig.bgMusicEnabled
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-medium'
                      : 'bg-stone-50 border-stone-200 text-stone-600'
                  }`}
                >
                  <span>Orqa fon musiqasi (past)</span>
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center ${
                      draftConfig.bgMusicEnabled
                        ? 'bg-emerald-700 text-white'
                        : 'bg-stone-200 text-transparent'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                  </span>
                </button>
              </div>

              <div>
                <p className="text-xs font-medium text-stone-700 mb-2">
                  Ilovadagi faol bo‘limlar
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(MODULE_LABELS) as BotModuleKey[]).map((key) => {
                    const enabled = draftConfig.enabledModules[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleModule(key)}
                        className={`flex items-center justify-between px-3 py-2 text-xs rounded-lg border transition-colors cursor-pointer ${
                          enabled
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-medium'
                            : 'bg-stone-50 border-stone-200 text-stone-500'
                        }`}
                      >
                        <span className="truncate">{MODULE_LABELS[key]}</span>
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                            enabled ? 'bg-emerald-700 text-white' : 'bg-stone-200 text-transparent'
                          }`}
                        >
                          <Check className="w-3 h-3" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <span className="text-xs text-emerald-700 font-medium">
                {configSavedNotice ? 'Sozlamalar saqlandi!' : ''}
              </span>
              <button
                type="submit"
                disabled={savingConfig}
                className="px-4 py-2 text-xs font-semibold text-white bg-stone-900 hover:bg-stone-800 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                {savingConfig ? 'Saqlanmoqda...' : 'O‘zgarishlarni saqlash'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Movie Player Modal */}
      {watchingMovie && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl bg-stone-900 text-white rounded-2xl border border-stone-800 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-stone-800 flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <Film className="w-4 h-4 text-emerald-400 shrink-0" />
                <h3 className="font-display text-sm font-bold truncate">
                  {watchingMovie.title} (Kod: {watchingMovie.code})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setWatchingMovie(null)}
                className="p-1.5 rounded-lg hover:bg-stone-800 text-stone-400 hover:text-white cursor-pointer"
                aria-label="Yopish"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative aspect-video bg-stone-950 flex items-center justify-center overflow-hidden">
              {watchingMovie.posterUrl && (
                <img
                  src={watchingMovie.posterUrl}
                  alt={watchingMovie.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-35"
                />
              )}
              <div className="relative z-10 text-center p-6 max-w-md space-y-3">
                <div className="w-14 h-14 rounded-full bg-emerald-700 flex items-center justify-center mx-auto">
                  <Play className="w-6 h-6 text-white ml-0.5" />
                </div>
                <p className="font-display text-lg font-bold">{watchingMovie.title}</p>
                <p className="text-xs text-stone-300 leading-relaxed">
                  {watchingMovie.language} · {watchingMovie.duration} · ★ {watchingMovie.rating}
                </p>
                <p className="text-xs text-stone-400">{watchingMovie.description}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Book Reader Modal */}
      {readingBook && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-white text-stone-900 rounded-2xl border border-stone-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <BookOpen className="w-4 h-4 text-emerald-700 shrink-0" />
                <h3 className="font-display text-sm font-bold truncate">
                  {readingBook.title} — {readingBook.author}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReadingBook(null)}
                className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-500 cursor-pointer"
                aria-label="Yopish"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-3">
              <p className="text-xs text-stone-500">
                {readingBook.genre} · {readingBook.pages} bet · {readingBook.format}
              </p>
              <p className="text-sm text-stone-800 leading-relaxed">{readingBook.excerpt}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
