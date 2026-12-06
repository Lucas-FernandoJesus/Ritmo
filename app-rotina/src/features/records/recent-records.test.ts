import { describe, expect, it } from 'vitest'
import { recentRecords } from './recent-records'

describe('registros recentes', () => {
  it('mostra os registros mais recentes mesmo quando as chaves estão fora de ordem', () => {
    const records = [
      { id: 'z', createdAt: '2026-09-22T18:00:00.000Z' },
      { id: 'a', createdAt: '2026-09-24T18:00:00.000Z' },
      { id: 'm', createdAt: '2026-09-23T18:00:00.000Z' },
    ]
    expect(recentRecords(records, 2).map((item) => item.id)).toEqual(['a', 'm'])
    expect(records.map((item) => item.id)).toEqual(['z', 'a', 'm'])
  })
})
