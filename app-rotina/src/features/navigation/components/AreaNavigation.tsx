import { useLayoutEffect, useRef } from 'react'
import { areaFor, type Destination } from '../areas'

export function AreaNavigation({ current, onNavigate }: { current: Destination; onNavigate: (destination: Destination) => void }) {
  const area = areaFor(current)
  const items = useRef<HTMLDivElement>(null)

  // No celular a lista rola na horizontal; mantém o destino atual visível sem mover a página.
  useLayoutEffect(() => {
    const container = items.current
    if (!container) return
    function revealCurrent() {
      const active = container?.querySelector<HTMLElement>('[aria-current="page"]')
      if (!container || !active || container.scrollWidth <= container.clientWidth) return
      const start = active.offsetLeft - container.offsetLeft
      const end = start + active.offsetWidth
      if (start < container.scrollLeft || end > container.scrollLeft + container.clientWidth) container.scrollLeft = Math.max(0, start - 12)
    }
    revealCurrent()
    window.addEventListener('resize', revealCurrent)
    return () => window.removeEventListener('resize', revealCurrent)
  }, [current])

  if (!area) return null

  return <nav className="area-navigation" aria-label={`Navegação de ${area.label}`}>
    <span className="area-navigation-label">{area.label}</span>
    <div className="area-navigation-items" ref={items}>
      {area.destinations.map((item) => <button key={item.id} type="button" aria-current={current === item.id ? 'page' : undefined} onClick={() => onNavigate(item.id)}>{item.label}</button>)}
    </div>
  </nav>
}
