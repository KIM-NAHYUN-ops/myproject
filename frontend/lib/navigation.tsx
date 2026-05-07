import * as React from "react"

interface NavigationContextValue {
  pathname: string
  navigateTo: (href: string) => void
}

const NavigationContext = React.createContext<NavigationContextValue | null>(null)

export function normalizePathname(pathname: string) {
  if (!pathname || pathname === "/") {
    return "/"
  }

  return pathname.length > 1 && pathname.endsWith("/") ? pathname.replace(/\/+$/, "") : pathname
}

function getCurrentPathname() {
  if (typeof window === "undefined") {
    return "/"
  }

  return normalizePathname(window.location.pathname)
}

export function NavigationProvider({ children }: { children: React.ReactNode }) {
  const [pathname, setPathname] = React.useState(getCurrentPathname)

  React.useEffect(() => {
    const handlePopState = () => {
      setPathname(getCurrentPathname())
    }

    window.addEventListener("popstate", handlePopState)
    return () => window.removeEventListener("popstate", handlePopState)
  }, [])

  const navigateTo = React.useCallback((href: string) => {
    if (typeof window === "undefined") {
      return
    }

    const nextPath = normalizePathname(new URL(href, window.location.origin).pathname)

    if (nextPath !== window.location.pathname) {
      window.history.pushState({}, "", nextPath)
    }

    setPathname(nextPath)
  }, [])

  const value = React.useMemo(
    () => ({ pathname, navigateTo }),
    [navigateTo, pathname],
  )

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>
}

export function useNavigation() {
  const context = React.useContext(NavigationContext)

  if (!context) {
    throw new Error("useNavigation must be used within a NavigationProvider")
  }

  return context
}

export function usePathname() {
  return useNavigation().pathname
}

export function navigateTo(href: string) {
  if (typeof window === "undefined") {
    return
  }

  window.history.pushState({}, "", normalizePathname(new URL(href, window.location.origin).pathname))
  window.dispatchEvent(new PopStateEvent("popstate"))
}
