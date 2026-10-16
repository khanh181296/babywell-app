import { targetRotation } from './spin-wheel'

describe('targetRotation', () => {
  it('lands the slice center under the pointer', () => {
    for (const count of [6, 8]) {
      for (let index = 0; index < count; index++) {
        const final = targetRotation(0, index, count)
        const seg = 360 / count
        // After rotating by `final`, the slice center sits at 0deg (top)
        expect((index * seg + seg / 2 + final) % 360).toBeCloseTo(0)
      }
    }
  })

  it('always spins forward several turns from any position', () => {
    expect(targetRotation(1234, 3, 8)).toBeGreaterThan(1234 + 5 * 360 - 360)
  })
})
