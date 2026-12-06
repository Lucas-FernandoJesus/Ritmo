export function recentRecords<T extends { createdAt: string }>(records: readonly T[], limit: number): T[] {
  return [...records].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, limit)
}
