import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import { useLanguage } from '../lib/useLanguage';
import { LANGUAGES } from '../lib/i18n';
import type { Lang } from '../lib/i18n';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { localizedPath, ROUTES } from '../lib/routes';
import { NavigationIcon } from './NavigationIcon';

export function Header() {
  const { lang, setLang } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [languageOpen, setLanguageOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const languageButtonRef = useRef<HTMLButtonElement>(null);
  const languagePanelRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const restoreFocusRef = useRef(false);

  const current = LANGUAGES.find((l: { code: Lang; label: string; flag: string; dir?: 'rtl' | undefined; }) => l.code === lang)! as { code: Lang; label: string; flag: string; dir?: 'rtl' | undefined; };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setLanguageOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (!languageOpen) return;
    const handleLanguageKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setLanguageOpen(false);
        languageButtonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleLanguageKeyDown);
    return () => document.removeEventListener('keydown', handleLanguageKeyDown);
  }, [languageOpen]);

  // Dil değiştiğinde URL'i güncelle
  const handleLanguageChange = (newLang: Lang) => {
    setLang(newLang);
    setLanguageOpen(false);

    const navigateToLanguagePath = (path: string) => {
      const state = location.state;
      if (typeof state !== 'object' || state === null || !('returnTo' in state) || typeof state.returnTo !== 'string') {
        navigate(path);
        return;
      }

      const returnTo = localizedPath(state.returnTo, newLang) ?? ROUTES.home[newLang];
      navigate(path, { state: { ...state, returnTo } });
    };
    navigateToLanguagePath(localizedPath(location.pathname, newLang) ?? ROUTES.home[newLang]);
  };

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    const root = document.getElementById('root');
    const previouslyInert = root ? (root as HTMLElement & { inert: boolean }).inert : false;
    const previousAriaHidden = root?.getAttribute('aria-hidden');
    document.body.style.overflow = 'hidden';
    if (root) {
      (root as HTMLElement & { inert: boolean }).inert = true;
      root.setAttribute('aria-hidden', 'true');
    }
    panelRef.current?.querySelector<HTMLElement>('a[href]')?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        restoreFocusRef.current = true;
        setMenuOpen(false);
      }
      if (event.key === 'Tab' && panelRef.current) {
        const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])',
        ));
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || !panelRef.current.contains(document.activeElement))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (root) {
        (root as HTMLElement & { inert: boolean }).inert = previouslyInert;
        if (previousAriaHidden == null) root.removeAttribute('aria-hidden');
        else root.setAttribute('aria-hidden', previousAriaHidden);
      }
      if (restoreFocusRef.current) {
        restoreFocusRef.current = false;
        menuButtonRef.current?.focus();
      }
    };
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const menuItems = [
    { label: lang === 'tr' ? 'Sedef Adası ve Tarihi' : 'Sedef Island and Its History', to: ROUTES.sedefada_tarihi[lang], icon: <NavigationIcon id="sedefada_tarihi" /> },
    { label: lang === 'tr' ? 'Güncel Gelişmeler' : 'Current Developments', to: ROUTES.guncel_gelismeler[lang], icon: <NavigationIcon id="guncel_gelismeler" /> },
    { label: lang === 'tr' ? 'Anılar' : 'Memories', to: ROUTES.anilar[lang], icon: <NavigationIcon id="anilar" /> },
    { label: lang === 'tr' ? 'Ekoloji' : 'Ecology', to: ROUTES.ekoloji[lang], icon: <NavigationIcon id="ekoloji" /> },
    { label: lang === 'tr' ? 'Videolar' : 'Videos', to: ROUTES.videolar[lang], icon: <NavigationIcon id="videolar" /> },
    { label: lang === 'tr' ? "Sedef Adası'nda Kış" : 'Winter on Sedef Island', to: ROUTES.kis_baskadir[lang], icon: <NavigationIcon id="kis_baskadir" /> },
    { label: lang === 'tr' ? 'Ulaşım ve Tarife' : 'Transportation and Timetable', to: ROUTES.ulasim_tarife[lang], icon: <NavigationIcon id="ulasim_tarife" /> },
    { label: lang === 'tr' ? 'Web ve Marmara Canlı Görüntüsü' : 'Web and Live Marmara View', to: ROUTES.web[lang], icon: <NavigationIcon id="web" /> },
    { label: lang === 'tr' ? 'Faydalı Telefonlar' : 'Useful Phone Numbers', to: ROUTES.iletisim_bilgileri[lang], icon: <NavigationIcon id="iletisim_bilgileri" /> },
    { label: lang === 'tr' ? 'Meteorolojik Tahmin' : 'Weather Forecast', to: ROUTES.meteorolojik_tahmin[lang], icon: <NavigationIcon id="meteorolojik_tahmin" /> },
    { label: lang === 'tr' ? 'Ulaşım ve Deniz Mesafeleri' : 'Transportation and Sea Distances', to: ROUTES.ulasim_deniz_mesafeleri[lang], icon: <NavigationIcon id="ulasim_deniz_mesafeleri" /> },
    { label: lang === 'tr' ? 'Ay Döngüsü & Tarım Rehberi' : 'Moon Cycle & Farming Guide', to: ROUTES.ay_dongusu_tarim[lang], icon: <NavigationIcon id="ay_dongusu_tarim" /> },
  ];

  return (
    <header className={`fixed top-0 left-0 right-0 h-[70px] bg-sedef-bg/85 backdrop-blur-lg border-b border-sedef-border ${menuOpen ? 'z-[70]' : 'z-50'} flex justify-between items-center px-3 md:px-10 transition-all duration-300`}>
      <a href={lang === 'en' ? '/en/' : '/'} className={`flex min-w-0 items-center gap-2 md:gap-3 no-underline text-sedef-primary ${menuOpen ? 'pointer-events-none' : ''}`}>
        <div
          className="w-[88px] h-[58px] md:w-[140px] overflow-hidden flex shrink-0 items-center justify-center"
          style={{ maskImage: 'linear-gradient(to right, transparent 0%, black 20%, black 80%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 20%, black 80%, transparent 100%)' }}
        >
          <img
            src="/sedef-adasi-marti.webp"
            alt={lang === 'tr' ? 'Martı' : 'Seagull'}
            className="w-[112px] h-[96px] md:w-[160px] md:h-[120px] object-contain"
            style={{ transform: 'scaleX(-1) rotate(-15deg)' }}
          />
        </div>
        <span className="truncate text-base md:text-xl font-outfit font-bold tracking-wide">sedefada.com</span>
      </a>

      <div className="flex shrink-0 items-center gap-2">
        <div
          ref={ref}
          className={`relative ${menuOpen ? 'pointer-events-none' : ''}`}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setLanguageOpen(false);
            }
          }}
        >
          <button
            ref={languageButtonRef}
            onClick={() => setLanguageOpen((open) => !open)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                setLanguageOpen(true);
                requestAnimationFrame(() => languagePanelRef.current?.querySelector<HTMLButtonElement>('button')?.focus());
              }
            }}
            className="flex h-11 items-center gap-1.5 px-2.5 md:px-3 rounded-full border border-sedef-border bg-sedef-bg/30 hover:border-sedef-accent/60 transition-all text-sm text-sedef-primary"
            aria-expanded={languageOpen}
            aria-controls="language-options"
          >
            <span>{current.flag}</span>
            <span className="hidden sm:inline text-xs font-medium">{current.label}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-sedef-secondary transition-transform duration-200 ${languageOpen ? 'rotate-180' : ''}`} />
          </button>

          {languageOpen && (
            <div id="language-options" ref={languagePanelRef} role="group" aria-label={lang === 'tr' ? 'Dil seçimi' : 'Language selection'} className="absolute right-0 mt-2 w-44 bg-sedef-card-bg border border-sedef-border rounded-xl shadow-2xl overflow-hidden z-50 animate-fade-in">
              {LANGUAGES.map((l: { code: Lang; label: string; flag: string; dir?: 'rtl' | undefined; }) => (
                <button
                  key={l.code}
                  aria-pressed={lang === l.code}
                  onClick={() => handleLanguageChange(l.code)}
                  onKeyDown={(event) => {
                    const buttons = Array.from(languagePanelRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? []);
                    const index = buttons.indexOf(event.currentTarget);
                    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                      event.preventDefault();
                      const offset = event.key === 'ArrowDown' ? 1 : -1;
                      buttons[(index + offset + buttons.length) % buttons.length]?.focus();
                    }
                  }}
                  className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${lang === l.code ? 'bg-sedef-accent/10 text-sedef-accent font-semibold' : 'text-sedef-primary hover:bg-sedef-border/20'}`}
                >
                  <span>{l.flag}</span><span>{l.label}</span>
                  {lang === l.code && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-sedef-accent" />}
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => {
            setLanguageOpen(false);
            if (menuOpen) restoreFocusRef.current = true;
            setMenuOpen((open) => !open);
          }}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-sedef-border text-sedef-primary transition-colors hover:border-sedef-accent hover:text-sedef-accent focus:outline-none focus:ring-2 focus:ring-sedef-accent"
          aria-label={menuOpen ? (lang === 'tr' ? 'Menüyü kapat' : 'Close menu') : (lang === 'tr' ? 'Menüyü aç' : 'Open menu')}
          aria-expanded={menuOpen}
          aria-controls="main-navigation-panel"
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {menuOpen && createPortal(
        <div className="fixed inset-0 z-[60]" role="presentation">
          <button type="button" tabIndex={-1} className="absolute inset-0 h-full w-full bg-black/[0.15] backdrop-blur-xs" onClick={() => { restoreFocusRef.current = true; setMenuOpen(false); }} aria-label={lang === 'tr' ? 'Menüyü kapat' : 'Close menu'} />
          <aside
            id="main-navigation-panel"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={lang === 'tr' ? 'Ana navigasyon' : 'Main navigation'}
            className="absolute bottom-0 right-3 top-[70px] flex w-[85vw] max-w-[420px] flex-col border-l border-sedef-border bg-sedef-bg shadow-2xl"
          >
            <div className="flex items-center justify-end border-b border-sedef-border/60 px-4 py-2">
              <button
                type="button"
                onClick={() => { restoreFocusRef.current = true; setMenuOpen(false); }}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-sedef-border text-sedef-primary transition-colors hover:border-sedef-accent hover:text-sedef-accent focus:outline-none focus:ring-2 focus:ring-sedef-accent"
                aria-label={lang === 'tr' ? 'Menüyü kapat' : 'Close menu'}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <nav className="min-h-0 flex-1 overflow-y-auto pl-8 pr-3 py-3 md:pl-12 md:pr-4" aria-label={lang === 'tr' ? 'Ana menü' : 'Main menu'}>
              <ul className="flex flex-col gap-0.5">
                {menuItems.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 rounded-xl px-4 py-1.5 text-sedef-primary transition-colors hover:bg-sedef-accent/10 hover:text-sedef-accent" aria-current={location.pathname === item.to ? 'page' : undefined}>
                      <span className="text-sedef-secondary [&_svg]:h-4 [&_svg]:w-4">{item.icon}</span>
                      <span className="text-xs md:text-[21px] font-medium leading-tight">{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>,
        document.body,
      )}
    </header>
  );
}