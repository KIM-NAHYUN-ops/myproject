"use client"

import { cn } from "@/lib/utils"
import { Home, Image, BookOpen, FileText, Mail, Menu, Settings2, X } from "lucide-react"
import { useEffect, useState } from "react"
import { HOME_SETTINGS_UPDATED_EVENT, getDefaultHomeSettings, getHomeSettings, type HomeSettings } from "@/lib/store"
import { HomeSettingsModal } from "./home-settings-modal"
import { navigateTo, usePathname } from "@/lib/navigation"

const menuItems = [
  { name: "메인홈", href: "/", icon: Home },
  { name: "일러스트 목록", href: "/illustrations", icon: Image },
  { name: "장편만화", href: "/long-comics", icon: BookOpen },
  { name: "단편만화", href: "/short-comics", icon: FileText },
  { name: "커미션 신청", href: "/commission", icon: Mail },
]

export function Sidebar() {
  const pathname = usePathname()
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [homeSettings, setHomeSettings] = useState<HomeSettings>(() => getDefaultHomeSettings())

  useEffect(() => {
    const syncHomeSettings = () => {
      setHomeSettings(getHomeSettings())
    }

    syncHomeSettings()
    window.addEventListener(HOME_SETTINGS_UPDATED_EVENT, syncHomeSettings)

    return () => {
      window.removeEventListener(HOME_SETTINGS_UPDATED_EVENT, syncHomeSettings)
    }
  }, [])

  const siteInitial = homeSettings.siteName.trim().charAt(0) || "양"

  const handleNavigate = (href: string) => {
    navigateTo(href)
    setIsMobileOpen(false)
  }

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="fixed top-4 left-4 z-50 p-2 rounded-full bg-card shadow-md border border-border md:hidden"
      >
        {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-foreground/20 z-30 md:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "group fixed left-0 top-0 z-40 h-full w-64 -translate-x-full overflow-hidden border-r border-sidebar-border bg-sidebar/95 backdrop-blur-xl transition-all duration-300 ease-in-out md:translate-x-0 md:w-16 md:hover:w-64",
          isMobileOpen ? "translate-x-0" : ""
        )}
      >
        <div className="flex h-full flex-col">
          <div className="p-3 md:p-4">
            <a
              href="/"
              onClick={(event) => {
                event.preventDefault()
                handleNavigate("/")
              }}
              className="flex items-center gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-sidebar-accent/60"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-sm font-bold text-primary-foreground shadow-sm">
                {siteInitial}
              </span>
              <div className="min-w-0 overflow-hidden whitespace-nowrap opacity-100 transition-all duration-200 md:max-w-0 md:opacity-0 md:group-hover:max-w-[12rem] md:group-hover:opacity-100">
                <h1 className="truncate text-sm font-semibold text-foreground">
                  {homeSettings.siteName}
                </h1>
                <p className="truncate text-xs text-muted-foreground">Portfolio</p>
              </div>
            </a>
          </div>

          <nav className="flex-1 px-2 py-4">
            <ul className="space-y-1">
              {menuItems.map((item) => {
                const isActive = pathname === item.href
                const Icon = item.icon
                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(event) => {
                        event.preventDefault()
                        handleNavigate(item.href)
                      }}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium transition-all duration-200",
                        "justify-start md:justify-center md:group-hover:justify-start",
                        isActive
                          ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      )}
                    >
                      <Icon className="h-5 w-5 shrink-0" />
                      <span className="min-w-0 overflow-hidden whitespace-nowrap transition-all duration-200 md:max-w-0 md:opacity-0 md:group-hover:max-w-[10rem] md:group-hover:opacity-100">
                        {item.name}
                      </span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="p-3 pb-20 md:p-4 md:pb-24">
            <HomeSettingsModal
              trigger={
                <button
                  type="button"
                  aria-label="설정 열기"
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl border border-sidebar-border bg-sidebar-accent/35 px-3 py-3 text-sm font-medium text-sidebar-foreground transition-all duration-200 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    "justify-start md:justify-center md:group-hover:justify-start",
                  )}
                >
                  <Settings2 className="h-5 w-5 shrink-0" />
                  <span className="min-w-0 overflow-hidden whitespace-nowrap transition-all duration-200 md:max-w-0 md:opacity-0 md:group-hover:max-w-[10rem] md:group-hover:opacity-100">
                    설정
                  </span>
                </button>
              }
            />
          </div>
        </div>
      </aside>
    </>
  )
}
