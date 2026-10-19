import { Env } from '@/lib/env'

import documents from './documents.json'

export type LegalDocument = keyof typeof documents
export const LEGAL_DOCUMENTS = Object.keys(documents) as LegalDocument[]

export type LegalBlock = {
  kind: 'title' | 'heading' | 'paragraph' | 'bullet' | 'note'
  text: string
}

/** The document in Vietnamese or English (other languages read the English version) */
export function legalText(document: LegalDocument, language: string, contactFallback: string) {
  const source = language === 'vi' ? documents[document].vi : documents[document].en
  return source.replaceAll('[CONTACT EMAIL]', Env.SUPPORT_EMAIL || contactFallback)
}

/** A tiny Markdown reader for the headings, bullets and paragraphs these documents use */
export function parseLegal(markdown: string): LegalBlock[] {
  const blocks: LegalBlock[] = []
  let paragraph: string[] = []
  const flush = () => {
    if (paragraph.length) blocks.push({ kind: 'paragraph', text: paragraph.join(' ') })
    paragraph = []
  }
  for (const raw of markdown.split('\n')) {
    const line = raw.trim().replaceAll('**', '')
    if (!line) flush()
    else if (line.startsWith('# ')) {
      flush()
      blocks.push({ kind: 'title', text: line.slice(2) })
    } else if (line.startsWith('## ')) {
      flush()
      blocks.push({ kind: 'heading', text: line.slice(3) })
    } else if (line.startsWith('- ')) {
      flush()
      blocks.push({ kind: 'bullet', text: line.slice(2) })
    } else if (/^_.*_$/.test(line)) {
      flush()
      blocks.push({ kind: 'note', text: line.slice(1, -1) })
    } else if (blocks.at(-1)?.kind === 'bullet' && !paragraph.length && raw.startsWith('  ')) {
      blocks.at(-1)!.text += ` ${line}`
    } else paragraph.push(line)
  }
  flush()
  return blocks
}
