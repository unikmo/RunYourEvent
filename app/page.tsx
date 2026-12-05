import { pageMetadata } from '@/lib/discovery'
import { ArrowRight, Clock3, ClipboardCheck, Users } from 'lucide-react'

export const metadata = pageMetadata({
  title: 'RunYourEvent | Social Days für Unternehmen im Sportverein',
  description: 'Ein Teameinsatz, der im Sportverein etwas bewegt. Plane einen Corporate Volunteering Day mit klarer Aufgabe, abgestimmtem Angebot und bestätigtem Engagement.',
  alternates: { canonical: '/' },
})

const projects = [
  ['Vereinsheim verschönern', 'Gemeinsam streichen, aufräumen und Räume wieder einladend machen.'],
  ['Vereinsgelände pflegen', 'Grünflächen, Außenbereiche und Treffpunkte für den Sport in Schuss bringen.'],
  ['Turniere unterstützen', 'Beim Aufbau und bei klar definierten Aufgaben rund um einen Veranstaltungstag helfen.'],
  ['Know-how teilen', 'Mit beruflichen Fähigkeiten bei konkreten Vereinsprojekten unterstützen.'],
]

export default function HomePage() {
  return <main className="overflow-hidden bg-[#f7f5ef]">
    <section className="border-b border-black/[0.06]">
      <div className="shell grid items-center gap-9 py-12 sm:py-16 lg:grid-cols-[1.15fr_.85fr]">
        <div>
          <p className="eyebrow">Corporate Volunteering · Sport vor Ort</p>
          <h1 className="page-title mt-5">Dein Team. Ein Tag.<br/><span className="text-[#9a741c]">Ein stärkerer Verein.</span></h1>
          <p className="lede mt-6">Raus aus dem Büro, rein ins Vereinsleben. Pack mit deinem Team bei einem konkreten Sportvereinsprojekt an. Wir stimmen Aufgabe, Ablauf und Angebot gemeinsam mit euch und dem Verein ab.</p>
          <div className="mt-8 flex flex-wrap gap-3"><a href="/corporate#enquire" className="btn-primary">Social Day anfragen <ArrowRight size={16} className="ml-2"/></a><a href="#projects" className="btn-secondary">Projektideen entdecken</a></div>
          <p className="mt-5 text-sm text-[#646f80]">Zum Start im Raum Köln, Bonn und Siegburg. Termine und Projekte nach Abstimmung.</p>
        </div>
        <aside className="rounded-2xl bg-[#0e1729] p-8 text-white">
          <p className="text-xs font-black uppercase tracking-widest text-[#e7c66f]">Teamwork mit sichtbarem Ergebnis</p>
          <h2 className="mt-4 text-3xl font-black tracking-tight">Was ihr gemeinsam schafft, bleibt vor Ort.</h2>
          <div className="mt-7 space-y-5 text-sm leading-6 text-white/80">
            <p className="flex items-center gap-3"><Clock3 size={20}/> Halb- oder ganztägige Einsätze bis zu acht Stunden</p>
            <p className="flex items-center gap-3"><Users size={20}/> Aufgaben passend zur Teamgröße</p>
            <p className="flex items-center gap-3"><ClipboardCheck size={20}/> Bestätigte Stunden und Projektbericht</p>
          </div>
        </aside>
      </div>
    </section>
    <section id="projects" className="section-pad bg-white"><div className="shell">
      <p className="eyebrow">Projektideen · keine verbindlichen Termine</p><h2 className="premium-section mt-4">Vier Wege, gemeinsam anzupacken.</h2>
      <div className="mt-9 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{projects.map(([title,copy])=><article key={title} className="border-t border-[#d5ad48] pt-5"><h3 className="text-xl font-black tracking-tight">{title}</h3><p className="mt-3 text-sm leading-7 text-[#667184]">{copy}</p></article>)}</div>
      <p className="mt-8 text-sm text-[#667184]">Wir klären vorab, welche Aufgaben sicher und sinnvoll durch euer Team übernommen werden können. Facharbeiten bleiben qualifizierten Personen vorbehalten.</p>
    </div></section>
    <section className="section-pad"><div className="shell"><p className="eyebrow">So läuft euer Social Day ab</p><h2 className="premium-section mt-4">Von der Idee zum gemeinsamen Einsatz.</h2>
      <div className="mt-9 grid gap-8 md:grid-cols-3">{[['01','Anfragen','Nenne Teamgröße, Region und Wunschtermin.'],['02','Abstimmen','Wir klären mit dem Verein Aufgaben, Betreuung, Material, Sicherheit und Preis. Erst dann entscheidet ihr.'],['03','Anpacken','Dein Team hilft vor Ort. Der Verein bestätigt die geleisteten Stunden für euren Projektbericht.']].map(([n,title,copy])=><article key={n} className="border-t border-black/10 pt-5"><p className="eyebrow">{n}</p><h3 className="mt-3 text-xl font-black">{title}</h3><p className="mt-3 text-sm leading-7 text-[#667184]">{copy}</p></article>)}</div>
      <a href="/corporate#enquire" className="btn-primary mt-8">Unverbindliches Angebot anfragen <ArrowRight size={16} className="ml-2"/></a>
    </div></section>
    <section className="section-pad bg-[#0e1729] text-white"><div className="shell grid gap-8 md:grid-cols-2">
      <article><p className="text-xs font-black uppercase tracking-widest text-[#e7c66f]">Für Sportvereine</p><h2 className="mt-4 text-2xl font-black">Ein Projekt, für das euch helfende Hände fehlen?</h2><p className="mt-4 leading-7 text-white/75">Meldet uns eine konkrete Aufgabe, die ein Unternehmensteam gemeinsam übernehmen könnte. Wir klären die Möglichkeiten, bevor ein Einsatz vereinbart wird.</p><a href="/contact" className="btn-signal mt-6">Vereinsprojekt vorschlagen</a></article>
      <article><p className="text-xs font-black uppercase tracking-widest text-[#e7c66f]">Für Sponsoren</p><h2 className="mt-4 text-2xl font-black">Auch ohne eigenes Team unterstützen.</h2><p className="mt-4 leading-7 text-white/75">Finanziere vereinbartes Engagement in Sportvereinen. Umfang, Budget und tatsächlich bestätigte Stunden werden getrennt dokumentiert.</p><a href="/sponsors" className="btn-signal mt-6">Sponsoring entdecken</a></article>
    </div></section>
  </main>
}
