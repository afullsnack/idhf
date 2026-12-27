'use client'

import type { Inductee } from '@/payload-types'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Section } from '@/components/craft'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { InducteeCard } from '@/components/inductee-card'
import { InducteeDetailDialog } from '@/components/inductee-detail-dialog'
import { useInducteeBio } from '@/hooks/use-inductee-bio'
import { INDUCTEES_PAGE_SIZE } from '@/constants/inductees'
import { Search } from 'lucide-react'

export { INDUCTEES_PAGE_SIZE as PAGE_SIZE }

export interface InducteesGridProps {
  inductees: Inductee[]
  /** 1-based page from the server. When omitted, the grid paginates locally. */
  page?: number
  totalPages?: number
  totalDocs?: number
}

const sortOptions = [
  { value: 'name', label: 'Name (A–Z)' },
  { value: 'category', label: 'Category' },
  { value: 'year', label: 'Year' },
  { value: '-createdAt', label: 'Newest first' },
] as const

function getVisiblePages(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const pages = new Set([1, total, current, current - 1, current + 1])
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b)
  const result: Array<number | 'ellipsis'> = []

  for (let index = 0; index < sorted.length; index++) {
    const page = sorted[index]!
    const previous = sorted[index - 1]
    if (previous !== undefined && page - previous > 1) {
      result.push('ellipsis')
    }
    result.push(page)
  }

  return result
}

function pageHref(page: number) {
  return page <= 1 ? '/inductees' : `/inductees?page=${page}`
}

