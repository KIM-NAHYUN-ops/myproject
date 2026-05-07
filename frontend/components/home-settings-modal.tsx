"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import Image from "@/components/image"
import {
  getDefaultHomeSettings,
  getHomeSettings,
  updateHomeSettings,
  type HomeHighlight,
  type HomeIntroImage,
  type HomeSettings,
} from "@/lib/store"
import { Image as ImageIcon, Lock, Palette, Plus, Save, Settings2, Sparkles, Trash2, Type, X } from "lucide-react"
import { selectableSiteImages, resolveSelectableSiteImage } from "@/lib/site-assets"

interface HomeSettingsModalProps {
  trigger?: React.ReactNode
}

const ADMIN_PASSWORD = "0924"
const INTRO_IMAGE_SIZE_OPTIONS = [
  { label: "작게", value: "sm" },
  { label: "보통", value: "md" },
  { label: "크게", value: "lg" },
]
const MAX_HIGHLIGHTS = 6
const MAX_INTRO_IMAGES = 6

const INTRO_FONT_SIZE_OPTIONS = ["16px", "18px", "20px", "22px"]
const INTRO_FONT_FAMILY_OPTIONS = [
  { label: "기본 산세리프", value: "var(--font-geist)" },
  { label: "세리프", value: "Georgia, serif" },
  { label: "모노스페이스", value: "var(--font-geist-mono)" },
]

const editorTheme = {
  "--background": "oklch(0.975 0.012 88)",
  "--color-background": "oklch(0.975 0.012 88)",
  "--foreground": "oklch(0.31 0.045 54)",
  "--color-foreground": "oklch(0.31 0.045 54)",
  "--card": "oklch(0.988 0.007 88)",
  "--color-card": "oklch(0.988 0.007 88)",
  "--card-foreground": "oklch(0.31 0.045 54)",
  "--color-card-foreground": "oklch(0.31 0.045 54)",
  "--popover": "oklch(0.988 0.007 88)",
  "--color-popover": "oklch(0.988 0.007 88)",
  "--popover-foreground": "oklch(0.31 0.045 54)",
  "--color-popover-foreground": "oklch(0.31 0.045 54)",
  "--primary": "oklch(0.62 0.16 53)",
  "--color-primary": "oklch(0.62 0.16 53)",
  "--primary-foreground": "oklch(0.988 0.007 88)",
  "--color-primary-foreground": "oklch(0.988 0.007 88)",
  "--secondary": "oklch(0.935 0.016 84)",
  "--color-secondary": "oklch(0.935 0.016 84)",
  "--secondary-foreground": "oklch(0.31 0.045 54)",
  "--color-secondary-foreground": "oklch(0.31 0.045 54)",
  "--muted": "oklch(0.935 0.016 84)",
  "--color-muted": "oklch(0.935 0.016 84)",
  "--muted-foreground": "oklch(0.52 0.04 54)",
  "--color-muted-foreground": "oklch(0.52 0.04 54)",
  "--accent": "oklch(0.91 0.04 58)",
  "--color-accent": "oklch(0.91 0.04 58)",
  "--accent-foreground": "oklch(0.31 0.045 54)",
  "--color-accent-foreground": "oklch(0.31 0.045 54)",
  "--destructive": "oklch(0.6 0.2 25)",
  "--color-destructive": "oklch(0.6 0.2 25)",
  "--destructive-foreground": "oklch(0.988 0.007 88)",
  "--color-destructive-foreground": "oklch(0.988 0.007 88)",
  "--border": "oklch(0.86 0.02 75)",
  "--color-border": "oklch(0.86 0.02 75)",
  "--input": "oklch(0.86 0.02 75)",
  "--color-input": "oklch(0.86 0.02 75)",
  "--ring": "oklch(0.62 0.16 53)",
  "--color-ring": "oklch(0.62 0.16 53)",
  "--sidebar": "oklch(0.988 0.007 88)",
  "--color-sidebar": "oklch(0.988 0.007 88)",
  "--sidebar-foreground": "oklch(0.31 0.045 54)",
  "--color-sidebar-foreground": "oklch(0.31 0.045 54)",
  "--sidebar-primary": "oklch(0.62 0.16 53)",
  "--color-sidebar-primary": "oklch(0.62 0.16 53)",
  "--sidebar-primary-foreground": "oklch(0.988 0.007 88)",
  "--color-sidebar-primary-foreground": "oklch(0.988 0.007 88)",
  "--sidebar-accent": "oklch(0.91 0.04 58)",
  "--color-sidebar-accent": "oklch(0.91 0.04 58)",
  "--sidebar-accent-foreground": "oklch(0.31 0.045 54)",
  "--color-sidebar-accent-foreground": "oklch(0.31 0.045 54)",
  "--sidebar-border": "oklch(0.86 0.02 75)",
  "--color-sidebar-border": "oklch(0.86 0.02 75)",
  "--sidebar-ring": "oklch(0.62 0.16 53)",
  "--color-sidebar-ring": "oklch(0.62 0.16 53)",
} as Record<string, string>

