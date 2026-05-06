"use client"

import { useEffect, useState } from "react"

interface Sparkle {
  id: number
  x: number
  y: number
  size: number
  delay: number
}

export function SparkleBackground() {
  const [sparkles, setSparkles] = useState<Sparkle[]>([])

  useEffect(() => {
    const newSparkles: Sparkle[] = []
    for (let i = 0; i < 20; i++) {
      newSparkles.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 8 + 4,
        delay: Math.random() * 3,
      })
    }
    setSparkles(newSparkles)
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {sparkles.map((sparkle) => (
        <div
          key={sparkle.id}
          className="absolute"
          style={{
            left: `${sparkle.x}%`,
            top: `${sparkle.y}%`,
            width: sparkle.size,
            height: sparkle.size,
            animation: `star-twinkle 2s ease-in-out infinite`,
            animationDelay: `${sparkle.delay}s`,
          }}
        >
          <StarIcon size={sparkle.size} />
        </div>
      ))}
    </div>
  )
}

function StarIcon({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className="text-primary/40"
    >
      <path
        d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function GlowingOrb({ className = "" }: { className?: string }) {
  return (
    <div
      className={`absolute rounded-full bg-primary/20 blur-3xl animate-pulse ${className}`}
    />
  )
}

export function FloatingStars() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <div className="absolute top-20 left-10 animate-float" style={{ animationDelay: "0s" }}>
        <StarIcon size={16} />
      </div>
      <div className="absolute top-40 right-20 animate-float" style={{ animationDelay: "0.5s" }}>
        <StarIcon size={12} />
      </div>
      <div className="absolute bottom-32 left-1/4 animate-float" style={{ animationDelay: "1s" }}>
        <StarIcon size={14} />
      </div>
      <div className="absolute top-1/3 right-1/3 animate-float" style={{ animationDelay: "1.5s" }}>
        <StarIcon size={10} />
      </div>
    </div>
  )
}

export function ShimmerText({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`relative inline-block ${className}`}>
      <span className="relative z-10">{children}</span>
      <span className="absolute inset-0 animate-shimmer opacity-50" />
    </span>
  )
}
