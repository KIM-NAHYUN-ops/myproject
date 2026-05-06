import type { StaticImageData } from "next/image"

import qw1 from "../assets/qw1.png"
import qw2 from "../assets/qw2.png"
import qw3 from "../assets/qw3.png"
import qw4 from "../assets/qw4.png"
import portfolioPreview from "../assets/포폴넣울 (2).jpg"

export interface SelectableSiteImage {
  value: string
  label: string
  source: StaticImageData
}

export const selectableSiteImages: SelectableSiteImage[] = [
  { value: "asset:qw1", label: "qw1", source: qw1 },
  { value: "asset:qw2", label: "qw2", source: qw2 },
  { value: "asset:qw3", label: "qw3", source: qw3 },
  { value: "asset:qw4", label: "qw4", source: qw4 },
  { value: "asset:portfolio-preview", label: "포폴넣울", source: portfolioPreview },
]

export function resolveSelectableSiteImage(value: string): string | StaticImageData {
  const asset = selectableSiteImages.find((item) => item.value === value)

  return asset?.source ?? value
}