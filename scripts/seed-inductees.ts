import 'dotenv/config'

/**
 * Seed script for Inductees collection.
 *
 * Reads idoma_hall_of_fame_inductees.md, parses inductees, and creates them
 * in the Payload Inductees collection via the Local API.
 *
 * Usage:
 *   pnpm tsx scripts/seed-inductees.ts
 *
 * Notes:
 * - The `photo` field is required (upload → Media). This script uploads
 *   public/logo.png as a default fallback media asset and assigns it to every
 *   inductee (source photo URLs from the markdown are ignored per the plan).
 * - Local API bypasses access control by default (system task / seed).
 *   per Payload security guidance.
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const rootDir = path.resolve(dirname, '..')

const MARKDOWN_PATH = path.resolve(rootDir, 'idoma_hall_of_fame_inductees.md')
const DEFAULT_PHOTO_PATH = path.resolve(rootDir, 'public', 'logo.png')

// Map markdown section headings to the extended category select options.
const CATEGORY_MAP: Record<string, string> = {
  'Paramount Traditional Rulers': 'Paramount Traditional Rulers',
  'Pioneers of Noble Feats': 'Pioneers of Noble Feats',
  'Excellence in Theology and Spiritual Leadership': 'Excellence in Theology and Spiritual Leadership',
  'Academia and Intellectual Achievement': 'Academia and Intellectual Achievement',
  'Science, Technology, Engineering and Innovation': 'Science, Technology, Engineering and Innovation',
  'Medicine, Health and Public Health': 'Medicine, Health and Public Health',
  'Public Administration, Governance and Political Leadership': 'Public Administration and Political Leadership',
  'Public Administration and Political Leadership': 'Public Administration and Political Leadership',
  'Military, Defence, Security and Uniformed Services': 'Military, Defence and Security',
  'Military, Defence and Security': 'Military, Defence and Security',
  'Diplomacy and International Service': 'Diplomacy and International Service',
  'Journalism, Media and Public Communication': 'Journalism, Media and Public Communication',
  'Sports, Entertainment and Culture': 'Sports, Entertainment and Culture',
  'Friends of Idoma': 'Friends of Idoma',
  'Lifetime Achievement': 'Lifetime Achievement',
}

/** Normalize a markdown section heading into a category select value. */
function normalizeCategory(sectionTitle: string): string | null {
  const cleaned = sectionTitle
    .replace(/^(Category\s+[A-Z](?:\d)?\s*—\s*)/, '') // strip "Category A — "
    .replace(/^(Category\s+[A-Z](?:\d)?\s+)/, '') // strip "Category A "
    .replace(/^(Lifetime\s+Achievement\s+Honours)$/i, 'Lifetime Achievement')
    .trim()

  // Direct match
  if (CATEGORY_MAP[cleaned]) return CATEGORY_MAP[cleaned]

  // Fuzzy: find the first key that is contained in (or contains) the cleaned title
  for (const [key, value] of Object.entries(CATEGORY_MAP)) {
    if (cleaned.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(cleaned.toLowerCase())) {
      return value
    }
  }

  return null
}

/** Take the first 1-2 sentences from a details block for the short description. */
function makeShortDescription(details: string): string {
  const text = details.trim().replace(/\s+/g, ' ')
  const sentences = text.split(/(?<=[.!?])\s+/)
  return sentences.slice(0, 2).join(' ').trim()
}

