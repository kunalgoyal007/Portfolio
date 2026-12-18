import Hero from './components/Hero'
import SelectedWork from './components/SelectedWork'
import Playground from './components/Playground'
import Experience from './components/Experience'
import Contact from './components/Contact'
import Multiplayer from './components/Multiplayer'
import styles from './App.module.css'

function App() {
  return (
    <div className={styles.wrapper}>
      <Hero />
      <SelectedWork />
      <Playground />
      <Experience />
      <Contact />
      <Multiplayer />
    </div>
  )
}

export default App
