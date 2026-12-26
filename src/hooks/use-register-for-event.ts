import { useMutation } from '@tanstack/react-query'
import type { EventRegistrationInput, EventRegistrationResult } from '@/lib/event-registration'

export function useRegisterForEvent(mutationKey?: string[]) {
  return useMutation<EventRegistrationResult, Error, EventRegistrationInput>({
    mutationKey: ['register-event', ...(mutationKey ?? [])],
    mutationFn: async (input: EventRegistrationInput) => {
      const response = await fetch('/api/events/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
      })
      const result = (await response.json()) as EventRegistrationResult
      if (!response.ok && result.ok === false) {
        throw new Error(result.error)
      }
      return result
    },
  })
}
