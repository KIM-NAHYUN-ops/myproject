"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field"
import { addPost, type Post } from "@/lib/store"
import { selectableSiteImages, resolveSelectableSiteImage } from "@/lib/site-assets"
import Image from "@/components/image"

interface PostFormProps {
  isOpen: boolean
  onClose: () => void
  category: Post['category']
  onSuccess: () => void
  dialogTitle?: string
  dialogDescription?: string
  submitLabel?: string
}

export function PostForm({ isOpen, onClose, category, onSuccess, dialogTitle, dialogDescription, submitLabel }: PostFormProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [imageUrl, setImageUrl] = useState("")

  const getCategoryName = () => {
    switch (category) {
      case 'illustration': return '일러스트'
      case 'long-comic': return '장편만화'
      case 'short-comic': return '단편만화'
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !description.trim() || !imageUrl.trim()) return

    const resolvedImage = resolveSelectableSiteImage(imageUrl)
    const storedImageUrl = typeof resolvedImage === "string" ? resolvedImage : resolvedImage.src

    addPost({
      title,
      description,
      images: [storedImageUrl],
      thumbnailUrl: storedImageUrl,
      category,
      episodes: category === 'long-comic' ? [] : undefined
    })

    setTitle("")
    setDescription("")
    setImageUrl("")
    onSuccess()
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{dialogTitle || `새 ${getCategoryName()} 등록`}</DialogTitle>
          <DialogDescription>
            {dialogDescription || "새로운 작품 정보를 입력해주세요."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel>제목</FieldLabel>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="작품 제목"
                required
              />
            </Field>
            <Field>
              <FieldLabel>설명</FieldLabel>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="작품 설명"
                rows={3}
                required
              />
            </Field>
            <Field>
              <FieldLabel>이미지 URL</FieldLabel>
              <Input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
                required
              />
              <div className="mt-3 space-y-2">
                <p className="text-xs font-medium text-muted-foreground">사이트 자산에서 바로 선택</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {selectableSiteImages.map((asset) => (
                    <button
                      key={asset.value}
                      type="button"
                      onClick={() => setImageUrl(asset.value)}
                      className={`overflow-hidden rounded-xl border text-left transition-all ${imageUrl === asset.value ? "border-primary ring-2 ring-primary/30" : "border-border hover:border-primary/40"}`}
                    >
                      <div className="relative aspect-square bg-muted/30">
                        <Image src={asset.source} alt={asset.label} fill className="object-cover" />
                      </div>
                      <div className="px-2 py-2 text-xs font-medium text-foreground">{asset.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            </Field>
          </FieldGroup>
          <div className="flex justify-end gap-2 mt-6">
            <Button type="button" variant="outline" onClick={onClose}>
              취소
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">
              {submitLabel || "등록"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
