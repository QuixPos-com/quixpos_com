/**
 * Matches Minecraft Java Edition's Christmas chest dates (Dec 24–26, local clock).
 */
export function isChristmasChestSeason(now = new Date()): boolean {
  const month = now.getMonth() // 0-indexed: 11 = December
  const day = now.getDate()
  return month === 11 && day >= 24 && day <= 26
}
