import { useState, useEffect } from 'react'
import { Menu, X } from 'lucide-react'
import renewLogo from './assets/renew-logo-v2.png'
import renewTagline from './assets/renew-tagline.png'

const LINKS = [
  { href: "#about", label: "About" },
  { href: "#products", label: "Products" },
  { href: "#testimonials", label: "Testimonials" },
  { href: "#contact", label: "Contact" },
];

function formatPhilippineTime() {
  return new Intl.DateTimeFormat('en-PH', {
    timeZone: 'Asia/Manila',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(new Date());
}

function Header(){
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [phTime, setPhTime] = useState(formatPhilippineTime);

  useEffect(() => {
    function onScroll(){ setScrolled(window.scrollY > 12); }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setPhTime(formatPhilippineTime());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className={`sticky top-0 z-20 bg-brand-cream text-brand-ink transition-shadow ${scrolled ? "shadow-lg shadow-black/10" : ""}`}>
      <div className="w-full flex items-center justify-between gap-3 px-3 sm:px-6 lg:px-8 py-1.5 relative z-10">
        
        {/* Logo and Tagline (left-aligned) */}
        <a href="#" className="flex items-center gap-2 sm:gap-3 shrink-0">
          <img src={renewLogo} alt="Renew Placenta Herbal Beauty Products" className="h-11 sm:h-16 md:h-20 lg:h-24 w-auto"/>
          <img src={renewTagline} alt="Refreshed & Renewed" className="h-7 sm:h-12 md:h-14 lg:h-16 w-auto"/>
        </a>

        {/* Desktop & Tablet Navigation + Philippine Time */}
        <div className="hidden md:flex flex-col items-end gap-1.5">
          <nav className="flex gap-6 text-sm font-semibold tracking-wide uppercase">
            {LINKS.map(l => (
              <a
                key={l.href}
                href={l.href}
                className="relative py-1 text-brand-ink/70 hover:text-brand-green transition-colors after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:h-[2px] after:w-0 after:bg-brand-red after:transition-all after:duration-300 hover:after:w-full"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <p className="text-[11px] lg:text-xs text-brand-ink/60 font-medium tabular-nums">
            Philippine Time: {phTime} (PHT)
          </p>
        </div>

        {/* Mobile / Tablet Hamburger Button */}
        <button
          className="md:hidden p-2 -mr-1 shrink-0"
          onClick={() => setMenuOpen(o => !o)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={24}/> : <Menu size={24}/>}
        </button>
      </div>

      {/* Mobile-only Philippine Time Strip */}
      <div className="md:hidden px-3 pb-1.5 text-center">
        <p className="text-[11px] text-brand-ink/65 font-medium tabular-nums">
          PH Time: {phTime} (PHT)
        </p>
      </div>

      <div className="h-1 bg-brand-red"></div>

      {/* Mobile / Tablet Dropdown Menu */}
      {menuOpen && (
        <nav className="md:hidden flex flex-col gap-1 px-4 pb-4 text-sm relative z-10">
          {LINKS.map(l => (
            <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="py-2 border-t border-brand-line opacity-80 hover:opacity-100">{l.label}</a>
          ))}
        </nav>
      )}
    </header>
  );
}

export default Header