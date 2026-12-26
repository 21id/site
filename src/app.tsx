import { Apps } from './components/organisms/apps'
import { Developers } from './components/organisms/developers'
import { Features } from './components/organisms/features'
import { Footer } from './components/organisms/footer'
import { Header } from './components/organisms/header'
import { Hero } from './components/organisms/hero'
import { Phone } from './components/organisms/phone'
import { I18nProvider } from './lib/i18n'

export function App() {
  return (
    <I18nProvider>
      <Header />
      <main id="main">
        <Hero />
        <Features />
        <Phone />
        <Apps />
        <Developers />
      </main>
      <Footer />
    </I18nProvider>
  )
}
