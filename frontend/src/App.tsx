import { NavigationProvider, normalizePathname, usePathname } from "@/lib/navigation"

import CommissionPage from "@/app/commission/page"
import HomePage from "@/app/page"
import IllustrationsPage from "@/app/illustrations/page"
import LongComicsPage from "@/app/long-comics/page"
import ProfilePage from "@/app/profile/page"
import ShortComicsPage from "@/app/short-comics/page"

function RouteRenderer() {
  const pathname = normalizePathname(usePathname())

  switch (pathname) {
    case "/":
      return <HomePage />
    case "/illustrations":
      return <IllustrationsPage />
    case "/long-comics":
      return <LongComicsPage />
    case "/short-comics":
      return <ShortComicsPage />
    case "/commission":
      return <CommissionPage />
    case "/profile":
      return <ProfilePage />
    default:
      return <HomePage />
  }
}

export default function App() {
  return (
    <NavigationProvider>
      <RouteRenderer />
    </NavigationProvider>
  )
}