function createEmptyHighlight(): HomeHighlight {
  return {
    id: Date.now().toString(),
    title: "",
    description: "",
  }
}

function createEmptyIntroImage(): HomeIntroImage {
  return {
    id: Date.now().toString(),
    url: "",
    alt: "",
    size: "md",
  }
}

export function HomeSettingsModal({ trigger }: HomeSettingsModalProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [draft, setDraft] = useState<HomeSettings>(() => getDefaultHomeSettings())
  const draftIntroImages = draft.introImages ?? []
  const draftHeroTags = draft.heroTags ?? []

  const resetAuthState = () => {
    setIsAuthenticated(false)
    setPassword("")
    setError("")
  }

  const closeDialog = () => {
    setIsOpen(false)
    resetAuthState()
    setDraft(getHomeSettings())
  }

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open)
    if (open) {
      setDraft(getHomeSettings())
    } else {
      resetAuthState()
    }
  }

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (password === ADMIN_PASSWORD) {
      setError("")
      setPassword("")
      setIsAuthenticated(true)
      setDraft(getHomeSettings())
      return
    }

    setError("비밀번호가 올바르지 않습니다.")
  }

  const handleTagChange = (value: string) => {
    setDraft((previous) => ({
      ...previous,
      heroTags: value
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    }))
  }

  const handleAddHighlight = () => {
    setDraft((previous) => {
      if (previous.highlights.length >= MAX_HIGHLIGHTS) {
        return previous
      }

      return {
        ...previous,
        highlights: [...previous.highlights, createEmptyHighlight()],
      }
    })
  }

  const handleUpdateHighlight = (id: string, field: "title" | "description", value: string) => {
    setDraft((previous) => ({
      ...previous,
      highlights: previous.highlights.map((highlight) =>
        highlight.id === id ? { ...highlight, [field]: value } : highlight
      ),
    }))
  }

  const handleRemoveHighlight = (id: string) => {
    setDraft((previous) => ({
      ...previous,
      highlights: previous.highlights.filter((highlight) => highlight.id !== id),
    }))
  }

  const handleAddIntroImage = () => {
    setDraft((previous) => {
      const introImages = previous.introImages ?? []

      if (introImages.length >= MAX_INTRO_IMAGES) {
        return previous
      }

      return {
        ...previous,
        introImages: [...introImages, createEmptyIntroImage()],
      }
    })
  }

  const handleUpdateIntroImage = (id: string, field: "url" | "alt", value: string) => {
    setDraft((previous) => ({
      ...previous,
      introImages: (previous.introImages ?? []).map((image) => (image.id === id ? { ...image, [field]: value } : image)),
    }))
  }

  const handleUpdateIntroImageSize = (id: string, size: HomeIntroImage["size"]) => {
    setDraft((previous) => ({
      ...previous,
      introImages: (previous.introImages ?? []).map((image) => (image.id === id ? { ...image, size } : image)),
    }))
  }

  const handleRemoveIntroImage = (id: string) => {
    setDraft((previous) => ({
      ...previous,
      introImages: (previous.introImages ?? []).filter((image) => image.id !== id),
    }))
  }

  const handleSave = () => {
    updateHomeSettings({
      ...draft,
      siteName: draft.siteName.trim() || "양근당파 Studio",
      heroTitle: draft.heroTitle.trim() || "양근당파 Studio",
      heroDescription: draft.heroDescription.trim() || "작품과 분위기가 먼저 머무는 포트폴리오 공간입니다.",
      heroImageUrl: draft.heroImageUrl.trim(),
      heroImageAlt: draft.heroImageAlt.trim() || "헤더 이미지",
      heroBadge: draft.heroBadge.trim() || "PORTFOLIO",
      heroTags: draft.heroTags.map((tag) => tag.trim()).filter(Boolean).slice(0, 8),
      highlights: draft.highlights
        .map((highlight) => ({
          ...highlight,
          title: highlight.title.trim(),
          description: highlight.description.trim(),
        }))
        .filter((highlight) => highlight.title || highlight.description),
      introTitle: draft.introTitle.trim() || "자기소개",
      introContent:
        draft.introContent.trim() ||
        "여기에 자기소개를 자유롭게 작성할 수 있습니다.\n줄바꿈도 저장되며, 작업 스타일이나 협업 방향을 편하게 적어두세요.",
      introImages: draft.introImages
        .map((image) => ({
          id: image.id,
          url: image.url.trim(),
          alt: image.alt.trim(),
          size: image.size === "sm" || image.size === "lg" ? image.size : "md",
        }))
        .filter((image) => image.url),
      introTextColor: draft.introTextColor.trim() || "#2c1f14",
      introFontSize: INTRO_FONT_SIZE_OPTIONS.includes(draft.introFontSize) ? draft.introFontSize : "18px",
      introFontFamily: INTRO_FONT_FAMILY_OPTIONS.some((option) => option.value === draft.introFontFamily)
        ? draft.introFontFamily
        : "var(--font-geist)",
    })

    closeDialog()
  }

  const heroTagsText = draftHeroTags.join(", ")

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <button
            type="button"
            aria-label="설정 열기"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#d7b18d] bg-[#fff8f0] text-[#8b552e] shadow-sm transition-colors hover:bg-[#fff3e5]"
          >
            <Settings2 className="h-4 w-4" />
          </button>
        )}
      </DialogTrigger>

      <DialogContent
        className="sm:max-w-5xl overflow-hidden border border-[#d7b18d] bg-[#fbf4ea] p-0 text-[#553521] shadow-[0_28px_120px_rgba(132,79,38,0.2)]"
        style={editorTheme as React.CSSProperties}
      >
        {!isAuthenticated ? (
          <div className="p-6 sm:p-8">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-[#553521]">
                  <Lock className="h-5 w-5" />
                  메인홈 편집
                </DialogTitle>
                <DialogDescription className="text-[#8a6547]">
                  관리자 비밀번호를 입력하면 설정 화면이 열립니다. 이 화면은 편집할 때만 보입니다.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handlePasswordSubmit} className="mt-6 space-y-4">
                <div className="space-y-2">
                  <Input
                    type="password"
                    placeholder="비밀번호 입력"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value)
                      setError("")
                    }}
                  />
                  {error && <p className="text-sm text-destructive">{error}</p>}
                </div>

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={closeDialog}>
                    취소
                  </Button>
                  <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90">
                    확인
                  </Button>
                </div>
              </form>
          </div>
        ) : (
          <div className="grid max-h-[90vh] lg:grid-cols-[0.95fr_1.05fr]">
            <div className="border-b border-[#e4c4a1] bg-[linear-gradient(180deg,#f7eadb,#edd1ae)] p-6 sm:p-8 lg:border-b-0 lg:border-r">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-[#553521]">
                  <Sparkles className="h-5 w-5 text-[#d06d1d]" />
                  메인홈 꾸미기
                </DialogTitle>
                <DialogDescription className="text-[#8a6547]">
                  텍스트와 이미지 주소만 바꾸는 편집기입니다. 홈페이지와 비슷한 톤으로 유지하되, 내용은 더 또렷하게 보이도록 정리했습니다.
                </DialogDescription>
              </DialogHeader>

              <div className="mt-6 space-y-4">
                <div className="overflow-hidden rounded-[1.8rem] border border-[#dfbf9b] bg-[#fff9f2] shadow-sm">
                  {draft.heroImageUrl ? (
                    typeof resolveSelectableSiteImage(draft.heroImageUrl) === "string" ? (
                      <img
                        src={draft.heroImageUrl}
                        alt={draft.heroImageAlt}
                        className="h-60 w-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <Image
                        src={resolveSelectableSiteImage(draft.heroImageUrl)}
                        alt={draft.heroImageAlt}
                        className="h-60 w-full object-cover"
                      />
                    )
                  ) : (
                    <div className="flex h-60 flex-col justify-between bg-[linear-gradient(135deg,#e9d3be,#fff9f2)] p-6">
                      <div className="flex items-center gap-2 text-sm font-medium text-[#8a6547]">
                        <ImageIcon className="h-4 w-4" />
                        헤더 이미지 미등록
                      </div>
                      <div className="space-y-2">
                        <div className="text-2xl font-black text-[#553521]">{draft.siteName}</div>
                        <p className="max-w-sm text-sm leading-relaxed text-[#8a6547]">
                          이미지를 넣으면 이 자리에서 바로 확인할 수 있습니다.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="rounded-[1.5rem] border border-[#dfbf9b] bg-[#fff9f2] p-4 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#c66d1e]">Live preview</p>
                  <h4
                    className="mt-2 text-2xl font-black tracking-tight text-[#553521]"
                    style={{ color: draft.introTextColor, fontFamily: draft.introFontFamily }}
                  >
                    {draft.introTitle || "자기소개"}
                  </h4>
                  <p
                    className="mt-3 whitespace-pre-line leading-relaxed text-[#6d4a31]"
                    style={{
                      color: draft.introTextColor,
                      fontSize: draft.introFontSize,
                      fontFamily: draft.introFontFamily,
                    }}
                  >
                    {draft.introContent || "여기에 자기소개를 자유롭게 작성할 수 있습니다."}
                  </p>
                </div>
              </div>
            </div>

            <div className="max-h-[90vh] overflow-y-auto p-6 sm:p-8">
              <div className="space-y-8">
                <section className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-[#553521]">사이트 이름</label>
                      <Input
                        value={draft.siteName}
                        onChange={(event) => setDraft((previous) => ({ ...previous, siteName: event.target.value }))}
                        placeholder="양근당파 Studio"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-[#553521]">헤더 제목</label>
                      <Input
                        value={draft.heroTitle}
                        onChange={(event) => setDraft((previous) => ({ ...previous, heroTitle: event.target.value }))}
                        placeholder="양근당파 Studio"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-[#553521]">헤더 설명</label>
                    <Textarea
                      value={draft.heroDescription}
                      onChange={(event) => setDraft((previous) => ({ ...previous, heroDescription: event.target.value }))}
                      rows={4}
                      placeholder="메인 화면 설명"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-[#553521]">배지 문구</label>
                      <Input
                        value={draft.heroBadge}
                        onChange={(event) => setDraft((previous) => ({ ...previous, heroBadge: event.target.value }))}
                        placeholder="PORTFOLIO"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-[#553521]">태그</label>
                      <Input
                        value={heroTagsText}
                        onChange={(event) => handleTagChange(event.target.value)}
                        placeholder="쉼표로 구분해서 입력"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-[#553521]">헤더 이미지 주소</label>
                      <Input
                        value={draft.heroImageUrl}
                        onChange={(event) => setDraft((previous) => ({ ...previous, heroImageUrl: event.target.value }))}
                        placeholder="/hero.webp 또는 https://..."
                      />
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {selectableSiteImages.map((asset) => (
                          <button
                            key={asset.value}
                            type="button"
                            onClick={() => setDraft((previous) => ({ ...previous, heroImageUrl: asset.value, heroImageAlt: asset.label }))}
                            className={`overflow-hidden rounded-xl border bg-[#fffdf9] text-left transition-all ${draft.heroImageUrl === asset.value ? "border-[#d06d1d] ring-2 ring-[#d06d1d]/20" : "border-[#dfbf9b] hover:border-[#d06d1d]/40"}`}
                          >
                            <div className="relative aspect-square bg-muted/30">
                              <Image src={asset.source} alt={asset.label} fill className="object-cover" />
                            </div>
                            <div className="px-2 py-2 text-xs font-medium text-[#553521]">{asset.label}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-[#553521]">이미지 설명</label>
                      <Input
                        value={draft.heroImageAlt}
                        onChange={(event) => setDraft((previous) => ({ ...previous, heroImageAlt: event.target.value }))}
                        placeholder="이미지 설명"
                      />
                    </div>
                  </div>
                </section>

                <section className="space-y-5 border-t border-[#e4c4a1] pt-6">
                  <div className="flex items-center gap-2">
                    <Type className="h-5 w-5 text-[#d06d1d]" />
                    <div>
                      <h3 className="text-lg font-semibold text-[#553521]">자기소개 작성란</h3>
                      <p className="text-sm text-[#8a6547]">
                        홈 화면에 노출되는 자기소개 문구, 이미지, 글자 스타일을 설정합니다.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-[#553521]">자기소개 제목</label>
                        <Input
                          value={draft.introTitle}
                          onChange={(event) => setDraft((previous) => ({ ...previous, introTitle: event.target.value }))}
                          placeholder="자기소개"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium text-[#553521]">자기소개 내용</label>
                        <Textarea
                          value={draft.introContent}
                          onChange={(event) => setDraft((previous) => ({ ...previous, introContent: event.target.value }))}
                          rows={8}
                          placeholder="자기소개를 자유롭게 작성하세요"
                        />
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <div className="space-y-2">
                          <label className="flex items-center gap-2 text-sm font-medium text-[#553521]">
                            <Palette className="h-4 w-4 text-[#d06d1d]" />
                            글자색
                          </label>
                          <Input
                            type="color"
                            value={draft.introTextColor}
                            onChange={(event) => setDraft((previous) => ({ ...previous, introTextColor: event.target.value }))}
                            className="h-10 p-1"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium text-[#553521]">글자 크기</label>
                          <select
                            value={draft.introFontSize}
                            onChange={(event) => setDraft((previous) => ({ ...previous, introFontSize: event.target.value }))}
                            className="h-10 w-full rounded-md border border-[#d7b18d] bg-[#fffaf4] px-3 py-2 text-sm outline-none"
                          >
                            {INTRO_FONT_SIZE_OPTIONS.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium text-[#553521]">폰트</label>
                          <select
                            value={draft.introFontFamily}
                            onChange={(event) => setDraft((previous) => ({ ...previous, introFontFamily: event.target.value }))}
                            className="h-10 w-full rounded-md border border-[#d7b18d] bg-[#fffaf4] px-3 py-2 text-sm outline-none"
                          >
                            {INTRO_FONT_FAMILY_OPTIONS.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 rounded-2xl border border-[#dfbf9b] bg-[#fff9f2] p-4 shadow-sm">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-sm font-medium text-[#553521]">
                          <ImageIcon className="h-4 w-4 text-[#d06d1d]" />
                          이미지 자유 추가
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleAddIntroImage}
                          disabled={draftIntroImages.length >= MAX_INTRO_IMAGES}
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          이미지 추가
                        </Button>
                      </div>

                      <div className="grid gap-3">
                        {draftIntroImages.length > 0 ? (
                          draftIntroImages.map((image, index) => (
                            <div key={image.id} className="rounded-xl border border-[#dfbf9b] bg-[#fffdf9] p-3 shadow-sm">
                              <div className="mb-3 flex items-center justify-between gap-3">
                                <Badge variant="secondary" className="rounded-full">
                                  {index + 1}
                                </Badge>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRemoveIntroImage(image.id)}
                                  className="text-[#8a6547] hover:text-destructive"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  삭제
                                </Button>
                              </div>

                              <div className="space-y-3">
                                <div className="space-y-2">
                                  <label className="text-sm font-medium text-[#553521]">이미지 주소</label>
                                  <Input
                                    value={image.url}
                                    onChange={(event) => handleUpdateIntroImage(image.id, "url", event.target.value)}
                                    placeholder="/image.webp 또는 https://..."
                                  />
                                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                    {selectableSiteImages.map((asset) => (
                                      <button
                                        key={asset.value}
                                        type="button"
                                        onClick={() => handleUpdateIntroImage(image.id, "url", asset.value)}
                                        className={`overflow-hidden rounded-xl border text-left transition-all ${image.url === asset.value ? "border-[#d06d1d] ring-2 ring-[#d06d1d]/20" : "border-[#c9ab84] hover:border-[#d06d1d]/40"}`}
                                      >
                                        <div className="relative aspect-square bg-muted/30">
                                          <Image src={asset.source} alt={asset.label} fill className="object-cover" />
                                        </div>
                                        <div className="px-2 py-2 text-xs font-medium text-[#553521]">{asset.label}</div>
                                      </button>
                                    ))}
                                  </div>
                                </div>

                                <div className="space-y-2">
                                  <label className="text-sm font-medium text-[#553521]">이미지 설명</label>
                                  <Input
                                    value={image.alt}
                                    onChange={(event) => handleUpdateIntroImage(image.id, "alt", event.target.value)}
                                    placeholder="이미지 설명"
                                  />
                                </div>

                                <div className="space-y-2">
                                  <label className="text-sm font-medium text-[#553521]">썸내일 크기</label>
                                  <div className="grid grid-cols-3 gap-2">
                                    {INTRO_IMAGE_SIZE_OPTIONS.map((option) => (
                                      <button
                                        key={option.value}
                                        type="button"
                                        onClick={() => handleUpdateIntroImageSize(image.id, option.value as HomeIntroImage["size"])}
                                        className={`rounded-xl border px-3 py-2 text-sm transition-all ${image.size === option.value ? "border-[#d06d1d] bg-[#fff2df] text-[#7a4317]" : "border-[#c9ab84] bg-[#fffdf9] text-[#6a3c1f] hover:border-[#d06d1d]/40"}`}
                                      >
                                        {option.label}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="rounded-xl border border-dashed border-[#d7b18d] bg-[#fff7ef] p-4 text-sm text-[#8a6547]">
                            아직 추가된 이미지가 없습니다. 이미지를 자유롭게 여러 개 넣을 수 있습니다.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[1.5rem] border border-[#dfbf9b] bg-[#fffaf5] p-5">
                    <div className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.25em] text-[#c66d1e]">
                      미리보기
                    </div>
                    <h4
                      className="mb-3 text-2xl font-black tracking-tight text-[#553521]"
                      style={{ color: draft.introTextColor, fontFamily: draft.introFontFamily }}
                    >
                      {draft.introTitle || "자기소개"}
                    </h4>
                    <p
                      className="whitespace-pre-line leading-relaxed text-[#6d4a31]"
                      style={{
                        color: draft.introTextColor,
                        fontSize: draft.introFontSize,
                        fontFamily: draft.introFontFamily,
                      }}
                    >
                      {draft.introContent || "여기에 자기소개를 자유롭게 작성할 수 있습니다."}
                    </p>
                  </div>
                </section>

                <section className="space-y-4 border-t border-[#e4c4a1] pt-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-[#553521]">추가 항목</h3>
                      <p className="text-sm text-[#8a6547]">홈 화면에 자유롭게 보여줄 카드형 항목입니다.</p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddHighlight}
                      disabled={draft.highlights.length >= MAX_HIGHLIGHTS}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      항목 추가
                    </Button>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    {draft.highlights.map((highlight, index) => (
                      <div key={highlight.id} className="rounded-2xl border border-[#dfbf9b] bg-[#fffaf5] p-4 shadow-sm">
                        <div className="mb-3 flex items-center justify-between gap-3">
                          <Badge variant="secondary" className="rounded-full">
                            {index + 1}
                          </Badge>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveHighlight(highlight.id)}
                            className="text-[#8a6547] hover:text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            삭제
                          </Button>
                        </div>

                        <div className="space-y-3">
                          <div className="space-y-2">
                            <label className="text-sm font-medium text-[#553521]">제목</label>
                            <Input
                              value={highlight.title}
                              onChange={(event) => handleUpdateHighlight(highlight.id, "title", event.target.value)}
                              placeholder="항목 제목"
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-sm font-medium text-[#553521]">설명</label>
                            <Textarea
                              value={highlight.description}
                              onChange={(event) => handleUpdateHighlight(highlight.id, "description", event.target.value)}
                              rows={3}
                              placeholder="항목 설명"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <div className="flex flex-col-reverse gap-3 border-t border-[#e4c4a1] pt-4 sm:flex-row sm:justify-end">
                  <Button type="button" variant="outline" onClick={closeDialog}>
                    <X className="mr-2 h-4 w-4" />
                    닫기
                  </Button>
                  <Button type="button" onClick={handleSave} className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <Save className="mr-2 h-4 w-4" />
                    저장
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}