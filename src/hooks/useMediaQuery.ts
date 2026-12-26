import * as React from "react"

export function useMediaQuery(query: string): boolean {
  const [value, setValue] = React.useState<boolean>(false)

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) {
      return
    }

    const mediaQueryList = window.matchMedia(query)
    const onChange = (event: MediaQueryListEvent) => {
      setValue(event.matches)
    }

    // Set initial value on mount
    setValue(mediaQueryList.matches)

    // Support both modern addEventListener and legacy addListener
    if (mediaQueryList.addEventListener) {
      mediaQueryList.addEventListener("change", onChange)
      return () => mediaQueryList.removeEventListener("change", onChange)
    } else {
      mediaQueryList.addListener(onChange)
      return () => {
        mediaQueryList.removeListener(onChange)
      }
    }
  }, [query])

  return value
}

export default useMediaQuery
