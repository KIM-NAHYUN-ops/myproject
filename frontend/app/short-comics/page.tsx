"use client"

import { useState, useEffect } from "react"
import Image from "@/components/image"
import { PageLayout } from "@/components/page-layout"
import { AdminModal } from "@/components/admin-modal"
import { PostForm } from "@/components/post-form"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { getPostsByCategory, deletePost, type Post } from "@/lib/store"
import { Calendar, Trash2, X } from "lucide-react"
import { Empty, EmptyTitle, EmptyDescription, EmptyMedia } from "@/components/ui/empty"

export default function ShortComicsPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const [isDeleteMode, setIsDeleteMode] = useState(false)

  const loadPosts = () => {
    setPosts(getPostsByCategory('short-comic'))
  }

  useEffect(() => {
    loadPosts()
  }, [])

  const handleDelete = (id: string) => {
    deletePost(id)
    loadPosts()
    setIsDeleteMode(false)
  }

  return (
    <PageLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">단편만화</h1>
            <p className="text-muted-foreground mt-1">완결된 단편만화 작품들</p>
          </div>
          <div className="flex gap-2">
            {posts.length > 0 && (
              <AdminModal
                onSuccess={() => setIsDeleteMode(true)}
                dialogTitle="단편만화 인증"
                dialogDescription="단편만화를 추가하거나 삭제하려면 비밀번호를 입력하세요."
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
              dialogTitle="단편만화 인증"
              dialogDescription="단편만화를 추가하려면 비밀번호를 입력하세요."
            />
          </div>
        </div>

        {posts.length === 0 ? (
          <Empty>
            <EmptyMedia />
            <EmptyTitle>등록된 단편만화가 없습니다</EmptyTitle>
            <EmptyDescription>
              새로운 단편만화를 등록해보세요.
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

        {/* Detail Modal */}
        <Dialog open={!!selectedPost} onOpenChange={() => setSelectedPost(null)}>
          <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedPost?.title}</DialogTitle>
            </DialogHeader>
            {selectedPost && (
              <div className="space-y-4">
                <div className="relative w-full">
                  <Image
                    src={selectedPost.images?.[0] || selectedPost.thumbnailUrl || "/empty-state.png"}
                    alt={selectedPost.title}
                    width={800}
                    height={1200}
                    className="w-full h-auto rounded-lg"
                  />
                </div>
                <p className="text-muted-foreground">{selectedPost.description}</p>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  {selectedPost.createdAt}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <PostForm
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          category="short-comic"
          onSuccess={loadPosts}
          dialogTitle="단편만화 편집"
          dialogDescription="새 단편만화 정보를 입력해주세요."
          submitLabel="추가"
        />
      </div>
    </PageLayout>
  )
}
