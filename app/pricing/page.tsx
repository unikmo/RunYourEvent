import { pageMetadata } from '@/lib/discovery'
import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'

export const metadata: Metadata = pageMetadata({
  title: { absolute: "RunYourEvent Preise | Corporate Social Days & Sponsoring" },
  description: "Individuelle Angebote für halb- und ganztägige Social Days in Sportvereinen. Sponsoring und weitere freiwillige Einsätze werden getrennt kalkuliert.",
  alternates: { canonical: '/pricing' },
})

export default function PricingPage() {
  return (
    <main className="bg-[#f7f5ef]">
      <section className="relative isolate overflow-hidden border-b border-black/[0.06]">

        <div className="shell relative py-8 text-center sm:py-12 lg:py-14">
          <p className="eyebrow">Preise</p>
          <h2 className="page-title mx-auto mt-7 max-w-5xl">Klare Preise.<br /><span className="text-[#9a741c]">Vorher wissen, was dazugehört.</span></h2>
          <p className="mx-auto mt-8 max-w-2xl text-lg leading-8 text-[#646f80]">Für einzelne freiwillige Einsätze, Sponsoring und Teameinsätze gelten unterschiedliche Preise. Bevor du zusagst, erfährst du, welche Leistungen enthalten sind und welche Steuern oder zusätzlichen Kosten anfallen.</p>
        </div>
      </section>

      <section className="section-pad bg-white"><div className="shell">
        <p className="eyebrow">Corporate Social Days</p><h2 className="premium-section mt-5">Ein passendes Angebot für dein Team.</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">{[['Halbtägiger Social Day','3–4 Stunden','Ein kompaktes Vereinsprojekt für euer Team.'],['Ganztägiger Social Day','Bis zu acht Stunden','Mehr Zeit für ein abgestimmtes Projekt mit klarer Aufgabe und Betreuung.']].map(([title,duration,copy])=><article key={title} className="panel p-8"><p className="eyebrow">{duration}</p><h3 className="mt-4 text-2xl font-black">{title}</h3><p className="mt-4 leading-7 text-[#667184]">{copy}</p><p className="mt-4 font-bold">Individuelles Angebot</p><a href="/corporate#enquire" className="btn-primary mt-6">Angebot anfragen <ArrowRight size={15}/></a></article>)}</div>
        <p className="mt-6 text-sm leading-7 text-[#667184]">Organisation, Material, Ausrüstung, Betreuung, Versicherung und gegebenenfalls Steuern werden vor der Buchung schriftlich abgestimmt.</p>
      </div></section>
      <section className="section-pad border-t border-black/[0.06]"><div className="shell grid gap-6 lg:grid-cols-2"><article className="panel p-8 sm:p-10"><p className="eyebrow">Durch Sponsoren finanzierte Einsätze</p><h3 className="mt-5 text-3xl font-black tracking-tight">Die Gebühr ist übernommen.<br/>Die Hilfe kommt im Verein an.</h3><p className="mt-5 text-base leading-8 text-[#667184]">Wähle ab 25 Stunden, die du unterstützen möchtest – auch über mehrere Vereine oder Einsätze hinweg. Vor der Rechnung vereinbaren wir Umfang, Preis, Zeitraum und den Umgang mit nicht geleisteten Stunden. Deine Anfrage allein finanziert noch keine Stunden. Das Angebot nennt die enthaltenen Gebühren und Kosten. Aus der Vermittlungsgebühr für Vereine ergibt sich kein Sponsoring-Stundenpreis.</p><a href="/sponsors" className="text-link mt-7">Mehr zum Sponsoring <ArrowRight size={15}/></a></article><article className="panel p-8 sm:p-10"><p className="eyebrow">Teameinsätze · bis zu acht Stunden</p><h3 className="mt-5 text-3xl font-black tracking-tight">Ein Angebot, das<br/>zu eurem Projekt passt.</h3><p className="mt-5 text-base leading-8 text-[#667184]">Für Teameinsätze erhältst du ein individuelles Angebot. Organisation, Material, Ausrüstung und weitere Kosten vereinbaren wir vorab. Die Vermittlungsgebühr von 10 € für einzelne freiwillige Einsätze ist kein Preis für einen ganzen Projekttag.</p><a href="/corporate" className="text-link mt-7">Teameinsatz planen <ArrowRight size={15}/></a></article></div></section>

      <section className="border-y border-black/[0.06] bg-[#eeeae0] py-10 sm:py-12">
        <div className="shell grid gap-6 lg:grid-cols-2">
          <div><p className="eyebrow">Freiwillige</p><h3 className="premium-section mt-5">Weitere freiwillige Einsätze.</h3><p className="mt-5 text-base leading-7 text-[#667184]">Für bestehende einzelne freiwillige Einsätze gelten weiterhin 10 € Vermittlungsgebühr pro bestätigter Person für den Verein oder zugeordneten Sponsor. Freiwillige nehmen kostenlos teil.</p></div>
          <div><p className="eyebrow">Versicherung &amp; Verantwortung</p><h3 className="premium-section mt-5">Der Verein bleibt verantwortlich.</h3><p className="mt-5 text-base leading-7 text-[#667184]">Der Verein bleibt für Betreuung, Schutz von Minderjährigen, geeignete Aufgaben, Sicherheit und erforderliche Versicherungen verantwortlich. Falls zusätzlicher Versicherungsschutz angeboten wird, siehst du Preis und Versicherungsbedingungen vor dem Abschluss.</p></div>
        </div>
      </section>
    </main>
  )
}
