import { StrictMode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import '@fontsource/ibm-plex-sans/latin-400.css'
import '@fontsource/ibm-plex-sans/latin-500.css'
import '@fontsource/ibm-plex-sans/latin-600.css'
import '@fontsource/ibm-plex-sans/latin-700.css'
import '@fontsource/ibm-plex-sans/latin-ext-400.css'
import '@fontsource/ibm-plex-sans/latin-ext-500.css'
import '@fontsource/ibm-plex-sans/latin-ext-600.css'
import '@fontsource/ibm-plex-sans/latin-ext-700.css'
import './index.css'
import { EmiCalculator } from './features/emi/EmiCalculator.tsx'

const TAG = 'samadhaan-emi-calculator'

class SamadhaanEmiCalculatorElement extends HTMLElement {
  #root: Root | null = null

  connectedCallback() {
    if (this.#root) return
    this.#root = createRoot(this)
    this.#root.render(
      <StrictMode>
        <EmiCalculator />
      </StrictMode>,
    )
  }

  disconnectedCallback() {
    this.#root?.unmount()
    this.#root = null
  }
}

if (!customElements.get(TAG)) {
  customElements.define(TAG, SamadhaanEmiCalculatorElement)
}
