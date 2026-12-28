import type { Inductee } from '@/payload-types'

type LexicalNode = {
  type: string
  version?: number
  children?: LexicalNode[]
  text?: string
  [k: string]: unknown
}

export type BiographyBlock = {
  type: string
  node: LexicalNode
}

function isLexicalBiography(
  value: Inductee['biography'],
): value is NonNullable<Inductee['biography']> {
  return Boolean(value && typeof value === 'object' && value.root && Array.isArray(value.root.children))
}

function nodeHasText(node: LexicalNode): boolean {
  if (typeof node.text === 'string' && node.text.trim()) return true
  return (node.children ?? []).some(nodeHasText)
}

export function getBiographyBlocks(inductee: Pick<Inductee, 'biography' | 'shortDescription'>): BiographyBlock[] {
  if (isLexicalBiography(inductee.biography)) {
    const blocks = inductee.biography.root.children
      .filter((child) => nodeHasText(child as LexicalNode) || (child as LexicalNode).type === 'horizontalrule')
      .map((child) => ({
        type: String((child as LexicalNode).type ?? 'paragraph'),
        node: child as LexicalNode,
      }))
    if (blocks.length > 0) return blocks
  }

  const fallback = String(inductee.shortDescription ?? '').trim()
  if (!fallback) return []

  return splitFallbackParagraphs(fallback).map((paragraph) => ({
    type: 'paragraph',
    node: {
      type: 'paragraph',
      version: 1,
      children: [{ type: 'text', version: 1, text: paragraph }],
    },
  }))
}

function splitFallbackParagraphs(text: string): string[] {
  const blocks = text.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean)
  return blocks.flatMap((block) => {
    if (block.length < 420) return [block]
    const sentences = block.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [block]
    const chunks: string[] = []
    let current = ''
    for (const sentence of sentences) {
      if (current && (current + sentence).length > 420) {
        chunks.push(current.trim())
        current = sentence
      } else {
        current += sentence
      }
    }
    if (current.trim()) chunks.push(current.trim())
    return chunks
  })
}

export function biographyBlockDocument(block: BiographyBlock): NonNullable<Inductee['biography']> {
  return {
    root: {
      type: 'root',
      children: [block.node as NonNullable<Inductee['biography']>['root']['children'][number]],
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
    },
  }
}
