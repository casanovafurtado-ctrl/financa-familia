import { useEffect } from 'react'
import { APP_NAME, APP_TAGLINE } from '../constants'

export default function Splash({ onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2700); return () => clearTimeout(t) }, [onDone])

  return (
    <div className="full-page">
      <div className="mesh-bg" />
      <div className="splash-wrap">
        <div className="splash-logo" role="img" aria-label="No Controle">💰</div>
        <div style={{ textAlign:'center' }}>
          <div className="splash-name">{APP_NAME}</div>
          <div className="splash-tag" style={{ marginTop:8 }}>{APP_TAGLINE}</div>
        </div>
        <div className="splash-loader" aria-hidden>
          <div className="splash-dot" />
          <div className="splash-dot" />
          <div className="splash-dot" />
        </div>
      </div>
    </div>
  )
}
