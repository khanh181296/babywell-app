import { dailyPick } from './pick'

describe('dailyPick', () => {
  it('is stable within a meal and fits it', () => {
    const morning = new Date('2026-10-17T07:00:00')
    expect(dailyPick(morning)?.id).toBe(dailyPick(new Date('2026-10-17T08:30:00'))?.id)
    expect(dailyPick(morning)?.meals).toContain('breakfast')
  })
})
