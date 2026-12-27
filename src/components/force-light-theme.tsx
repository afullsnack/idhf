'use client'

import { useLayoutEffect } from 'react'

/** Keeps the `/inductees` route on light tokens even if a parent added `.dark`. */
export function ForceLightTheme() {
  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.remove('dark')
    const previousColorScheme = root.style.colorScheme
    root.style.colorScheme = 'light'
    return () => {
      root.style.colorScheme = previousColorScheme
    }
  }, [])

  return null
}
