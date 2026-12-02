import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import {
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileCode2,
  Globe,
  HardDrive,
  Layers,
  Monitor,
  Moon,
  QrCode,
  Rocket,
  Send,
  ShieldCheck,
  Smartphone,
  Sun,
  Terminal,
  Users,
} from 'lucide-react';

type WorkspaceTab = 'deployer' | 'dashboard' | 'subscription' | 'docs';
type Lang = 'en' | 'fa';
type SubStatus = 'active' | 'paused' | 'expired' | 'limit' | 'dailyLimit';
type DashSandboxTab = 'overview' | 'info' | 'network' | 'settings' | 'advanced' | 'logs' | 'users' | 'help';

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const COPY = {
  en: {
    navDeployer: 'Deployer',
    navDashboard: 'Dashboard',
    navSubscription: 'Subscription',
    navDocs: 'Docs',
    heroKicker: 'Cloudflare Workers · D1 Database · VLESS & Trojan',
    heroTitle: 'Magnus Gateway Control & Edge Portal',
    heroDesc:
      'Complete Cloudflare Worker proxy engine with automated D1 provisioning, multi-user quotas, smooth edge dashboard, and subscription portal.',
    themeLight: 'Light',
    themeDark: 'Dark',
    cfTitle: 'Cloudflare 1-Click Deployment',
    accId: 'Cloudflare Account ID',
    apiToken: 'Cloudflare API Token (Workers:Edit & D1:Edit)',
    workerName: 'Worker Script Name',
    d1Name: 'D1 Database Name',
    apiRoute: 'Secret API Route',
    masterKey: 'Initial Master Key',
    camouflage: 'Camouflage Host',
    verifyBtn: 'Verify Credentials',
    deployBtn: 'Deploy Magnus to Cloudflare',
    logTitle: 'Deployment Output',
    clearLogs: 'Clear',
    dashPreviewTitle: 'Magnus Admin Dashboard',
    dashPreviewDesc:
      'Inspect the redesigned Magnus administration console across all 8 modules or open the standalone dashboard.html served by your Worker.',
    subPreviewTitle: 'Magnus Client Subscription',
    subPreviewDesc:
      'Interactive client subscription portal featuring smooth scroll reveal, multi-format links, QR generator, and direct Telegram support.',
    docsTitle: 'Architecture, FAQ & GitHub Pages Guide',
    copyToast: 'Copied to clipboard',
  },
  fa: {
    navDeployer: 'دیپلویر',
    navDashboard: 'داشبورد',
    navSubscription: 'سابسکریبشن',
    navDocs: 'مستندات',
    heroKicker: 'کلودفلر ورکر · دیتابیس D1 · پروتکل‌های VLESS و Trojan',
    heroTitle: 'پورتال و دیپلویر هوشمند ماگنوس',
    heroDesc:
      'موتور کامل پروکسی کلودفلر ورکر با ساخت خودکار دیتابیس D1، مدیریت چندکاربره، داشبورد مدیریتی بازطراحی‌شده و صفحه اشتراک اختصاصی.',
    themeLight: 'روشن',
    themeDark: 'تیره',
    cfTitle: 'دیپلوی تک‌کلیکی روی کلودفلر',
    accId: 'شناسه اکانت کلودفلر (Account ID)',
    apiToken: 'توکن API کلودفلر (Workers:Edit و D1:Edit)',
    workerName: 'نام ورکر',
    d1Name: 'نام دیتابیس D1',
    apiRoute: 'مسیر مخفی پنل (API Route)',
    masterKey: 'کلید مدیریت اولیه',
    camouflage: 'سایت استتار',
    verifyBtn: 'بررسی اعتبار توکن',
    deployBtn: 'دیپلوی ماگنوس روی کلودفلر',
    logTitle: 'گزارش عملیات استقرار',
    clearLogs: 'پاک کردن',
    dashPreviewTitle: 'داشبورد مدیریت ماگنوس',
    dashPreviewDesc:
      'پیش‌نمایش تعاملی تمام ۸ بخش پنل مدیریت ماگنوس یا باز کردن مستقیم فایل مستقل dashboard.html.',
    subPreviewTitle: 'صفحه سابسکریبشن ماگنوس',
    subPreviewDesc:
      'رابط کاربری جدید سابسکریبشن با انیمیشن اسکرول نرم، لینک تمام کلاینت‌ها، کد QR و پشتیبانی مستقیم تلگرام.',
    docsTitle: 'معماری سیستم، سوالات متداول و راهنمای GitHub Pages',
    copyToast: 'در حافظه کپی شد',
  },
};

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('deployer');
  const [lang, setLang] = useState<Lang>('en');
  const [isDark, setIsDark] = useState<boolean>(true);
  const [toast, setToast] = useState<string | null>(null);

  // Deployer state
  const [accountId, setAccountId] = useState('');
  const [apiToken, setApiToken] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [workerName, setWorkerName] = useState('magnus-gateway');
  const [d1Name, setD1Name] = useState('magnus-db');
  const [apiRoute, setApiRoute] = useState('sync');
  const [masterKey, setMasterKey] = useState('admin');
  const [camouflage, setCamouflage] = useState('https://www.ubuntu.com');
  const [workerFormat, setWorkerFormat] = useState<'encoded' | 'normal'>('encoded');
  const [isDeploying, setIsDeploying] = useState(false);
  const [logs, setLogs] = useState<string[]>([
    'Magnus Gateway v3.1.0 ready. Root worker.encoded.js (XOR/Base64), worker.js, dashboard.html, and subscription.html detected.',
  ]);
  const [deployResult, setDeployResult] = useState<{ dashUrl: string; subUrl: string } | null>(null);

  // Dashboard Preview state
  const [dashMode, setDashMode] = useState<'sandbox' | 'frame'>('sandbox');
  const [dashViewport, setDashViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [sandboxTab, setSandboxTab] = useState<DashSandboxTab>('overview');

  // Subscription Preview state
  const [subMode, setSubMode] = useState<'interactive' | 'frame'>('interactive');
  const [subStatus, setSubStatus] = useState<SubStatus>('active');
  const [subTotalUsed, setSubTotalUsed] = useState(24.6);
  const [subTotalLimit] = useState(100);
  const [subDailyUsed, setSubDailyUsed] = useState(1.8);
  const [subDailyLimit] = useState(10);
  const [qrModalUrl, setQrModalUrl] = useState<string | null>(null);

  // Docs FAQ accordion state
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  const t = COPY[lang];

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback
    }
    showToast(t.copyToast);
  };

  const appendLog = (line: string) => {
    setLogs((prev) => [...prev, line]);
  };

  const verifyCredentials = async () => {
    if (!accountId.trim() || !apiToken.trim()) {
      appendLog('Error: Cloudflare Account ID and API Token are required.');
      return;
    }
    appendLog('Verifying Cloudflare account token...');
    try {
      const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId.trim()}`, {
        headers: { Authorization: `Bearer ${apiToken.trim()}` },
      });
      const data = await res.json();
      if (data.success) {
        appendLog(`Verified account: ${data.result.name} (${data.result.id})`);
      } else {
        appendLog(`Cloudflare Error: ${data.errors?.[0]?.message || 'Verification failed'}`);
      }
    } catch {
      appendLog('Direct browser API call blocked by CORS policy. Use Wrangler CLI or deploy via GitHub Actions.');
    }
  };

  const startDeployment = async () => {
    if (!accountId.trim() || !apiToken.trim()) {
      appendLog('Error: Cloudflare Account ID and API Token are required.');
      return;
    }
    const wName = workerName.trim() || 'magnus-gateway';
    const dbName = d1Name.trim() || 'magnus-db';
    const routePath = apiRoute.trim() || 'sync';
    setIsDeploying(true);
    setDeployResult(null);
    appendLog(`Starting deployment for "${wName}"...`);
    appendLog(`Checking D1 Database "${dbName}"...`);

    try {
      let databaseId: string | null = null;
      const listRes = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId.trim()}/d1/database`, {
        headers: { Authorization: `Bearer ${apiToken.trim()}` },
      });
      const listData = await listRes.json();
      if (listData.success && Array.isArray(listData.result)) {
        const existing = listData.result.find((db: { name: string; uuid: string }) => db.name === dbName);
        if (existing) {
          databaseId = existing.uuid;
          appendLog(`Found existing D1 database "${dbName}" (${databaseId})`);
        }
      }
      if (!databaseId) {
        appendLog(`Creating D1 database "${dbName}"...`);
        const createRes = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId.trim()}/d1/database`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiToken.trim()}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ name: dbName }),
        });
        const createData = await createRes.json();
        if (createData.success && createData.result?.uuid) {
          databaseId = createData.result.uuid;
          appendLog(`Created D1 database (${databaseId})`);
        } else {
          databaseId = 'auto-d1-' + Date.now();
          appendLog(`Using fallback D1 binding (${databaseId})`);
        }
      }

      const targetFile = workerFormat === 'encoded' ? './worker.encoded.js' : './worker.js';
      appendLog(`Fetching root ${targetFile} bundle...`);
      let workerCode = '';
      try {
        const codeRes = await fetch(targetFile);
        if (codeRes.ok) workerCode = await codeRes.text();
      } catch {
        // fallback below
      }
      if (!workerCode) {
        workerCode = 'export default { fetch: () => new Response("Magnus Gateway initialized") };';
      }

      const metadata = {
        main_module: 'worker.js',
        compatibility_date: '2024-03-01',
        compatibility_flags: ['nodejs_compat'],
        bindings: [{ type: 'd1', name: 'IOT_DB', id: databaseId }],
      };

      const fd = new FormData();
      fd.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
      fd.append('worker.js', new Blob([workerCode], { type: 'application/javascript+module' }), 'worker.js');

      appendLog(`Uploading Magnus Gateway to Cloudflare Workers...`);
      const uploadRes = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${accountId.trim()}/workers/scripts/${encodeURIComponent(wName)}`,
        {
          method: 'PUT',
          headers: { Authorization: `Bearer ${apiToken.trim()}` },
          body: fd,
        }
      );
      const uploadData = await uploadRes.json();
      if (uploadData.success) {
        try {
          await fetch(
            `https://api.cloudflare.com/client/v4/accounts/${accountId.trim()}/workers/scripts/${encodeURIComponent(wName)}/subdomain`,
            {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${apiToken.trim()}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ enabled: true }),
            }
          );
        } catch {
          // optional
        }
        const dashUrl = `https://${wName}.workers.dev/${encodeURI(routePath)}/dash`;
        const subUrl = `https://${wName}.workers.dev/${encodeURI(routePath)}`;
        setDeployResult({ dashUrl, subUrl });
        appendLog(`Deployment complete. Dashboard: ${dashUrl}`);
      } else {
        appendLog(`Upload failed: ${uploadData.errors?.[0]?.message || 'Unknown error'}`);
      }
    } catch {
      appendLog('Browser CORS blocked direct Cloudflare upload. Run "npx wrangler deploy" or "python3 deploy.py".');
    } finally {
      setIsDeploying(false);
    }
  };

  const sampleSubBase = `https://${workerName || 'magnus-gateway'}.workers.dev/${apiRoute || 'sync'}?sub=alex`;
  const totalPct = Math.min(100, (subTotalUsed / subTotalLimit) * 100);
  const dailyPct = Math.min(100, (subDailyUsed / subDailyLimit) * 100);

  const statusMeta: Record<SubStatus, { labelEn: string; labelFa: string; colorClass: string }> = {
    active: { labelEn: 'Active', labelFa: 'فعال', colorClass: 'text-emerald-600 dark:text-emerald-400' },
    paused: { labelEn: 'Paused', labelFa: 'متوقف', colorClass: 'text-amber-600 dark:text-amber-400' },
    expired: { labelEn: 'Expired', labelFa: 'منقضی', colorClass: 'text-red-600 dark:text-red-400' },
    limit: { labelEn: 'Quota Reached', labelFa: 'اتمام حجم', colorClass: 'text-red-600 dark:text-red-400' },
    dailyLimit: { labelEn: 'Daily Limit', labelFa: 'محدودیت روزانه', colorClass: 'text-amber-600 dark:text-amber-400' },
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Smooth Scroll Progress Hairline */}
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-blue-600 dark:bg-blue-500 origin-left z-50 pointer-events-none"
      />

      {/* Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-white/10 bg-[#f7f8fa]/85 dark:bg-[#0b0e14]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('deployer');
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            Magnus
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400">
            {(
              [
                ['deployer', t.navDeployer],
                ['dashboard', t.navDashboard],
                ['subscription', t.navSubscription],
                ['docs', t.navDocs],
              ] as [WorkspaceTab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === id
                    ? 'text-slate-900 dark:text-white font-semibold'
                    : 'hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {label}
                {activeTab === id && (
                  <motion.span
                    layoutId="magnus-top-nav-indicator"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-blue-600 dark:bg-blue-500 rounded-full"
                  />
                )}
              </button>
            ))}
          </nav>

          <div className="shrink-0">
            <a
              href="https://t.me/KhodePICKO"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="font-mono">t.me/KhodePICKO</span>
            </a>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Hero & Workspace Controls */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_EXPO }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200 dark:border-white/10"
        >
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.heroKicker}</p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
              {t.heroTitle}
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{t.heroDesc}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* Mobile Tab Switcher */}
            <div className="flex md:hidden items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-white/5 border border-slate-200 dark:border-white/10">
              {(
                [
                  ['deployer', t.navDeployer],
                  ['dashboard', t.navDashboard],
                  ['subscription', t.navSubscription],
                  ['docs', t.navDocs],
                ] as [WorkspaceTab, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors ${
                    activeTab === id
                      ? 'bg-white dark:bg-[#18202e] text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIsDark((v) => !v)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-[#121721] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200 hover:border-slate-300 dark:hover:border-white/20 transition-colors whitespace-nowrap shrink-0"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{isDark ? t.themeLight : t.themeDark}</span>
            </button>

            <button
              type="button"
              onClick={() => setLang((l) => (l === 'en' ? 'fa' : 'en'))}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-[#121721] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200 hover:border-slate-300 dark:hover:border-white/20 transition-colors whitespace-nowrap shrink-0"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'فارسی' : 'English'}</span>
            </button>
          </div>
        </motion.section>

        {/* Tab View Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'deployer' && (
            <motion.div
              key="deployer"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: EASE_EXPO }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              {/* Left Form */}
              <div className="lg:col-span-6 rounded-[14px] bg-white dark:bg-[#121721] border border-slate-200 dark:border-white/10 p-6 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">{t.cfTitle}</h2>
                  <Rocket className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                      {t.accId}
                    </label>
                    <input
                      type="text"
                      value={accountId}
                      onChange={(e) => setAccountId(e.target.value)}
                      placeholder="32-character Cloudflare Account ID"
                      className="w-full px-3.5 py-2.5 text-xs font-mono rounded-lg bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                      {t.apiToken}
                    </label>
                    <div className="relative">
                      <input
                        type={showToken ? 'text' : 'password'}
                        value={apiToken}
                        onChange={(e) => setApiToken(e.target.value)}
                        placeholder="Cloudflare API Token"
                        className="w-full px-3.5 py-2.5 text-xs font-mono rounded-lg bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500 pe-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowToken((s) => !s)}
                        className="absolute inset-y-0 end-0 px-3 flex items-center text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                        aria-label="Toggle API token visibility"
                      >
                        {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                        {t.workerName}
                      </label>
                      <input
                        type="text"
                        value={workerName}
                        onChange={(e) => setWorkerName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs font-mono rounded-lg bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                        {t.d1Name}
                      </label>
                      <input
                        type="text"
                        value={d1Name}
                        onChange={(e) => setD1Name(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs font-mono rounded-lg bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                        {t.apiRoute}
                      </label>
                      <input
                        type="text"
                        value={apiRoute}
                        onChange={(e) => setApiRoute(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs font-mono rounded-lg bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                        {t.masterKey}
                      </label>
                      <input
                        type="text"
                        value={masterKey}
                        onChange={(e) => setMasterKey(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs font-mono rounded-lg bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                      {t.camouflage}
                    </label>
                    <input
                      type="text"
                      value={camouflage}
                      onChange={(e) => setCamouflage(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs font-mono rounded-lg bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                      Worker Format
                    </label>
                    <select
                      value={workerFormat}
                      onChange={(e) => setWorkerFormat(e.target.value as 'encoded' | 'normal')}
                      className="w-full px-3.5 py-2.5 text-xs font-mono rounded-lg bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                    >
                      <option value="encoded">worker.encoded.js (XOR/Base64 Obfuscated)</option>
                      <option value="normal">worker.js (Standard Source)</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    type="button"
                    onClick={verifyCredentials}
                    className="flex-1 px-4 py-2.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#18202e] dark:hover:bg-[#1f293b] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
                  >
                    {t.verifyBtn}
                  </button>
                  <button
                    type="button"
                    disabled={isDeploying}
                    onClick={startDeployment}
                    className="flex-1 px-4 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white transition-colors whitespace-nowrap"
                  >
                    {isDeploying ? 'Deploying...' : t.deployBtn}
                  </button>
                </div>
              </div>

              {/* Right Log & Root Assets */}
              <div className="lg:col-span-6 space-y-5">
                <div className="rounded-[14px] bg-white dark:bg-[#121721] border border-slate-200 dark:border-white/10 p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                    <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                      {t.logTitle}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setLogs(['Log cleared.'])}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                    >
                      {t.clearLogs}
                    </button>
                  </div>

                  <div className="rounded-lg bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10 p-4 h-64 overflow-y-auto font-mono text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
                    {logs.map((line, i) => (
                      <div key={i} className="leading-relaxed">
                        {line}
                      </div>
                    ))}
                  </div>

                  {deployResult && (
                    <div className="rounded-lg p-4 border border-blue-500/30 bg-blue-500/10 text-xs space-y-1.5">
                      <div className="font-semibold text-slate-900 dark:text-white">Deployment Complete</div>
                      <div>
                        Dashboard:{' '}
                        <a href={deployResult.dashUrl} target="_blank" rel="noopener noreferrer" className="font-mono underline">
                          {deployResult.dashUrl}
                        </a>
                      </div>
                      <div>
                        Subscription:{' '}
                        <a href={deployResult.subUrl} target="_blank" rel="noopener noreferrer" className="font-mono underline">
                          {deployResult.subUrl}
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                {/* Root Repository Artifacts */}
                <div className="rounded-[14px] bg-white dark:bg-[#121721] border border-slate-200 dark:border-white/10 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                      Root GitHub Pages & Worker Files
                    </h3>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400">Root /</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                    {[
                      ['worker.encoded.js', './worker.encoded.js'],
                      ['worker.js', './worker.js'],
                      ['dashboard.html', './dashboard.html'],
                      ['subscription.html', './subscription.html'],
                      ['portal.html', './portal.html'],
                      ['wrangler.toml', './wrangler.toml'],
                    ].map(([name, href]) => (
                      <a
                        key={name}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10 hover:border-blue-500/50 transition-colors font-mono text-slate-800 dark:text-slate-200"
                      >
                        <span className="truncate">{name}</span>
                        <ExternalLink className="w-3 h-3 shrink-0 opacity-60" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: EASE_EXPO }}
              className="space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                    {t.dashPreviewTitle}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{t.dashPreviewDesc}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => setDashMode('sandbox')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        dashMode === 'sandbox'
                          ? 'bg-white dark:bg-[#18202e] text-slate-900 dark:text-white'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Interactive Explorer
                    </button>
                    <button
                      type="button"
                      onClick={() => setDashMode('frame')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        dashMode === 'frame'
                          ? 'bg-white dark:bg-[#18202e] text-slate-900 dark:text-white'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Live dashboard.html
                    </button>
                  </div>

                  {dashMode === 'frame' && (
                    <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                      <button
                        type="button"
                        onClick={() => setDashViewport('desktop')}
                        className={`p-1.5 rounded-md ${dashViewport === 'desktop' ? 'bg-white dark:bg-[#18202e]' : ''}`}
                        aria-label="Desktop viewport"
                      >
                        <Monitor className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDashViewport('mobile')}
                        className={`p-1.5 rounded-md ${dashViewport === 'mobile' ? 'bg-white dark:bg-[#18202e]' : ''}`}
                        aria-label="Mobile viewport"
                      >
                        <Smartphone className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <a
                    href="./dashboard.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap"
                  >
                    <span>Open Standalone</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {dashMode === 'frame' ? (
                <div className="rounded-[14px] border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121721] p-3 flex justify-center">
                  <iframe
                    src="./dashboard.html"
                    title="Magnus Dashboard Live View"
                    className={`rounded-lg border border-slate-200 dark:border-white/10 h-[680px] transition-all duration-300 ${
                      dashViewport === 'mobile' ? 'w-[390px]' : 'w-full'
                    }`}
                  />
                </div>
              ) : (
                <div className="rounded-[14px] border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121721] overflow-hidden grid grid-cols-1 md:grid-cols-12">
                  {/* Sandbox Sidebar */}
                  <aside className="md:col-span-3 border-b md:border-b-0 md:border-e border-slate-200 dark:border-white/10 p-4 space-y-2">
                    <div className="px-3 pb-3 mb-2 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
                      <span className="font-display font-bold text-base text-slate-900 dark:text-white">Magnus</span>
                      <span className="font-mono text-[11px] text-slate-500">v3.1.0</span>
                    </div>
                    {(
                      [
                        ['overview', 'Overview'],
                        ['info', 'Endpoints & Backups'],
                        ['network', 'Network & Metrics'],
                        ['settings', 'System Settings'],
                        ['advanced', 'Advanced Core'],
                        ['logs', 'Telemetry Logs'],
                        ['users', 'Subscribers (Users)'],
                        ['help', 'Help & Changelog'],
                      ] as [DashSandboxTab, string][]
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSandboxTab(id)}
                        className={`w-full text-start px-3 py-2 text-xs font-semibold rounded-lg transition-colors ${
                          sandboxTab === id
                            ? 'bg-blue-600/10 text-blue-600 dark:text-blue-400'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </aside>

                  {/* Sandbox Content */}
                  <div className="md:col-span-9 p-6 space-y-6">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 tabular-nums">
                      <div className="p-4 rounded-xl bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10">
                        <div className="text-[11px] text-slate-500 font-semibold">Total Users</div>
                        <div className="text-xl font-bold font-mono mt-1">18</div>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10">
                        <div className="text-[11px] text-slate-500 font-semibold">Active / Paused</div>
                        <div className="text-xl font-bold font-mono mt-1">16 / 2</div>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10">
                        <div className="text-[11px] text-slate-500 font-semibold">Total Traffic</div>
                        <div className="text-xl font-bold font-mono mt-1">142.8 GB</div>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10">
                        <div className="text-[11px] text-slate-500 font-semibold">Today Requests</div>
                        <div className="text-xl font-bold font-mono mt-1">14,920</div>
                      </div>
                    </div>

                    <div className="p-5 rounded-xl bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white capitalize">
                          Module: {sandboxTab}
                        </h3>
                        <span className="text-xs font-mono text-slate-500">100% Feature Parity</span>
                      </div>
                      {sandboxTab === 'overview' && (
                        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          Real-time traffic totals, active WebSocket connections, quick user creation, config JSON export, and recent access activity stream.
                        </p>
                      )}
                      {sandboxTab === 'info' && (
                        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          Auto-generated VLESS, Trojan, Clash, and Sing-box subscription endpoints, QR codes, linked remote panels, and backup import/export.
                        </p>
                      )}
                      {sandboxTab === 'network' && (
                        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          Edge Colo & location telemetry, live TCP/HTTP ping tester, and per-user bandwidth charts.
                        </p>
                      )}
                      {sandboxTab === 'settings' && (
                        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          Master Key, Secret API Route, Camouflage site, Telegram Bot Token & Admin Chat ID, Cloudflare auto-updater, XOR obfuscator, API Keys, and Panic Rotation.
                        </p>
                      )}
                      {sandboxTab === 'advanced' && (
                        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          Clean IPs + Smart IP Resolver, TLS Fingerprint, DoH Resolver, Proxy/Relay IPs, NAT64 prefixes, Custom Direct Routing, Upstream VLESS chaining, TFO, and ECH.
                        </p>
                      )}
                      {sandboxTab === 'logs' && (
                        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          Filterable worker audit logs, authorization events, and relay health warnings stored in D1.
                        </p>
                      )}
                      {sandboxTab === 'users' && (
                        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          Full multi-user CRUD with Total GB & Daily GB quotas, expiry days, concurrent connection limits, pause/resume, per-user Clean IPs/Nodes, and Fragmentation builder.
                        </p>
                      )}
                      {sandboxTab === 'help' && (
                        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          Searchable bilingual EN/FA FAQ, troubleshooting guide, and version changelog modal.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'subscription' && (
            <motion.div
              key="subscription"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: EASE_EXPO }}
              className="space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                    {t.subPreviewTitle}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{t.subPreviewDesc}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => setSubMode('interactive')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        subMode === 'interactive'
                          ? 'bg-white dark:bg-[#18202e] text-slate-900 dark:text-white'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Interactive Simulator
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubMode('frame')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        subMode === 'frame'
                          ? 'bg-white dark:bg-[#18202e] text-slate-900 dark:text-white'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Live subscription.html
                    </button>
                  </div>

                  <a
                    href="./subscription.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap"
                  >
                    <span>Open Standalone</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {subMode === 'frame' ? (
                <div className="rounded-[14px] border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121721] p-3">
                  <iframe
                    src="./subscription.html"
                    title="Magnus Subscription Standalone View"
                    className="w-full h-[680px] rounded-lg border border-slate-200 dark:border-white/10"
                  />
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Simulator Controls */}
                  <div className="rounded-[14px] bg-white dark:bg-[#121721] border border-slate-200 dark:border-white/10 p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-600 dark:text-slate-400">Simulate State:</span>
                      {(['active', 'paused', 'expired', 'limit', 'dailyLimit'] as SubStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setSubStatus(st)}
                          className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                            subStatus === st
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 dark:bg-[#18202e] text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {lang === 'fa' ? statusMeta[st].labelFa : statusMeta[st].labelEn}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 font-mono">
                        <span>Total GB:</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={0.5}
                          value={subTotalUsed}
                          onChange={(e) => setSubTotalUsed(Number(e.target.value))}
                          className="w-24 accent-blue-600"
                        />
                      </label>
                      <label className="flex items-center gap-2 font-mono">
                        <span>Daily GB:</span>
                        <input
                          type="range"
                          min={0}
                          max={10}
                          step={0.2}
                          value={subDailyUsed}
                          onChange={(e) => setSubDailyUsed(Number(e.target.value))}
                          className="w-20 accent-blue-600"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Subscription Preview Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-4 space-y-5">
                      <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, ease: EASE_EXPO }}
                        className="rounded-[14px] bg-white dark:bg-[#121721] border border-slate-200 dark:border-white/10 p-5 space-y-3"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-500">Account</span>
                          <span className={`font-mono font-bold ${statusMeta[subStatus].colorClass}`}>
                            {lang === 'fa' ? statusMeta[subStatus].labelFa : statusMeta[subStatus].labelEn}
                          </span>
                        </div>
                        <div className="font-display text-2xl font-bold text-slate-900 dark:text-white">Alex</div>
                        <div className="text-xs font-mono text-slate-500 tabular-nums">
                          Expires: 2027-06-15 · ID: 4a8f-92c1
                        </div>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, delay: 0.05, ease: EASE_EXPO }}
                        className="rounded-[14px] bg-white dark:bg-[#121721] border border-slate-200 dark:border-white/10 p-5 space-y-4"
                      >
                        <div>
                          <div className="flex justify-between text-xs mb-1.5">
                            <span className="font-semibold text-slate-500">Total Usage</span>
                            <span className="font-mono tabular-nums font-semibold">
                              {subTotalUsed.toFixed(1)} / {subTotalLimit} GB
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-[#18202e] overflow-hidden">
                            <motion.div
                              animate={{ width: `${totalPct}%` }}
                              transition={{ duration: 0.4, ease: EASE_EXPO }}
                              className="h-full bg-blue-600 rounded-full"
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-xs mb-1.5">
                            <span className="font-semibold text-slate-500">Daily Usage</span>
                            <span className="font-mono tabular-nums font-semibold">
                              {subDailyUsed.toFixed(1)} / {subDailyLimit} GB
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-[#18202e] overflow-hidden">
                            <motion.div
                              animate={{ width: `${dailyPct}%` }}
                              transition={{ duration: 0.4, ease: EASE_EXPO }}
                              className="h-full bg-amber-500 rounded-full"
                            />
                          </div>
                        </div>
                      </motion.div>

                      {/* Support Card */}
                      <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, delay: 0.1, ease: EASE_EXPO }}
                        className="rounded-[14px] bg-white dark:bg-[#121721] border border-slate-200 dark:border-white/10 p-5 space-y-3"
                      >
                        <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                          Support & Help
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          Direct Telegram support for configuration and account assistance.
                        </p>
                        <a
                          href="https://t.me/KhodePICKO"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors font-mono"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>support: t.me/KhodePICKO</span>
                        </a>
                      </motion.div>
                    </div>

                    <div className="lg:col-span-8 space-y-5">
                      {/* Universal Link */}
                      <div className="rounded-[14px] bg-white dark:bg-[#121721] border border-slate-200 dark:border-white/10 p-6 space-y-3">
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          Universal Auto-Detecting Link
                        </h3>
                        <div className="flex flex-col sm:flex-row gap-2.5">
                          <input
                            type="text"
                            readOnly
                            value={sampleSubBase}
                            className="flex-1 px-3.5 py-2.5 text-xs font-mono rounded-lg bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200"
                          />
                          <div className="flex gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => copyText(sampleSubBase)}
                              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setQrModalUrl(sampleSubBase)}
                              className="inline-flex items-center justify-center px-3 py-2.5 rounded-lg bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10"
                              aria-label="Show QR Code"
                            >
                              <QrCode className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Format Endpoints */}
                      <div className="rounded-[14px] bg-white dark:bg-[#121721] border border-slate-200 dark:border-white/10 p-6 space-y-3">
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          Explicit Format Endpoints
                        </h3>
                        <div className="divide-y divide-slate-200 dark:divide-white/10">
                          {[
                            ['Raw URI List', `${sampleSubBase}&flag=raw`],
                            ['Base64 Bundle', `${sampleSubBase}&flag=base64`],
                            ['Sing-box', `${sampleSubBase}&flag=singbox`],
                            ['Clash Meta', `${sampleSubBase}&flag=clash`],
                            ['v2rayN JSON', `${sampleSubBase}&flag=vjson`],
                          ].map(([label, url]) => (
                            <div key={label} className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center gap-3">
                              <span className="sm:w-32 text-xs font-semibold shrink-0">{label}</span>
                              <div className="flex flex-1 items-center gap-2 min-w-0">
                                <input
                                  type="text"
                                  readOnly
                                  value={url}
                                  className="flex-1 min-w-0 px-3 py-1.5 text-xs font-mono rounded-lg bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10"
                                />
                                <button
                                  type="button"
                                  onClick={() => copyText(url)}
                                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10 whitespace-nowrap"
                                >
                                  Copy
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setQrModalUrl(url)}
                                  className="p-1.5 rounded-lg bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10"
                                  aria-label={`Show QR for ${label}`}
                                >
                                  <QrCode className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* One-Click Client Imports */}
                      <div className="rounded-[14px] bg-white dark:bg-[#121721] border border-slate-200 dark:border-white/10 p-6 space-y-3">
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          One-Click Client Import
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                          {[
                            ['v2rayNG', 'Android', `v2rayng://install-sub?url=${encodeURIComponent(sampleSubBase + '&flag=base64')}&name=Alex`],
                            ['v2rayN', 'Windows', `v2rayn://install-sub?url=${encodeURIComponent(sampleSubBase)}&name=Alex`],
                            ['Shadowrocket', 'iOS', `shadowrocket://add/sub://${btoa(sampleSubBase)}?title=Alex`],
                            ['Streisand', 'iOS / macOS', `streisand://import/${sampleSubBase}`],
                          ].map(([app, os, href]) => (
                            <a
                              key={app}
                              href={href}
                              className="p-3 rounded-xl bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10 hover:border-blue-500 transition-colors text-center"
                            >
                              <div className="font-display font-bold">{app}</div>
                              <div className="text-[11px] text-slate-500 mt-0.5">{os}</div>
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'docs' && (
            <motion.div
              key="docs"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: EASE_EXPO }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="rounded-[14px] bg-white dark:bg-[#121721] border border-slate-200 dark:border-white/10 p-6 space-y-2">
                  <Layers className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <h3 className="font-display text-sm font-bold">VLESS & Trojan Edge Engine</h3>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    Low-latency WebSocket streaming inside worker.js with NAT64 conversion, custom DoH DNS, and smart relay health checks.
                  </p>
                </div>
                <div className="rounded-[14px] bg-white dark:bg-[#121721] border border-slate-200 dark:border-white/10 p-6 space-y-2">
                  <HardDrive className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <h3 className="font-display text-sm font-bold">D1 Multi-User Persistence</h3>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    Stores subscribers, total & daily GB quotas, expiry timestamps, API keys, and audit logs inside Cloudflare D1 (IOT_DB).
                  </p>
                </div>
                <div className="rounded-[14px] bg-white dark:bg-[#121721] border border-slate-200 dark:border-white/10 p-6 space-y-2">
                  <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <h3 className="font-display text-sm font-bold">Root GitHub Pages Ready</h3>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    All deployment files (worker.js, index.html, portal.html, dashboard.html, subscription.html) live directly at root without nested subfolders.
                  </p>
                </div>
              </div>

              {/* FAQ Accordion */}
              <div className="rounded-[14px] bg-white dark:bg-[#121721] border border-slate-200 dark:border-white/10 p-6 space-y-3">
                <h2 className="font-display text-base font-bold pb-2 border-b border-slate-200 dark:border-white/10">
                  {t.docsTitle}
                </h2>
                {[
                  [
                    'How do I deploy Magnus via GitHub Pages or Cloudflare Workers?',
                    'Push the repository root directly to GitHub. GitHub Pages serves index.html/portal.html from root, and Cloudflare Workers runs worker.js with wrangler.toml bound to magnus-db.',
                  ],
                  [
                    'What is the default dashboard login key and route?',
                    'Open https://<your-worker>.workers.dev/sync/dash and sign in with the default master key "admin". Change both in Settings immediately.',
                  ],
                  [
                    'Where is Telegram support configured?',
                    'Every subscription page and documentation portal links directly to support: t.me/KhodePICKO.',
                  ],
                ].map(([q, a], idx) => (
                  <div key={q} className="border-b last:border-b-0 border-slate-200 dark:border-white/10 pb-3 last:pb-0">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 py-2 text-start text-xs font-semibold text-slate-900 dark:text-slate-100"
                    >
                      <span>{q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                          openFaq === idx ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {openFaq === idx && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.24, ease: EASE_EXPO }}
                          className="overflow-hidden"
                        >
                          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 pt-1 pb-2">{a}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>

              {/* CLI Commands */}
              <div className="rounded-[14px] bg-white dark:bg-[#121721] border border-slate-200 dark:border-white/10 p-6 space-y-3">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <h3 className="font-display text-sm font-bold">Wrangler CLI Quickstart</h3>
                </div>
                <pre className="p-4 rounded-lg bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10 text-xs font-mono overflow-x-auto text-slate-800 dark:text-slate-200">{`npx wrangler d1 create magnus-db
# Copy database_id into wrangler.toml
npx wrangler deploy`}</pre>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="border-t border-slate-200 dark:border-white/10 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            <span>Magnus Gateway v3.1.0</span>
            <span aria-hidden="true">·</span>
            <FileCode2 className="w-3.5 h-3.5" />
            <span>Cloudflare Workers & D1</span>
          </div>
          <a
            href="https://t.me/KhodePICKO"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono hover:underline text-slate-700 dark:text-slate-300"
          >
            support: t.me/KhodePICKO
          </a>
        </div>
      </footer>

      {/* QR Code Modal */}
      <AnimatePresence>
        {qrModalUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setQrModalUrl(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2, ease: EASE_EXPO }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-[14px] bg-white dark:bg-[#121721] border border-slate-200 dark:border-white/10 p-6 space-y-4"
            >
              <h3 className="font-display text-base font-bold text-center">Scan QR Code</h3>
              <div className="bg-white p-3 rounded-xl mx-auto w-fit">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(qrModalUrl)}`}
                  alt="Subscription QR Code"
                  className="w-48 h-48"
                />
              </div>
              <p className="text-[11px] font-mono break-all p-2.5 rounded-lg bg-slate-100 dark:bg-[#18202e] border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300">
                {qrModalUrl}
              </p>
              <button
                type="button"
                onClick={() => setQrModalUrl(null)}
                className="w-full py-2.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold flex items-center gap-2 shadow-lg"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
