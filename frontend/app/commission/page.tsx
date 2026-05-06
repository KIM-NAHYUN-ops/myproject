"use client"

import { useState, useEffect } from "react"
import { PageLayout } from "@/components/page-layout"
import { AdminModal } from "@/components/admin-modal"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field"
import { 
  getCommissionTypes, 
  addCommissionType, 
  updateCommissionType,
  deleteCommissionType,
  type CommissionType 
} from "@/lib/store"
import { Plus, Clock, Banknote, Edit, Trash2, X, CheckCircle, XCircle } from "lucide-react"
import { Empty, EmptyTitle, EmptyDescription, EmptyMedia } from "@/components/ui/empty"

export default function CommissionPage() {
  const [types, setTypes] = useState<CommissionType[]>([])
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingType, setEditingType] = useState<CommissionType | null>(null)
  const [isDeleteMode, setIsDeleteMode] = useState(false)
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    turnaround: "",
    available: true
  })

  const loadTypes = () => {
    setTypes(getCommissionTypes())
  }

  useEffect(() => {
    loadTypes()
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.description.trim()) return

    if (editingType) {
      updateCommissionType(editingType.id, form)
    } else {
      addCommissionType(form)
    }

    setForm({ name: "", description: "", price: "", turnaround: "", available: true })
    setEditingType(null)
    setIsFormOpen(false)
    loadTypes()
  }

  const handleEdit = (type: CommissionType) => {
    setEditingType(type)
    setForm({
      name: type.name,
      description: type.description,
      price: type.price,
      turnaround: type.turnaround,
      available: type.available
    })
    setIsFormOpen(true)
  }

  const handleDelete = (id: string) => {
    deleteCommissionType(id)
    loadTypes()
    setIsDeleteMode(false)
  }

  const handleToggleAvailable = (type: CommissionType) => {
    updateCommissionType(type.id, { available: !type.available })
    loadTypes()
  }

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">커미션 신청</h1>
            <p className="text-muted-foreground mt-1">커미션 유형과 가격 안내</p>
          </div>
          <div className="flex gap-2">
            {types.length > 0 && (
              <AdminModal
                onSuccess={() => setIsDeleteMode(true)}
                dialogTitle="커미션 신청 인증"
                dialogDescription="커미션 항목을 추가하거나 삭제하려면 비밀번호를 입력하세요."
                trigger={
                  <Button variant="outline" size="sm">
                    <Trash2 className="w-4 h-4 mr-2" />
                    삭제
                  </Button>
                }
              />
            )}
            <AdminModal 
              onSuccess={() => {
                setEditingType(null)
                setForm({ name: "", description: "", price: "", turnaround: "", available: true })
                setIsFormOpen(true)
              }} 
              dialogTitle="커미션 신청 인증"
              dialogDescription="커미션 유형을 추가하려면 비밀번호를 입력하세요."
              trigger={
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                  <Plus className="w-4 h-4 mr-2" />
                  커미션 추가
                </Button>
              }
            />
          </div>
        </div>

        {/* Notice Card */}
        <Card className="mb-8 bg-secondary/30 border-primary/20">
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <span className="text-sm font-bold text-primary">!</span>
              </div>
              <div className="text-sm">
                <p className="font-medium mb-1">커미션 신청 안내</p>
                <p className="text-muted-foreground">
                  커미션 신청은 이메일 또는 SNS DM으로 받고 있습니다. 
                  원하시는 유형과 레퍼런스 자료를 함께 보내주세요.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {types.length === 0 ? (
          <Empty>
            <EmptyMedia />
            <EmptyTitle>등록된 커미션 유형이 없습니다</EmptyTitle>
            <EmptyDescription>
              새로운 커미션을 등록해보세요.
            </EmptyDescription>
          </Empty>
        ) : (
          <div className="grid gap-4">
            {types.map((type) => (
              <Card 
                key={type.id} 
                className={`relative transition-all duration-200 ${
                  type.available ? 'hover:shadow-md' : 'opacity-60'
                }`}
              >
                {isDeleteMode && (
                  <button
                    onClick={() => handleDelete(type.id)}
                    className="absolute top-3 right-3 w-8 h-8 bg-destructive text-white rounded-full flex items-center justify-center hover:bg-destructive/90 z-10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <CardTitle className="text-lg">{type.name}</CardTitle>
                        {type.available ? (
                          <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            신청 가능
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-muted">
                            <XCircle className="w-3 h-3 mr-1" />
                            마감
                          </Badge>
                        )}
                      </div>
                      <CardDescription>{type.description}</CardDescription>
                    </div>
                    {!isDeleteMode && (
                      <AdminModal
                        onSuccess={() => handleEdit(type)}
                        trigger={
                          <Button variant="ghost" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                        }
                      />
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-4 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Banknote className="w-4 h-4" />
                      <span className="font-medium text-foreground">{type.price}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>{type.turnaround}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {isDeleteMode && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
            <Button onClick={() => setIsDeleteMode(false)} variant="outline">
              삭제 모드 종료
            </Button>
          </div>
        )}

        {/* Add/Edit Modal */}
        <Dialog open={isFormOpen} onOpenChange={(open) => {
          setIsFormOpen(open)
          if (!open) {
            setEditingType(null)
            setForm({ name: "", description: "", price: "", turnaround: "", available: true })
          }
        }}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingType ? '커미션 신청 편집' : '새 커미션 신청 추가'}
              </DialogTitle>
              <DialogDescription>
                커미션 유형 정보를 입력해주세요.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <FieldGroup>
                <Field>
                  <FieldLabel>유형 이름</FieldLabel>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="예: 아이콘 커미션"
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel>설명</FieldLabel>
                  <Textarea
                    value={form.description}
                    onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="커미션 내용에 대한 설명"
                    rows={3}
                    required
                  />
                </Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field>
                    <FieldLabel>가격</FieldLabel>
                    <Input
                      value={form.price}
                      onChange={(e) => setForm(prev => ({ ...prev, price: e.target.value }))}
                      placeholder="예: 30,000원~"
                    />
                  </Field>
                  <Field>
                    <FieldLabel>작업 기간</FieldLabel>
                    <Input
                      value={form.turnaround}
                      onChange={(e) => setForm(prev => ({ ...prev, turnaround: e.target.value }))}
                      placeholder="예: 3-5일"
                    />
                  </Field>
                </div>
                <Field>
                  <div className="flex items-center justify-between">
                    <FieldLabel className="mb-0">신청 가능 여부</FieldLabel>
                    <Switch
                      checked={form.available}
                      onCheckedChange={(checked) => setForm(prev => ({ ...prev, available: checked }))}
                    />
                  </div>
                </Field>
              </FieldGroup>
              <div className="flex justify-end gap-2 mt-6">
                <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
                  취소
                </Button>
                <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                  {editingType ? '수정' : '추가'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </PageLayout>
  )
}
