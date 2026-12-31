import { EggToast, useEasterEgg } from './components/molecules/easter-egg'
import { Apps } from './components/organisms/apps'
import { Build } from './components/organisms/build'
import { Campuses } from './components/organisms/campuses'
import { Footer } from './components/organisms/footer'
import { Header } from './components/organisms/header'
import { Hero } from './components/organisms/hero'
import { Hosting } from './components/organisms/hosting'
import { Start } from './components/organisms/start'
import { Story } from './components/organisms/story'
import { Turn } from './components/organisms/turn'
import { I18nProvider } from './lib/i18n'

export function App() {
  const [egg, onLogo] = useEasterEgg()
  return (
    <I18nProvider>
      <div>
        <Header onLogo={onLogo} />
        <main id="main">
          <Hero />
          <Story />
          <Apps />
          <Campuses />
          <Turn />
          <div className="back"><Build /><Hosting /><Start /></div>
        </main>
      </div>
      <Footer />
      <EggToast shown={egg} />
    </I18nProvider>
  )
}
