export {}

declare module 'react' {
  interface ButtonHTMLAttributes<T> {
    /** [Invoker Commands API](https://developer.mozilla.org/en-US/docs/Web/API/Invoker_Commands_API) */
    command?: string
    commandfor?: string
    commandFor?: string
  }
}
