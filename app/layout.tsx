import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
import LegacyProductNotice from '@/components/LegacyProductNotice'
import './globals.css'
import StructuredData from '@/components/StructuredData'
import { siteUrl, isPreview } from '@/lib/discovery'

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' })

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "RunYourEvent | Corporate Social Days im Sportverein", template: '%s | RunYourEvent' },
  description: "Corporate Volunteering für Sportvereine: Teameinsätze mit konkreten Aufgaben, individuellem Angebot und bestätigtem Engagement.",
  applicationName: 'RunYourEvent',
  category: "Corporate Volunteering",
  keywords: ["Corporate Volunteering","Social Day Unternehmen","Sozialer Teamevent","Corporate Volunteering Sportverein","Social Day Köln Bonn","Mitarbeiterengagement"],
  alternates: { canonical: '/' },
  openGraph: { type:'website', locale:'de_DE', url:'/', siteName:'RunYourEvent', title:"RunYourEvent | Corporate Social Days im Sportverein", description:"Dein Team. Ein Tag. Ein stärkerer Verein." },
  twitter: { card:'summary', title:"RunYourEvent | Corporate Social Days im Sportverein", description:"Corporate Social Days mit konkreten Sportvereinsprojekten." },
  robots: { index:!isPreview, follow:!isPreview, googleBot:{index:!isPreview,follow:!isPreview,'max-image-preview':'large','max-snippet':-1,'max-video-preview':-1} },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="de"><body className={inter.className + ' min-h-screen'}><a className="skip-link" href="#main-content">Zum Inhalt springen</a><StructuredData data={{'@context':'https://schema.org','@graph':[{'@type':"Organisation",'@id':siteUrl+'/#organization',name:'RunYourEvent',url:siteUrl,parentOrganization:{'@type':"Organisation",name:'PlanetHike OÜ'}},{'@type':'WebSite','@id':siteUrl+'/#website',name:'RunYourEvent',url:siteUrl,publisher:{'@id':siteUrl+'/#organization'},inLanguage:'de'}]}}/><SiteHeader/><LegacyProductNotice/><div id="main-content">{children}</div><SiteFooter/></body></html>
}
