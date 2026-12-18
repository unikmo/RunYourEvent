export default function SiteFooter() {
  return (
    <footer className="bg-[#0e1729] text-white">
      <div className="shell py-8 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-[1.35fr_.8fr_.8fr]">
          <div>
            <a href="/" className="inline-flex items-center gap-3" aria-label="RunYourEvent – Startseite"><span className="h-[2px] w-5 bg-[#d5ad48]" aria-hidden="true" /><span className="text-lg font-black tracking-[-0.04em]">RunYourEvent</span></a>
            <p className="mt-5 max-w-sm text-sm leading-6 text-white/70">Corporate Social Days für Sportvereine: Gemeinsam anpacken, konkrete Projekte umsetzen und Engagement dokumentieren.</p>
            <p className="mt-6 max-w-sm text-xl font-black leading-7 tracking-[-0.03em] text-white/90">Dein Team. Ein Tag.<br/>Ein stärkerer Verein.</p>
            <p className="mt-6 text-xs text-white/70">Ein Angebot von PlanetHike OÜ.</p>
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-white/70">Social Days &amp; Engagement</p>
            <nav className="mt-5 space-y-3 text-sm font-semibold text-white/70">
              <a className="block hover:text-white" href="/corporate">Social Days für Unternehmen</a>
              <a className="block hover:text-white" href="/pricing">Preise</a>
              <a className="block hover:text-white" href="/contact">Vereinsprojekt vorschlagen</a>
              <a className="block hover:text-white" href="/sponsors">Sponsoring</a>
              <a className="block hover:text-white" href="/access">Anmelden</a>
              <a className="block hover:text-white" href="/club">Mein Vereinsbereich</a>
              <a className="block hover:text-white" href="/volunteer">Mein Engagementpass</a>
              <a className="block hover:text-white" href="/activities">Weitere freiwillige Einsätze</a>
              <a className="block hover:text-white" href="/recognition">Anerkennung</a>
            </nav>
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-white/70">Unternehmen</p>
            <nav className="mt-5 space-y-3 text-sm font-semibold text-white/70">
              <a className="block hover:text-white" href="/guides">Tipps für dein Engagement</a>
              <a className="block hover:text-white" href="/faq">Häufige Fragen</a>
              <a className="block hover:text-white" href="/about">Über uns</a>
              <a className="block hover:text-white" href="/contact">Kontakt</a>
              <a className="block hover:text-white" href="/privacy">Datenschutz</a>
              <a className="block hover:text-white" href="/terms">Nutzungsbedingungen</a>
              <a className="block hover:text-white" href="/imprint">Impressum</a>
            </nav>
          </div>
        </div>
        <div className="mt-8 border-t border-white/10 pt-6 text-xs text-white/70">© {new Date().getFullYear()} RunYourEvent · PlanetHike OÜ · Freiwilliges Engagement im Sport.</div>
      </div>
    </footer>
  )
}
