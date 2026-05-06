"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Lock } from "lucide-react"

interface AdminModalProps {
  onSuccess: () => void
  trigger?: React.ReactNode
  dialogTitle?: string
  dialogDescription?: string
}

const ADMIN_PASSWORD = "0924"

export function AdminModal({ onSuccess, trigger, dialogTitle, dialogDescription }: AdminModalProps) {
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isOpen, setIsOpen] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (password === ADMIN_PASSWORD) {
      setError("")
      setPassword("")
      setIsOpen(false)
      onSuccess()
    } else {
      setError("비밀번호가 올바르지 않습니다.")
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Lock className="w-4 h-4 mr-2" />
            인증
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="w-5 h-5" />
            {dialogTitle || "관리자 인증"}
          </DialogTitle>
          <DialogDescription>
            {dialogDescription || "게시글을 등록하려면 관리자 비밀번호를 입력하세요."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Input
              type="password"
              placeholder="비밀번호 입력"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setError("")
              }}
              className="bg-input"
            />
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
            >
              취소
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">
              확인
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
