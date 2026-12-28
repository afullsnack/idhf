import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, cleanup, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Inductee } from '@/payload-types'
import { InducteesGrid } from '@/components/inductees-grid'

const makeInductee = (overrides: Partial<Inductee> = {}): Inductee =>
  ({
    id: 1,
    name: 'Test Inductee',
    category: 'Paramount Traditional Rulers',
    shortDescription: 'A short biography snippet for testing.',
    year: 1960,
    photo: { url: '/logo.png' },
    updatedAt: '2026-01-01T00:00:00.000Z',
    createdAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }) as Inductee

const inductees = [
  makeInductee({
    id: 1,
    name: 'HRH Agabaidu Ogiri Oko',
    category: 'Paramount Traditional Rulers',
    shortDescription:
      'First Och’Idoma who unified Idoma districts under a central traditional institution.',
  }),
  makeInductee({
    id: 2,
    name: 'Prelate Oliver Aba',
    category: 'Pioneers of Noble Feats',
    shortDescription:
      'First Idoma Methodist Prelate of Nigeria, breaking an ecclesiastical barrier.',
  }),
  makeInductee({
    id: 3,
    name: 'Innocent 2Face Idibia',
    category: 'Sports, Entertainment and Culture',
    shortDescription:
      'Internationally acclaimed music icon who projected Idoma identity globally.',
  }),
]

describe('InducteesGrid', () => {
  const user = userEvent.setup()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    cleanup()
  })

  it('renders all inductee names', () => {
    render(<InducteesGrid inductees={inductees} />)

    expect(screen.getByRole('heading', { level: 3, name: 'HRH Agabaidu Ogiri Oko' })).toBeTruthy()
    expect(screen.getByRole('heading', { level: 3, name: 'Prelate Oliver Aba' })).toBeTruthy()
    expect(screen.getByRole('heading', { level: 3, name: 'Innocent 2Face Idibia' })).toBeTruthy()
  })

  it('shows category badges on each card', () => {
    render(<InducteesGrid inductees={inductees} />)

    expect(screen.getAllByText('Paramount Traditional Rulers').length).toBeGreaterThanOrEqual(
      1,
    )
    expect(screen.getAllByText('Pioneers of Noble Feats').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Sports, Entertainment and Culture').length).toBeGreaterThanOrEqual(
      1,
    )
  })

  it('filters inductees by search query', async () => {
    render(<InducteesGrid inductees={inductees} />)

    const searchInput = screen.getByTestId('inductees-search')
    await user.clear(searchInput)
    await user.type(searchInput, '2Face')

    expect(screen.getByRole('heading', { level: 3, name: 'Innocent 2Face Idibia' })).toBeTruthy()
    expect(screen.queryByRole('heading', { level: 3, name: 'HRH Agabaidu Ogiri Oko' })).toBeNull()
    expect(screen.queryByRole('heading', { level: 3, name: 'Prelate Oliver Aba' })).toBeNull()
  })

  it('filters inductees by category', async () => {
    render(<InducteesGrid inductees={inductees} />)

    // Open the category select and choose "Pioneers of Noble Feats"
    await user.click(screen.getByTestId('inductees-category-select'))
    const listbox = await screen.findByRole('listbox')
    await user.click(within(listbox).getByText('Pioneers of Noble Feats'))

    expect(screen.getByRole('heading', { level: 3, name: 'Prelate Oliver Aba' })).toBeTruthy()
    expect(screen.queryByRole('heading', { level: 3, name: 'HRH Agabaidu Ogiri Oko' })).toBeNull()
    expect(screen.queryByRole('heading', { level: 3, name: 'Innocent 2Face Idibia' })).toBeNull()
  })

  it('shows empty state when no results match', async () => {
    render(<InducteesGrid inductees={inductees} />)

    const searchInput = screen.getByTestId('inductees-search')
    await user.clear(searchInput)
    await user.type(searchInput, 'zzzznomatch')

    expect(screen.getByText(/No inductees match your search/)).toBeTruthy()
  })

  it('shows result count', async () => {
    render(<InducteesGrid inductees={inductees} />)

    expect(screen.getAllByText(/3 of 3 inductees/).length).toBeGreaterThan(0)

    const searchInput = screen.getByTestId('inductees-search')
    await user.clear(searchInput)
    await user.type(searchInput, '2Face')

    expect(screen.getAllByText(/1 of 3 inductees/).length).toBeGreaterThan(0)
  })

  it('paginates locally to 10 inductees at a time', async () => {
    const many = Array.from({ length: 12 }, (_, index) =>
      makeInductee({
        id: index + 1,
        name: `Inductee ${String(index + 1).padStart(2, '0')}`,
      }),
    )

    render(<InducteesGrid inductees={many} />)

    expect(screen.getByRole('heading', { level: 3, name: 'Inductee 01' })).toBeTruthy()
    expect(screen.getByRole('heading', { level: 3, name: 'Inductee 10' })).toBeTruthy()
    expect(screen.queryByRole('heading', { level: 3, name: 'Inductee 11' })).toBeNull()
    expect(screen.getByTestId('inductees-pagination')).toBeTruthy()

    await user.click(screen.getByRole('link', { name: 'Go to next page' }))

    expect(screen.queryByRole('heading', { level: 3, name: 'Inductee 01' })).toBeNull()
    expect(screen.getByRole('heading', { level: 3, name: 'Inductee 11' })).toBeTruthy()
    expect(screen.getByRole('heading', { level: 3, name: 'Inductee 12' })).toBeTruthy()
  })

  it('opens a details dialog when an inductee card is clicked', async () => {
    render(<InducteesGrid inductees={inductees} />)

    await user.click(
      screen.getByRole('button', { name: 'View details for Prelate Oliver Aba' }),
    )

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'Prelate Oliver Aba' })).toBeTruthy()
    expect(within(dialog).getByText(/First Idoma Methodist Prelate/)).toBeTruthy()
    expect(
      within(dialog).getByRole('button', { name: /Listen to bio of Prelate Oliver Aba/ }),
    ).toBeTruthy()
  })

  it('opens a details dialog from the Read more button', async () => {
    render(<InducteesGrid inductees={inductees} />)

    await user.click(screen.getByRole('button', { name: 'Read more about Prelate Oliver Aba' }))

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'Prelate Oliver Aba' })).toBeTruthy()
  })
})
