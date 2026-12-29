import { createRoot } from 'react-dom/client'
import { links } from './catalog'
import { useEngine } from './runtime'
import { prepareScene } from './gl'
import { Store } from './shop'
import { Header, Intro, Hero, Footer } from './house'
import { Moods, Looks, Muse, Collection, Films } from './collection'
import { Rack, Bridal, Loom, Ribbon } from './craft'

const scenes = [Hero, Moods, Looks, Muse, Collection, Rack, Films, Bridal, Loom, Footer]
const darkScenes = new Set([Hero, Muse, Bridal, Footer])
function App() {
  useEngine(prepareScene)
  return (
    <Store>
      <Header />
      <main>
        {scenes.map((Scene, n) => (
          <section
            key={links[n]}
            id={'s' + n}
            tabIndex={-1}
            aria-label={links[n]}
            data-dark={darkScenes.has(Scene) || undefined}
          >
            <Scene />
          </section>
        ))}
      </main>
      <div className="hill-reveal" aria-hidden="true" hidden>
        <div />
      </div>
      <Ribbon />
      <Intro />
    </Store>
  )
}
createRoot(document.getElementById('root')).render(<App />)
