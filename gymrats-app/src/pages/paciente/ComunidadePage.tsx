import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'
import { withTimeout } from '../../lib/asyncUtils'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Avatar, AvatarFallback } from '../../components/ui/avatar'
import { ArrowLeft, Heart, MessageCircle, Loader2 } from 'lucide-react'
import type { Post, Profile } from '../../types'

interface PostWithProfile extends Post {
  profiles: Profile
}

export default function ComunidadePage() {
  const { profile } = useAuth()
  const [posts, setPosts] = useState<PostWithProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [liking, setLiking] = useState<string | null>(null)

  useEffect(() => {
    const fetchPosts = async () => {
      if (!profile) return

      try {
        if (profile.nutritionist_id) {
          const { data: postsData } = await withTimeout(
            Promise.resolve(supabase
              .from('posts')
              .select('*, profiles(*)')
              .eq('nutritionist_id', profile.nutritionist_id)
              .eq('ativo', true)
              .order('created_at', { ascending: false })) as Promise<any>,
            8000
          )

          const postsWithLikes = await Promise.all(
            (postsData || []).map(async (post) => {
              const { data: likes } = await supabase
                .from('curtidas')
                .select('usuario_id')
                .eq('post_id', post.id)

              return {
                ...post,
                is_liked: likes?.some(l => l.usuario_id === profile.id),
                curtidas_count: likes?.length || 0
              }
            })
          )

          setPosts(postsWithLikes)
        }
      } catch (err) {
        console.error('Error fetching community posts:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchPosts()
  }, [profile])

  const handleLike = async (postId: string, isLiked: boolean) => {
    if (!profile || liking) return
    setLiking(postId)

    if (isLiked) {
      await supabase
        .from('curtidas')
        .delete()
        .eq('post_id', postId)
        .eq('usuario_id', profile.id)

      setPosts(posts.map(p =>
        p.id === postId
          ? { ...p, is_liked: false, curtidas_count: (p.curtidas_count || 0) - 1 }
          : p
      ))
    } else {
      await supabase
        .from('curtidas')
        .insert({ post_id: postId, usuario_id: profile.id })

      setPosts(posts.map(p =>
        p.id === postId
          ? { ...p, is_liked: true, curtidas_count: (p.curtidas_count || 0) + 1 }
          : p
      ))
    }

    setLiking(null)
  }

  const getInitials = (nome: string) => nome?.charAt(0).toUpperCase() || '?'

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link to="/paciente" className="text-primary">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-xl font-bold">Comunidade</h1>
          <Link to="/paciente/post/novo" className="ml-auto">
            <Button size="sm">Novo Post</Button>
          </Link>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        {posts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Nenhum post na comunidade ainda</p>
              <p className="text-sm text-gray-400 mt-2">
                Seja o primeiro a compartilhar sua jornada!
              </p>
              <Link to="/paciente/post/novo" className="mt-4 inline-block">
                <Button>Criar Post</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <Card key={post.id}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3 mb-3">
                    <Avatar>
                      <AvatarFallback>{getInitials(post.profiles?.name || '')}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold">{post.profiles?.name}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(post.created_at).toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>

                  <p className="mb-3 whitespace-pre-wrap">{post.conteudo}</p>

                  {post.imagem_url && (
                    <img
                      src={post.imagem_url}
                      alt=""
                      className="w-full max-h-96 object-cover rounded-lg mb-3"
                    />
                  )}

                  <div className="flex items-center gap-4 pt-2 border-t">
                    <button
                      onClick={() => handleLike(post.id, post.is_liked || false)}
                      disabled={liking === post.id}
                      className={`flex items-center gap-1 text-sm ${
                        post.is_liked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
                      }`}
                    >
                      <Heart
                        className={`h-4 w-4 ${post.is_liked ? 'fill-current' : ''}`}
                      />
                      {post.curtidas_count || 0}
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
