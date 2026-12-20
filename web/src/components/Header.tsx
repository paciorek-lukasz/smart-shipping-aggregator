import { useState } from 'react'
import { chooseTheme, currentTheme, type Theme } from '../theme'
import { MoonIcon, PackageIcon, SunIcon } from './Icons'

export function Header() {
  const [theme, setTheme] = useState<Theme>(currentTheme)
  const next: Theme = theme === 'dark' ? 'light' : 'dark'

  function toggle() {
    chooseTheme(next)
    setTheme(next)
  }

  return (
    <header className="site-header">
      <a className="brand" href="/">
        <span className="brand-mark">
          <PackageIcon />
        </span>
        <span className="brand-name">Smart Shipping Aggregator</span>
      </a>
      <button type="button" className="icon-button" onClick={toggle} aria-label={`Switch to ${next} theme`}>
        {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
      </button>
    </header>
  )
}
