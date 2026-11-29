import React from 'react'
import ReactDOM from 'react-dom/client'
import '@/index.css'
// Registra os dados fictícios antes de qualquer tela pedir dados.
import './data/seed'
import { setDemoExitHandler } from './lib/authStore'
import { restartDemo } from './ui/demoActions'
import DemoApp from './DemoApp'

// "Sair" no menu da demo reinicia os dados e volta ao início da demonstração.
setDemoExitHandler(restartDemo)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <DemoApp />
  </React.StrictMode>
)