export function InducteesGrid({
  inductees,
  page: serverPage,
  totalPages: serverTotalPages,
  totalDocs: serverTotalDocs,
}: InducteesGridProps) {
  const isServerPaginated = serverPage != null && serverTotalPages != null
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sortBy, setSortBy] = useState<(typeof sortOptions)[number]['value']>(
    sortOptions[0].value,
  )
  const [localPage, setLocalPage] = useState(1)
  const [selectedInductee, setSelectedInductee] = useState<Inductee | null>(null)
  const { warmup } = useInducteeBio()

  useEffect(() => {
    warmup()
  }, [warmup])

  const categories = useMemo(
    () =>
      Array.from(
        new Set(
          inductees
            .map((inductee) => inductee.category ?? '')
            .filter(Boolean),
        ),
      ).sort(),
    [inductees],
  )

  const categoryItems = useMemo(
    () => [
      { label: 'All categories', value: 'all' },
      ...categories.map((category) => ({ label: category, value: category })),
    ],
    [categories],
  )

  const sortItems = useMemo(
    () => sortOptions.map((option) => ({ label: option.label, value: option.value })),
    [],
  )

  const filteredAndSorted = useMemo(() => {
    let result = inductees.filter((inductee) => {
      const category = inductee.category ?? ''
      const query = searchQuery.toLowerCase()
      const matchesSearch =
        inductee.name?.toLowerCase().includes(query) ||
        inductee.shortDescription?.toLowerCase().includes(query) ||
        category.toLowerCase().includes(query)

      const matchesCategory = categoryFilter === 'all' || category === categoryFilter

      return matchesSearch && matchesCategory
    })

    result = [...result].sort((a, b) => {
      const catA = a.category ?? ''
      const catB = b.category ?? ''
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name)
      }
      if (sortBy === 'category') {
        return catA.localeCompare(catB) || a.name.localeCompare(b.name)
      }
      if (sortBy === 'year') {
        const ay = a.year ?? 0
        const by = b.year ?? 0
        return by - ay
      }
      return 0
    })

    return result
  }, [inductees, searchQuery, categoryFilter, sortBy])

  const localTotalPages = Math.max(1, Math.ceil(filteredAndSorted.length / INDUCTEES_PAGE_SIZE))
  const totalPages = isServerPaginated ? Math.max(1, serverTotalPages) : localTotalPages
  const currentPage = isServerPaginated ? serverPage : localPage

  useEffect(() => {
    setLocalPage(1)
  }, [searchQuery, categoryFilter, sortBy])

  const pageStart = (currentPage - 1) * INDUCTEES_PAGE_SIZE
  const paginated = isServerPaginated
    ? filteredAndSorted
    : filteredAndSorted.slice(pageStart, pageStart + INDUCTEES_PAGE_SIZE)

  const resultCount = isServerPaginated ? (serverTotalDocs ?? inductees.length) : filteredAndSorted.length
  const resultTotal = isServerPaginated ? (serverTotalDocs ?? inductees.length) : inductees.length

  const handleSearchChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value)
  }, [])

  const handleCategoryChange = useCallback((value: string | null) => {
    setCategoryFilter(value ?? 'all')
  }, [])

  const handleSortChange = useCallback((value: string | null) => {
    if (value && sortOptions.some((option) => option.value === value)) {
      setSortBy(value as (typeof sortOptions)[number]['value'])
    }
  }, [])

  const handlePageClick = useCallback(
    (nextPage: number) => (event: React.MouseEvent<HTMLAnchorElement>) => {
      const clamped = Math.max(1, Math.min(nextPage, totalPages))
      if (isServerPaginated) {
        return
      }
      event.preventDefault()
      setLocalPage(clamped)
    },
    [isServerPaginated, totalPages],
  )

  const visiblePages = getVisiblePages(currentPage, totalPages)
  const prevDisabled = currentPage <= 1
  const nextDisabled = currentPage >= totalPages

  return (
    <Section>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <div className="relative w-full flex-shrink-0 sm:w-64">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              data-testid="inductees-search"
              placeholder="Search inductees…"
              value={searchQuery}
              onChange={handleSearchChange}
              className="pl-10"
            />
          </div>
          <Select items={categoryItems} value={categoryFilter} onValueChange={handleCategoryChange}>
            <SelectTrigger className="w-full sm:w-56" data-testid="inductees-category-select">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Filter by category</SelectLabel>
                {categoryItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Select items={sortItems} value={sortBy} onValueChange={handleSortChange}>
            <SelectTrigger>
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Sort by</SelectLabel>
                {sortItems.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <p className="text-sm text-muted-foreground">
          {isServerPaginated
            ? `${inductees.length} on this page · ${resultTotal} inductees`
            : `${filteredAndSorted.length} of ${inductees.length} inductees`}
        </p>
      </div>

      {filteredAndSorted.length === 0 ? (
        <Section className="py-20 text-center">
          <p className="text-muted-foreground">
            No inductees match your search. Try adjusting your filters.
          </p>
        </Section>
      ) : (
        <>
          <div className="mx-auto mt-8 grid w-full max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
            {paginated.map((inductee) => (
              <InducteeCard
                key={inductee.id}
                inductee={inductee}
                onOpenDetails={setSelectedInductee}
              />
            ))}
          </div>

          <InducteeDetailDialog
            inductee={selectedInductee}
            open={selectedInductee != null}
            onOpenChange={(open) => {
              if (!open) setSelectedInductee(null)
            }}
          />

          <div className="mt-8 flex flex-col items-center gap-4">
            <p className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
              {isServerPaginated ? ` · ${resultCount} total` : null}
            </p>
            {totalPages > 1 && (
              <Pagination data-testid="inductees-pagination">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href={prevDisabled ? undefined : pageHref(currentPage - 1)}
                      aria-disabled={prevDisabled}
                      tabIndex={prevDisabled ? -1 : undefined}
                      className={prevDisabled ? 'pointer-events-none opacity-50' : undefined}
                      onClick={handlePageClick(currentPage - 1)}
                    />
                  </PaginationItem>
                  {visiblePages.map((item, index) =>
                    item === 'ellipsis' ? (
                      <PaginationItem key={`ellipsis-${index}`}>
                        <PaginationEllipsis />
                      </PaginationItem>
                    ) : (
                      <PaginationItem key={item}>
                        <PaginationLink
                          href={pageHref(item)}
                          isActive={item === currentPage}
                          onClick={handlePageClick(item)}
                        >
                          {item}
                        </PaginationLink>
                      </PaginationItem>
                    ),
                  )}
                  <PaginationItem>
                    <PaginationNext
                      href={nextDisabled ? undefined : pageHref(currentPage + 1)}
                      aria-disabled={nextDisabled}
                      tabIndex={nextDisabled ? -1 : undefined}
                      className={nextDisabled ? 'pointer-events-none opacity-50' : undefined}
                      onClick={handlePageClick(currentPage + 1)}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </div>
        </>
      )}
    </Section>
  )
}
