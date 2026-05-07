"use client"

import { useState, useEffect } from "react"
import Image from "@/components/image"
import { PageLayout } from "@/components/page-layout"
import { AdminModal } from "@/components/admin-modal"
import { PostForm } from "@/components/post-form"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field"
import { getPostsByCategory, deletePost, addEpisode, type Post, type Episode } from "@/lib/store"
import { Plus, Calendar, Trash2, X, BookOpen, ChevronRight, ArrowLeft } from "lucide-react"
import { Empty, EmptyTitle, EmptyDescription, EmptyMedia } from "@/components/ui/empty"

export default function LongComicsPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null)
  const [isDeleteMode, setIsDeleteMode] = useState(false)
  const [isAddEpisodeOpen, setIsAddEpisodeOpen] = useState(false)
  const [newEpisode, setNewEpisode] = useState({ title: "", imageUrl: "" })

  const loadPosts = () => {
    setPosts(getPostsByCategory('long-comic'))
  }

  useEffect(() => {
    loadPosts()
  }, [])

  const handleDelete = (id: string) => {
    deletePost(id)
    loadPosts()
    setIsDeleteMode(false)
  }

  const handleAddEpisode = () => {
    if (!selectedPost || !newEpisode.title.trim() || !newEpisode.imageUrl.trim()) return
    
    addEpisode(selectedPost.id, {
      title: newEpisode.title,
      images: [newEpisode.imageUrl]
    })
    
    setNewEpisode({ title: "", imageUrl: "" })
    setIsAddEpisodeOpen(false)
    loadPosts()
    // Refresh selected post
    const updatedPost = posts.find(p => p.id === selectedPost.id)
    if (updatedPost) setSelectedPost(updatedPost)
  }

  return (
    <PageLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">장편만화</h1>
            <p className="text-muted-foreground mt-1">연재 중인 장편만화 시리즈</p>
          </div>
          <div className="flex gap-2">
            {posts.length > 0 && (
              <AdminModal
                onSuccess={() => setIsDeleteMode(true)}
                dialogTitle="장편만화 인증"
                dialogDescription="장편만화를 추가하거나 삭제하려면 비밀번호를 입력하세요."
                trigger={
                  <Button variant="outline" size="sm">
                    <Trash2 className="w-4 h-4 mr-2" />
                    삭제
                  </Button>
                }
              />
            )}
            <AdminModal
              onSuccess={() => setIsFormOpen(true)}
              dialogTitle="장편만화 인증"
              dialogDescription="장편만화를 추가하려면 비밀번호를 입력하세요."
            />
          </div>
        </div>

        {posts.length === 0 ? (
          <Empty>
            <EmptyMedia />
            <EmptyTitle>등록된 장편만화가 없습니다</EmptyTitle>
            <EmptyDescription>
              새로운 장편만화를 등록해보세요.
            </EmptyDescription>
          </Empty>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <Card 
                key={post.id} 
                className="group overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-[1.02]"
                onClick={() => !isDeleteMode && setSelectedPost(post)}
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                  <Image
                    src={post.images?.[0] || post.thumbnailUrl || "/empty-state.png"}
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    loading="lazy"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {isDeleteMode && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(post.id)
                      }}
                      className="absolute top-2 right-2 w-8 h-8 bg-destructive text-white rounded-full flex items-center justify-center hover:bg-destructive/90"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <Badge className="absolute bottom-2 left-2 bg-primary text-primary-foreground">
                    <BookOpen className="w-3 h-3 mr-1" />
                    {post.episodes?.length || 0}화
                  </Badge>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-foreground mb-1">{post.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">{post.description}</p>
                  <div className="flex items-center gap-1 mt-3 text-xs text-muted-foreground">
                    <Calendar className="w-3 h-3" />
                    {post.createdAt}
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

        {/* Comic Detail Modal */}
        <Dialog open={!!selectedPost && !selectedEpisode} onOpenChange={() => setSelectedPost(null)}>
          <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {selectedPost?.title}
                <Badge variant="secondary">{selectedPost?.episodes?.length || 0}화</Badge>
              </DialogTitle>
              <DialogDescription>{selectedPost?.description}</DialogDescription>
            </DialogHeader>
            {selectedPost && (
              <div className="space-y-4">
                <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
                  <Image
                    src={selectedPost.images?.[0] || selectedPost.thumbnailUrl || "/empty-state.png"}
                    alt={selectedPost.title}
                    fill
                    className="object-cover"
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">회차 목록</h4>
                  <AdminModal
                    onSuccess={() => setIsAddEpisodeOpen(true)}
                    trigger={
                      <Button size="sm" variant="outline">
                        <Plus className="w-4 h-4 mr-1" />
                        회차 추가
                      </Button>
                    }
                  />
                </div>

                {(!selectedPost.episodes || selectedPost.episodes.length === 0) ? (
                  <p className="text-center text-muted-foreground py-8">
                    아직 등록된 회차가 없습니다.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedPost.episodes.map((episode) => (
                      <button
                        key={episode.id}
                        onClick={() => setSelectedEpisode(episode)}
                        className="w-full flex items-center gap-4 p-3 rounded-lg border border-border hover:bg-accent transition-colors text-left"
                      >
                        <div className="relative w-16 h-20 rounded overflow-hidden bg-muted shrink-0">
                          <Image
                            src={episode.images?.[0] || "/empty-state.png"}
                            alt={episode.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h5 className="font-medium truncate">{episode.title}</h5>
                          <p className="text-sm text-muted-foreground">{episode.createdAt}</p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-muted-foreground" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Episode Viewer */}
        <Dialog open={!!selectedEpisode} onOpenChange={() => setSelectedEpisode(null)}>
          <DialogContent className="sm:max-w-4xl max-h-[95vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setSelectedEpisode(null)}
                >
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                {selectedEpisode?.title}
              </DialogTitle>
            </DialogHeader>
            {selectedEpisode && (
              <div className="relative w-full">
                <Image
                  src={selectedEpisode.images?.[0] || "/empty-state.png"}
                  alt={selectedEpisode.title}
                  width={800}
                  height={1200}
                  className="w-full h-auto rounded-lg"
                />
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Add Episode Modal */}
        <Dialog open={isAddEpisodeOpen} onOpenChange={setIsAddEpisodeOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>새 회차 추가</DialogTitle>
              <DialogDescription>
                {selectedPost?.title}에 새 회차를 추가합니다.
              </DialogDescription>
            </DialogHeader>
            <FieldGroup>
              <Field>
                <FieldLabel>회차 제목</FieldLabel>
                <Input
                  value={newEpisode.title}
                  onChange={(e) => setNewEpisode(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="예: 1화 - 시작"
                />
              </Field>
              <Field>
                <FieldLabel>이미지 URL</FieldLabel>
                <Input
                  value={newEpisode.imageUrl}
                  onChange={(e) => setNewEpisode(prev => ({ ...prev, imageUrl: e.target.value }))}
                  placeholder="https://example.com/episode.jpg"
                />
              </Field>
            </FieldGroup>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => setIsAddEpisodeOpen(false)}>
                취소
              </Button>
              <Button onClick={handleAddEpisode} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                추가
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <PostForm
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          category="long-comic"
          onSuccess={loadPosts}
          dialogTitle="장편만화 편집"
          dialogDescription="새 장편만화 정보를 입력해주세요."
          submitLabel="추가"
        />
      </div>
    </PageLayout>
  )
}
