import { describe, expect, it } from 'vitest'
import { areaFor, areas, financeAreaFor, financeDestinations, settingsDestination } from './areas'

describe('mapa de navegação', () => {
  it('lista cada destino uma única vez, com Ajustes fora dos grupos', () => {
    const ids = areas.flatMap((area) => area.destinations.map((item) => item.id))
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).not.toContain(settingsDestination.id)
  })

  it('ordena os grupos do uso diário ao avançado', () => {
    expect(areas.map((area) => area.label)).toEqual(['Dia a dia', 'Acompanhar', 'Planejar', 'Avançado'])
    expect(areaFor('hoje')?.label).toBe('Dia a dia')
  })

  it('associa cada parte do Financeiro a um destino do menu e volta ao mesmo destino', () => {
    for (const [area, destination] of Object.entries(financeDestinations)) {
      expect(areaFor(destination)).toBeDefined()
      expect(financeAreaFor(destination)).toBe(area)
    }
    expect(financeAreaFor('hoje')).toBeNull()
  })
})
