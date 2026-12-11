import React, {useMemo, useState} from 'react';
import {Check, Copy, Download} from 'lucide-react';
import type {BotDatabase, BotStatusInfo} from '../types';
import {MODULE_LABELS} from '../utils/formatters';

interface BotCodeExportProps {
  db: BotDatabase;
  botStatus: BotStatusInfo;
}

export const BotCodeExport: React.FC<BotCodeExportProps> = ({db, botStatus}) => {
  const [copied, setCopied] = useState(false);

  const generatedCode = useMemo(() => {
    const activeKeys = (Object.keys(db.config.enabledModules) as Array<
      keyof typeof db.config.enabledModules
    >).filter((k) => db.config.enabledModules[k]);

    const keyboardRows: string[][] = [];
    for (let i = 0; i < activeKeys.length; i += 2) {
      const row = [MODULE_LABELS[activeKeys[i]]];
      if (activeKeys[i + 1]) row.push(MODULE_LABELS[activeKeys[i + 1]]);
      keyboardRows.push(row);
    }

    const moviesObject = db.movies.reduce<Record<string, {title: string; genre: string; year: number; desc: string}>>(
      (acc, m) => {
        acc[m.code] = {
          title: m.title,
          genre: m.genre,
          year: m.year,
          desc: m.description,
        };
        return acc;
      },
      {}
    );

    return `// ${db.config.botName} (${db.config.botUsername}) — Tayyor Node.js Telegram Bot
// Ishga tushirish: TELEGRAM_BOT_TOKEN="sizning_tokeningiz" node bot.mjs

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
if (!TOKEN) {
  console.error("Xato: TELEGRAM_BOT_TOKEN muhit o'zgaruvchisi topilmadi!");
  process.exit(1);
}

const API = \`https://api.telegram.org/bot\${TOKEN}\`;

const MOVIES = ${JSON.stringify(moviesObject, null, 2)};

const KEYBOARD = ${JSON.stringify(keyboardRows, null, 2)};

const REQUIRED_GROUP = ${JSON.stringify(db.config.channelUsername)};
const REQUIRED_GROUP_URL = ${JSON.stringify(db.config.channelUrl)};
const REQUIRE_SUB = ${JSON.stringify(db.config.requireSubscription)};

async function send(method, payload) {
  const res = await fetch(\`\${API}/\${method}\`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
}

async function checkGroupMember(userId) {
  if (!REQUIRE_SUB) return true;
  try {
    const res = await send("getChatMember", { chat_id: REQUIRED_GROUP, user_id: userId });
    return res.ok && ["member", "administrator", "creator", "restricted"].includes(res.result?.status);
  } catch {
    return false;
  }
}

async function handleMessage(msg) {
  if (!msg?.text) return;
  const chatId = msg.chat.id;
  const userId = msg.from?.id || chatId;
  const text = msg.text.trim();

  if (REQUIRE_SUB && !(await checkGroupMember(userId))) {
    await send("sendMessage", {
      chat_id: chatId,
      text: \`Botdan foydalanish uchun avval guruhga qo'shiling: \${REQUIRED_GROUP_URL}\`,
      reply_markup: {
        inline_keyboard: [
          [{ text: \`Guruhga qo'shilish (\${REQUIRED_GROUP})\`, url: REQUIRED_GROUP_URL }],
          [{ text: "✅ Tekshirish", callback_data: "check_sub" }],
        ],
      },
    });
    return;
  }

  if (text === "/start") {
    await send("sendMessage", {
      chat_id: chatId,
      text: ${JSON.stringify(db.config.welcomeText)},
      reply_markup: { keyboard: KEYBOARD, resize_keyboard: true },
    });
    return;
  }

  if (MOVIES[text]) {
    const m = MOVIES[text];
    await send("sendMessage", {
      chat_id: chatId,
      text: \`🎬 \${m.title} (\${m.year})\\nKod: \${text} · \${m.genre}\\n\\n\${m.desc}\`,
    });
    return;
  }

  await send("sendMessage", {
    chat_id: chatId,
    text: "Kino kodini yuboring (masalan: 101, 102) yoki menyudan bo'lim tanlang.",
    reply_markup: { keyboard: KEYBOARD, resize_keyboard: true },
  });
}

async function startPolling() {
  let offset = 0;
  console.log("${db.config.botName} ishga tushdi...");
  while (true) {
    try {
      const data = await send("getUpdates", { offset, timeout: 25 });
      if (data.ok && Array.isArray(data.result)) {
        for (const upd of data.result) {
          if (upd.update_id >= offset) offset = upd.update_id + 1;
          if (upd.message) await handleMessage(upd.message);
        }
      }
    } catch (err) {
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

startPolling();
`;
  }, [db]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([generatedCode], {type: 'text/javascript;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bot.mjs';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-stone-900">
            Haqiqiy Telegram Bot Kodi
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            {db.movies.length} ta kino kodi va sozlamalaringiz asosida tayyorlangan mustaqil Node.js bot kodi.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-stone-800 bg-white border border-stone-200 hover:bg-stone-50 rounded-lg cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Nusxa olindi' : 'Nusxa olish'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>bot.mjs yuklash</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 p-5 bg-white border border-stone-200 rounded-2xl space-y-4">
          <h2 className="font-display text-sm font-bold text-stone-900">
            Telegramda ishga tushirish bosqichlari
          </h2>
          <ol className="space-y-3 text-xs text-stone-600 leading-relaxed list-decimal list-inside">
            <li>
              Telegramda <span className="font-mono font-semibold text-stone-900">@BotFather</span>{' '}
              botiga kiring va <span className="font-mono">/newbot</span> buyrug‘i orqali yangi bot
              tokenini oling.
            </li>
            <li>
              Tokenni loyiha <span className="font-mono font-semibold text-stone-900">Secrets</span>{' '}
              bo‘limida <span className="font-mono">TELEGRAM_BOT_TOKEN</span> nomi bilan saqlang —
              server avtomatik ravishda pastki <span className="font-semibold">Ilova</span> tugmasi bilan real Telegram botni ulaydi.
            </li>
            <li>
              Yoki o‘ng tarafdagi <span className="font-mono">bot.mjs</span> faylini yuklab olib,
              istalgan VPS yoki kompyuterda Node.js orqali ishga tushiring.
            </li>
          </ol>

          <div className="pt-3 border-t border-stone-100 text-xs">
            <p className="text-stone-500">Server ulanish holati</p>
            <p className="font-medium text-stone-900 mt-0.5">
              {botStatus.connected
                ? `Faol · ${botStatus.botUsername}`
                : 'Simulyator rejimi (TELEGRAM_BOT_TOKEN hali kiritilmagan)'}
            </p>
          </div>
        </div>

        <div className="lg:col-span-8 bg-stone-900 text-stone-100 rounded-2xl border border-stone-800 overflow-hidden">
          <div className="px-4 py-2.5 border-b border-stone-800 flex items-center justify-between text-xs text-stone-400">
            <span className="font-mono">bot.mjs</span>
            <span>Node.js 20+ · Nolinchi tashqi kutubxona</span>
          </div>
          <pre className="p-4 text-xs font-mono leading-relaxed overflow-x-auto max-h-[540px] bot-scroll">
            <code>{generatedCode}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
