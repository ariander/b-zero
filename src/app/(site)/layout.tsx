import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, DownloadSimple, FacebookLogo, YoutubeLogo } from '@phosphor-icons/react/dist/ssr'
import { Navigation } from '@/components/Navigation'
import { SiteFooterSwitcher } from '@/components/SiteFooter'

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const year = new Date().getFullYear()

  const webshopFooter = (
    <footer className="bg-neutral-900 text-neutral-400 py-8 mt-auto border-t border-neutral-800">
      <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-5 text-center sm:text-left">
          <Link href="/" className="shrink-0">
            <Image
              src="/B-ZERO-logo.svg"
              alt="B-Zero Racing Logo"
              width={120}
              height={32}
              className="h-4 w-auto opacity-80 hover:opacity-100 transition-opacity"
              unoptimized
            />
          </Link>
          <p className="text-neutral-400">
            © {year} B-Zero Norge AS · Org.nr: 938 933 537
          </p>
        </div>

        <div className="flex items-center gap-5 font-semibold text-neutral-300">
          <Link href="/webshop" className="hover:text-brand-red transition">
            Webshop
          </Link>
          <Link href="/kontakt" className="hover:text-brand-red transition">
            Kontakt
          </Link>
          <Link href="/" className="hover:text-brand-red transition">
            bzero.no
          </Link>
          <Link href="/studio" className="text-neutral-500 hover:text-neutral-300 font-medium transition">
            Sanity Login
          </Link>
        </div>
      </div>
    </footer>
  )

  const defaultFooter = (
    <footer className="bg-neutral-900 text-neutral-400 py-16 mt-auto border-t border-neutral-800">
      <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-4 gap-12 text-sm">
        <div className="md:col-span-2">
          <Link href="/">
            <Image
              src="/B-ZERO-logo.svg"
              alt="B-Zero Racing Logo"
              width={200}
              height={53}
              className="h-6 w-auto mb-6 opacity-80 hover:opacity-100 transition-opacity"
              unoptimized
            />
          </Link>
          <p className="max-w-sm text-neutral-500 leading-relaxed mb-8">
            Norges billigste og mest underholdende racing- og rallyklasse. Bygg en bil, still til start, og kjenn på ekte racingglede!
          </p>

          <div className="hidden md:block">
            <h3 className="text-white font-conthrax text-sm mb-4 uppercase tracking-wider">Verktøy</h3>
            <ul className="space-y-3 font-semibold">
              <li><Link href="/bilregister" className="hover:text-brand-red transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> Bilregister</Link></li>
              <li><Link href="/arskontrollorer" className="hover:text-brand-red transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> Finn Årskontrollør</Link></li>
              <li><Link href="/skjerm" className="hover:text-brand-red transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> Stand/Skjermvisning</Link></li>
              <li><Link href="/shims-kalkulator" className="hover:text-brand-red transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> Shims-kalkulator <span className="text-[10px] font-bold uppercase tracking-wide text-brand-red border border-brand-red/50 rounded px-1.5 py-0.5">Beta</span></Link></li>
              <li><Link href="/tiltrekkingsmomenter" className="hover:text-brand-red transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> Tiltrekkingsmomenter</Link></li>
              <li><Link href="/dekktrykk" className="hover:text-brand-red transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> Dekktrykk-logg <span className="text-[10px] font-bold uppercase tracking-wide text-brand-red border border-brand-red/50 rounded px-1.5 py-0.5">Beta</span></Link></li>
            </ul>
          </div>
        </div>

        <div>
          <h3 className="text-white font-conthrax text-lg mb-6 uppercase tracking-wider">Snarveier</h3>
          <ul className="space-y-4 font-semibold">
            <li><Link href="/kom-i-gang" className="hover:text-brand-red transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> Kom i gang</Link></li>
            <li><Link href="/byggeguide" className="hover:text-brand-red transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> Byggeguide</Link></li>
            <li><Link href="/leiebors" className="hover:text-brand-red transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> Prøv en B-Zero</Link></li>
            <li><Link href="/reglement" className="hover:text-brand-red transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> Teknisk Reglement</Link></li>
            <li><Link href="/baerekraft" className="hover:text-green-500 transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> Bærekraftig Racing</Link></li>
            <li><Link href="/sesonger" className="hover:text-brand-red transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> Terminliste</Link></li>
            <li><Link href="/sjaforer" className="hover:text-brand-red transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> Sjåfører &amp; Team</Link></li>
            <li><a href="https://rpcwebshop.no" target="_blank" rel="noreferrer" className="hover:text-brand-red transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> RPC Webshop</a></li>
            <li><a href="https://bzero.myspreadshop.no/" target="_blank" rel="noreferrer" className="hover:text-brand-red transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> B-Zero Merchandise</a></li>
          </ul>
        </div>

        <div>
          <h3 className="text-white font-conthrax text-lg mb-6 uppercase tracking-wider">Kontakt</h3>
          <p className="mb-4 text-neutral-200">
            Spørsmål om klassen eller regelverket?
          </p>
          <Link href="/kontakt" className="group mb-6 inline-flex items-center gap-2 font-semibold text-white hover:text-brand-red transition">
            <ArrowRight size={14} className="text-brand-red group-hover:translate-x-1 transition-transform" />
            Kontaktpersoner &amp; henvendelser
          </Link>
          <div className="flex flex-col gap-3 items-start">
            <a href="https://www.facebook.com/groups/bzermotorsport/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 bg-[#1877F2] hover:bg-[#1864c9] text-white font-bold py-2 px-4 rounded-lg transition-colors shadow-sm">
              <FacebookLogo size={20} weight="fill" />
              Følg oss på Facebook
            </a>
            <a href="https://www.youtube.com/@bzeroracing" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 bg-[#FF0000] hover:bg-[#cc0000] text-white font-bold py-2 px-4 rounded-lg transition-colors shadow-sm">
              <YoutubeLogo size={20} weight="fill" />
              Følg oss på YouTube
            </a>
          </div>

          <div className="mt-8 pt-6 border-t border-neutral-800">
            <a href="/b-zero-logo.zip" download className="group inline-flex items-center gap-3 border border-neutral-700 hover:border-brand-red bg-neutral-800/50 hover:bg-neutral-800 text-white font-bold py-2 px-4 rounded-lg transition-colors">
              <DownloadSimple size={20} weight="bold" className="text-brand-red group-hover:translate-y-0.5 transition-transform" />
              <span className="flex flex-col leading-tight">
                Last ned B-ZERO logo
              </span>
            </a>
          </div>
        </div>

        {/* Verktøy - Mobil (vises under Kontakt på små skjermer) */}
        <div className="md:hidden mt-4">
          <h3 className="text-white font-conthrax text-lg mb-6 uppercase tracking-wider">Verktøy</h3>
          <ul className="space-y-4 font-semibold">
            <li><Link href="/bilregister" className="hover:text-brand-red transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> Bilregister</Link></li>
            <li><Link href="/arskontrollorer" className="hover:text-brand-red transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> Finn Årskontrollør</Link></li>
            <li><Link href="/skjerm" className="hover:text-brand-red transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> Stand/Skjermvisning</Link></li>
            <li><Link href="/shims-kalkulator" className="hover:text-brand-red transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> Shims-kalkulator <span className="text-[10px] font-bold uppercase tracking-wide text-brand-red border border-brand-red/50 rounded px-1.5 py-0.5">Beta</span></Link></li>
            <li><Link href="/tiltrekkingsmomenter" className="hover:text-brand-red transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> Tiltrekkingsmomenter</Link></li>
            <li><Link href="/dekktrykk" className="hover:text-brand-red transition flex items-center gap-2"><ArrowRight size={14} className="text-neutral-600" /> Dekktrykk-logg <span className="text-[10px] font-bold uppercase tracking-wide text-brand-red border border-brand-red/50 rounded px-1.5 py-0.5">Beta</span></Link></li>
          </ul>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 mt-16 pt-8 border-t border-neutral-800 flex flex-col md:flex-row justify-between items-center text-xs text-neutral-400 font-medium">
        <p>© {year} B-Zero Norge AS · Org.nr: 938 933 537 · Med forbehold om feil.</p>
        <Link href="/studio" className="text-neutral-500 hover:text-neutral-300 transition mt-4 md:mt-0">Sanity Login</Link>
      </div>
    </footer>
  )

  return (
    <>
        <header className="bg-black text-white py-4 shadow-md sticky top-0 z-50 border-b-[10px] border-brand-red">
          <div className="max-w-6xl mx-auto px-6 flex justify-between items-center">
            <Link href="/" className="hover:opacity-80 transition-opacity">
              <Image
                src="/B-ZERO-logo.svg"
                alt="B-Zero Racing Logo"
                width={75}
                height={20}
                className="h-6 w-auto"
                unoptimized
              />
            </Link>
            <Navigation />
          </div>
        </header>
        <main className="flex-1">
          {children}
        </main>
        <SiteFooterSwitcher defaultFooter={defaultFooter} webshopFooter={webshopFooter} />
    </>
  )
}
