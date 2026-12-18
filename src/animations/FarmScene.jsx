import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import FarmSceneFallback from './FarmSceneFallback'

const FarmWorld = lazy(() => import('./FarmWorld'))

function canRenderFarm() {
  if (!window.WebGL2RenderingContext || navigator.connection?.saveData) return false
  if (navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2) return false
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2', { powerPreference: 'low-power' })
    context?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(context)
  } catch {
    return false
  }
}

const sky = [
  'radial-gradient(circle at 82% 17%, #fffbd8 0 6%, #fff6c6aa 6.3%, #ffefb900 17%)',
  'linear-gradient(165deg, #b1e2f4, #def2ed 27%, #fff4c8 49%, #abc74c 72%)',
].join(', ')

export default function FarmScene() {
  const container = useRef()
  const [animate, setAnimate] = useState(false)
  const [failed, setFailed] = useState(false)
  const [active, setActive] = useState(false)

  useEffect(() => {
    const staticMode = window.matchMedia('(prefers-reduced-motion: reduce), (max-width: 767px)')
    let supported
    let inView = true
    function checkVisibility() {
      const visible = inView && !document.hidden
      setActive(visible)
      if (staticMode.matches) setAnimate(false)
      else if (visible) {
        supported ??= canRenderFarm()
        setAnimate(supported)
      }
    }
    const observer = window.IntersectionObserver && new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      checkVisibility()
    })
    observer?.observe(container.current)
    staticMode.addEventListener('change', checkVisibility)
    document.addEventListener('visibilitychange', checkVisibility)
    checkVisibility()
    return () => {
      observer?.disconnect()
      staticMode.removeEventListener('change', checkVisibility)
      document.removeEventListener('visibilitychange', checkVisibility)
    }
  }, [])

  return (
    <div
      ref={container}
      aria-hidden="true"
      style={{ position:'relative', width:'100%', height:'100%', overflow:'hidden', background:sky }}
    >
      {animate && !failed ? (
        <Suspense fallback={<FarmSceneFallback />}>
          <FarmWorld active={active} onFailure={() => setFailed(true)} />
        </Suspense>
      ) : <FarmSceneFallback />}
    </div>
  )
}
