import { legalText, parseLegal } from './index'

describe('legal documents', () => {
  it('fills the contact and parses headings, bullets and paragraphs', () => {
    const text = legalText('terms', 'en', 'contact@example.com')
    expect(text).not.toContain('[CONTACT EMAIL]')
    const blocks = parseLegal(text)
    expect(blocks[0]).toEqual({ kind: 'title', text: 'MealSpin – Terms of Use' })
    expect(
      blocks.some(
        (block) => block.kind === 'heading' && block.text === 'Not medical or nutrition advice',
      ),
    ).toBe(true)
    expect(
      parseLegal(legalText('privacy', 'vi', 'x')).some((block) => block.kind === 'bullet'),
    ).toBe(true)
  })
})
