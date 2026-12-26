import { EggToast, useEasterEgg } from './components/molecules/easter-egg'
import { Apps } from './components/organisms/apps'
import { Campuses } from './components/organisms/campuses'
import { Developers } from './components/organisms/developers'
import { Footer } from './components/organisms/footer'
import { Header } from './components/organisms/header'
import { Hero } from './components/organisms/hero'
import { Story } from './components/organisms/story'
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
          <Developers />
        </main>
      </div>
      <Footer />
      <EggToast shown={egg} />
    </I18nProvider>
  )
}