/** Parse the markdown file into an array of inductee records. */
function parseInductees(markdown: string): Array<{ name: string; category: string; year?: number; shortDescription: string }> {
  const inductees: Array<{ name: string; category: string; year?: number; shortDescription: string }> = []

  // Split into sections by level-2 headings (## ...)
  const sections = markdown.split(/\n(?=##\s)/)

  for (const section of sections) {
    const sectionMatch = section.match(/^##\s+(.+)/m)
    if (!sectionMatch) continue
    const sectionTitle = sectionMatch[1].trim()
    const category = normalizeCategory(sectionTitle)
    if (!category) {
      console.warn(`Skipping unmapped section: ${sectionTitle}`)
      continue
    }

    // Find all level-3 headings within this section
    const headingMatches = [...section.matchAll(/^###\s+(.+)/gm)]
    for (const headingMatch of headingMatches) {
      const heading = headingMatch[1].trim()

      // Extract year from heading if present, e.g. "HRH X (1948–1959)" or "(POSTHUMOUS)"
      const yearMatch = heading.match(/\((\d{4})[–-]\d{4}\)/)
      const singleYearMatch = heading.match(/\((\d{4})\)/)
      let year: number | undefined
      if (yearMatch) {
        year = parseInt(yearMatch[1], 10)
      } else if (singleYearMatch && !heading.includes('POSTHUMOUS')) {
        year = parseInt(singleYearMatch[1], 10)
      }

      // Extract the Details block: everything between "**Details:**" and "**Personal photo source URL:**"
      const headingIndex = headingMatch.index!
      const restOfSection = section.slice(headingIndex)
      const detailsMatch = restOfSection.match(/\*\*Details:\*\*\s*(.*?)(?=\*\*Personal photo source URL:\*\*|$)/s)
      const details = detailsMatch?.[1]?.trim() || ''

      inductees.push({
        name: heading,
        category,
        ...(year ? { year } : {}),
        shortDescription: makeShortDescription(details),
      })
    }
  }

  return inductees
}

async function main() {
  const payload = await getPayload({ config })

  // --- Step 1: Ensure a default media asset exists for the required photo field ---
  let defaultMediaId: number | null = null

  // Check if any media already exists
  const existingMedia = await payload.find({
    collection: 'media',
    limit: 1,
    pagination: false,
  })

  if (existingMedia.docs.length > 0) {
    defaultMediaId = existingMedia.docs[0].id
    console.log(`Using existing media asset: ${defaultMediaId}`)
  } else if (fs.existsSync(DEFAULT_PHOTO_PATH)) {
    const mediaDoc = await payload.create({
      collection: 'media',
      data: { alt: 'Default fallback image for inductees' },
      filePath: DEFAULT_PHOTO_PATH,
    })
    defaultMediaId = mediaDoc.id
    console.log(`Uploaded default media asset: ${defaultMediaId}`)
  } else {
    throw new Error('No media asset found and public/logo.png does not exist. Cannot seed required photo field.')
  }

  // --- Step 2: Parse markdown ---
  const markdown = fs.readFileSync(MARKDOWN_PATH, 'utf-8')
  const inductees = parseInductees(markdown)
  console.log(`Parsed ${inductees.length} inductees from markdown`)

  // --- Step 3: Create inductees ---
  let created = 0
  let skipped = 0

  for (const inductee of inductees) {
    // Avoid duplicates: check if an inductee with this name already exists
    const existing = await payload.find({
      collection: 'inductees',
      where: { name: { equals: inductee.name } },
      limit: 1,
      pagination: false,
    })

    if (existing.docs.length > 0) {
      console.log(`Skipping duplicate: ${inductee.name}`)
      skipped++
      continue
    }

    await payload.create({
      collection: 'inductees',
      data: {
        name: inductee.name,
        category: inductee.category as
          | 'Paramount Traditional Rulers'
          | 'Pioneers of Noble Feats'
          | 'Excellence in Theology and Spiritual Leadership'
          | 'Academia and Intellectual Achievement'
          | 'Science, Technology, Engineering and Innovation'
          | 'Medicine, Health and Public Health'
          | 'Public Administration and Political Leadership'
          | 'Military, Defence and Security'
          | 'Diplomacy and International Service'
          | 'Journalism, Media and Public Communication'
          | 'Sports, Entertainment and Culture'
          | 'Friends of Idoma'
          | 'Lifetime Achievement',
        shortDescription: inductee.shortDescription,
        ...(inductee.year ? { year: inductee.year } : {}),
        photo: defaultMediaId!,
      },
      overrideAccess: true,
    })

    created++
    if (created % 10 === 0) {
      console.log(`Created ${created} inductees...`)
    }
  }

  console.log(`\nSeed complete: ${created} created, ${skipped} skipped, ${inductees.length} total parsed.`)
  process.exit(0)
}

main().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
