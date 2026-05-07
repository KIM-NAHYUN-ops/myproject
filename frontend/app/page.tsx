"use client"

import { useEffect, useState } from "react"
import Image from "@/components/image"
import { PageLayout } from "@/components/page-layout"
import { Badge } from "@/components/ui/badge"
import { getDefaultHomeSettings, getHomeSettings, getProfile, HOME_SETTINGS_UPDATED_EVENT, type HomeSettings } from "@/lib/store"
import { resolveSelectableSiteImage } from "@/lib/site-assets"

export default function HomePage() {
  const [homeSettings, setHomeSettings] = useState<HomeSettings>(() => getDefaultHomeSettings())
  const profile = getProfile()
  const introImages = homeSettings.introImages ?? []
  const heroImageSource = resolveSelectableSiteImage(homeSettings.heroImageUrl)
  const profileImageSource = resolveSelectableSiteImage(profile.imageUrl)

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

  return (
    <PageLayout>
      <div className="mx-auto w-full max-w-[1320px] space-y-8 px-4 py-6 md:space-y-10 md:py-8">
        <section className="relative overflow-hidden rounded-[2.75rem] border border-border/50 bg-card p-5 shadow-[0_28px_90px_rgba(103,69,34,0.14)] md:p-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(214,116,37,0.12),transparent_42%)]" />

          <div className="relative space-y-5 text-center">
            <div className="mx-auto flex max-w-4xl flex-col items-center gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.45em] text-muted-foreground">
                {homeSettings.siteName}
              </p>
              <h1 className="max-w-4xl text-4xl font-black tracking-tight text-balance text-foreground md:text-6xl lg:text-7xl">
                {homeSettings.heroTitle}
              </h1>
              <Badge className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.3em] text-primary-foreground">
                {homeSettings.heroBadge || "PORTFOLIO"}
              </Badge>
            </div>

            <div className="relative overflow-hidden rounded-[2.2rem] border border-border/50 bg-[#1f120d] shadow-[0_24px_80px_rgba(0,0,0,0.18)]">
              <div className="flex h-[clamp(24rem,66vh,42rem)] items-center justify-center bg-[#1f120d] p-4 md:p-6">
                {homeSettings.heroImageUrl ? (
                  typeof heroImageSource === "string" ? (
                    <img
                      src={heroImageSource}
                      alt={homeSettings.heroImageAlt}
                      className="h-full w-full object-cover opacity-95 transition-transform duration-1000 hover:scale-[1.01] hover:opacity-100"
                      loading="eager"
                      decoding="async"
                    />
                  ) : (
                    <Image
                      src={heroImageSource}
                      alt={homeSettings.heroImageAlt}
                      className="h-full w-full object-cover opacity-95 transition-transform duration-1000 hover:scale-[1.01] hover:opacity-100"
                      priority
                    />
                  )
                ) : (
                  <div className="flex h-full w-full flex-col justify-between rounded-[1.8rem] border border-white/10 bg-gradient-to-br from-[#f5e8d9] via-[#eedac4] to-[#d9b28d] p-8 text-[#6a3c1f] md:p-12">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-[#6a3c1f]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.35em] text-[#8f552d]">
                        No Image
                      </span>
                    </div>

                    <div className="space-y-3 text-center">
                      <h2 className="text-3xl font-black uppercase tracking-widest md:text-5xl">
                        {homeSettings.siteName}
                      </h2>
                      <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#7c4a2b]/80 md:text-base">
                        작업이 들어오면 이 영역에 헤더 이미지가 놓입니다.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {homeSettings.heroDescription && (
              <p className="mx-auto max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base">
                {homeSettings.heroDescription}
              </p>
            )}
          </div>
        </section>

        <section className="rounded-[2.25rem] border border-border/50 bg-card p-4 shadow-xl md:p-6">
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-bold text-foreground md:text-2xl">썸내일</h2>
                <Badge variant="secondary" className="rounded-full bg-secondary/80 px-4 py-1 text-xs font-semibold uppercase tracking-[0.25em]">
                  크기 조절 가능
                </Badge>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-1">
                {introImages.length > 0 ? (
                  introImages.map((image) => {
                    const introImageSource = resolveSelectableSiteImage(image.url)
                    const imageSizeClass = image.size === "lg" ? "min-w-[16rem]" : image.size === "sm" ? "min-w-[10rem]" : "min-w-[12.5rem]"
                    const imageHeightClass = image.size === "lg" ? "h-56" : image.size === "sm" ? "h-32" : "h-40"

                    return (
                      <div key={image.id} className={`${imageSizeClass} overflow-hidden rounded-[1.5rem] border border-[#d8b48f] bg-[#fff8ef] shadow-sm`}>
                        {image.url ? (
                          typeof introImageSource === "string" ? (
                            <img
                              src={introImageSource}
                              alt={image.alt || homeSettings.siteName}
                              className={`${imageHeightClass} w-full object-cover`}
                              loading="lazy"
                              decoding="async"
                            />
                          ) : (
                            <Image
                              src={introImageSource}
                              alt={image.alt || homeSettings.siteName}
                              className={`${imageHeightClass} w-full object-cover`}
                            />
                          )
                        ) : (
                          <div className={`${imageHeightClass} flex items-center justify-center bg-[#f7ede0] px-4 text-center text-sm text-muted-foreground`}>
                            이미지를 추가하면 이 자리에 표시됩니다.
                          </div>
                        )}
                      </div>
                    )
                  })
                ) : (
                  <div className="flex h-40 min-w-[18rem] items-center justify-center rounded-[1.5rem] border border-dashed border-[#d8b48f] bg-[#fff8ef] px-6 text-center text-sm text-muted-foreground">
                    썸내일은 여기에 정리됩니다.
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4 rounded-[2rem] border border-border/50 bg-[#fffaf3] p-5 shadow-[0_16px_50px_rgba(103,69,34,0.1)]">
              <div className="mx-auto flex h-44 w-44 items-center justify-center overflow-hidden rounded-full border border-[#d7b18d] bg-[#f4e4d2] shadow-inner">
                {profile.imageUrl ? (
                  typeof profileImageSource === "string" ? (
                    <img
                      src={profileImageSource}
                      alt={profile.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <Image
                      src={profileImageSource}
                      alt={profile.name}
                      className="h-full w-full object-cover"
                    />
                  )
                ) : (
                  <div className="px-6 text-center text-sm font-medium leading-relaxed text-[#8a6547]">
                    작가 인장을 넣을 가운데 공간입니다.
                  </div>
                )}
              </div>

              <div className="space-y-2 text-center">
                <p className="text-sm leading-relaxed text-muted-foreground">{profile.bio}</p>
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                {profile.skills.map((skill) => (
                  <Badge key={skill} variant="secondary" className="rounded-full bg-[#f1dec9] text-[#6a3c1f]">
                    {skill}
                  </Badge>
                ))}
              </div>

              <div className="rounded-2xl border border-[#e3c29a] bg-[#fffdf8] p-4 text-center text-sm text-muted-foreground">
                {profile.contact}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-bold text-foreground md:text-2xl">작성공간</h2>
              <div
                className="rounded-2xl border border-border/50 bg-background/70 p-5"
                style={{
                  color: homeSettings.introTextColor,
                  fontFamily: homeSettings.introFontFamily,
                }}
              >
                <div
                  className="whitespace-pre-line text-sm leading-relaxed md:text-base"
                  style={{
                    color: homeSettings.introTextColor,
                    fontSize: homeSettings.introFontSize,
                    fontFamily: homeSettings.introFontFamily,
                  }}
                >
                  {homeSettings.introContent}
                </div>
              </div>
            </div>
          </div>
        </section>

        <footer className="border-t border-border/40 pt-6 text-center sm:text-left">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} {homeSettings.siteName}. 모든 작품의 저작권은 작가에게 있습니다.<br className="hidden sm:inline" />
            무단 복제 및 배포를 금지합니다.
          </p>
        </footer>
      </div>
    </PageLayout>
  )
}
