import * as React from "react"

import { cn } from "@/lib/utils"

type AppImageProps = React.ImgHTMLAttributes<HTMLImageElement> & {
  fill?: boolean
  priority?: boolean
}

export function Image({
  fill = false,
  priority = false,
  className,
  style,
  loading,
  src,
  alt,
  ...props
}: AppImageProps) {
  const resolvedLoading = priority ? "eager" : loading ?? "lazy"

  if (fill) {
    return (
      <img
        src={String(src)}
        alt={alt}
        className={cn("absolute inset-0 h-full w-full", className)}
        style={{ objectFit: "cover", ...style }}
        loading={resolvedLoading}
        decoding={props.decoding ?? "async"}
        {...props}
      />
    )
  }

  return (
    <img
      src={String(src)}
      alt={alt}
      className={className}
      style={style}
      loading={resolvedLoading}
      decoding={props.decoding ?? "async"}
      {...props}
    />
  )
}

export default Image
