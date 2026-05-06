"use client"

import { useState, useEffect } from "react"
import { PageLayout } from "@/components/page-layout"
import { AdminModal } from "@/components/admin-modal"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { getProfile, updateProfile, type Profile } from "@/lib/store"
import { User, Mail, Palette, Edit, Save, X } from "lucide-react"

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [editForm, setEditForm] = useState<Profile | null>(null)
  const [newSkill, setNewSkill] = useState("")

  useEffect(() => {
    setProfile(getProfile())
  }, [])

  const handleEditStart = () => {
    setEditForm(profile)
    setIsEditing(true)
  }

  const handleSave = () => {
    if (editForm) {
      const updated = updateProfile(editForm)
      setProfile(updated)
      setIsEditing(false)
      setEditForm(null)
    }
  }

  const handleCancel = () => {
    setIsEditing(false)
    setEditForm(null)
  }

  const handleAddSkill = () => {
    if (newSkill.trim() && editForm) {
      setEditForm({
        ...editForm,
        skills: [...editForm.skills, newSkill.trim()]
      })
      setNewSkill("")
    }
  }

  const handleRemoveSkill = (index: number) => {
    if (editForm) {
      setEditForm({
        ...editForm,
        skills: editForm.skills.filter((_, i) => i !== index)
      })
    }
  }

  if (!profile) return null

  return (
    <PageLayout>
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">작가 프로필</h1>
          {!isEditing && (
            <AdminModal 
              onSuccess={handleEditStart}
              trigger={
                <Button variant="outline" size="sm">
                  <Edit className="w-4 h-4 mr-2" />
                  수정
                </Button>
              }
            />
          )}
        </div>

        <div className="space-y-6">
          {/* Profile Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
                  <User className="w-10 h-10 text-primary" />
                </div>
                <div className="flex-1">
                  {isEditing ? (
                    <Input
                      value={editForm?.name || ""}
                      onChange={(e) => setEditForm(prev => prev ? {...prev, name: e.target.value} : null)}
                      className="text-xl font-bold mb-2"
                      placeholder="작가명"
                    />
                  ) : (
                    <CardTitle className="text-2xl">{profile.name}</CardTitle>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Bio */}
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-2">소개</h3>
                {isEditing ? (
                  <Textarea
                    value={editForm?.bio || ""}
                    onChange={(e) => setEditForm(prev => prev ? {...prev, bio: e.target.value} : null)}
                    rows={4}
                    placeholder="자기소개를 입력하세요"
                  />
                ) : (
                  <p className="text-foreground leading-relaxed">{profile.bio}</p>
                )}
              </div>

              {/* Skills */}
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                  <Palette className="w-4 h-4" />
                  전문 분야
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(isEditing ? editForm?.skills : profile.skills)?.map((skill, index) => (
                    <Badge 
                      key={index} 
                      variant="secondary"
                      className="bg-primary/10 text-primary hover:bg-primary/20"
                    >
                      {skill}
                      {isEditing && (
                        <button
                          onClick={() => handleRemoveSkill(index)}
                          className="ml-2 hover:text-destructive"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </Badge>
                  ))}
                </div>
                {isEditing && (
                  <div className="flex gap-2 mt-3">
                    <Input
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      placeholder="새 스킬 추가"
                      className="flex-1"
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddSkill())}
                    />
                    <Button type="button" onClick={handleAddSkill} size="sm">
                      추가
                    </Button>
                  </div>
                )}
              </div>

              {/* Contact */}
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  연락처
                </h3>
                {isEditing ? (
                  <Input
                    value={editForm?.contact || ""}
                    onChange={(e) => setEditForm(prev => prev ? {...prev, contact: e.target.value} : null)}
                    placeholder="이메일 주소"
                  />
                ) : (
                  <p className="text-foreground">{profile.contact}</p>
                )}
              </div>

              {/* Edit Actions */}
              {isEditing && (
                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button variant="outline" onClick={handleCancel}>
                    <X className="w-4 h-4 mr-2" />
                    취소
                  </Button>
                  <Button onClick={handleSave} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                    <Save className="w-4 h-4 mr-2" />
                    저장
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageLayout>
  )
}
