import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'
import { withTimeout } from '../../lib/asyncUtils'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '../../components/ui/avatar'
import { ArrowLeft, Eye, EyeOff, Heart, MessageCircle } from 'lucide-react'
import type { Post, Profile, Curtida, Comentario } from '../../types'

interface PostWithDetails extends Post {
  profiles: Profile
  curtidas: Curtida[]
  comentarios: (Comentario & { profiles: Profile })[]
}

export default function TimelinePage() {
  const { profile } = useAuth()
  const [posts, setPosts] = useState<PostWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'active' | 'hidden'>('all')

  useEffect(() => {
    const fetchPosts = async () => {
      if (!profile) return

      try {
        let query = supabase
          .from('posts')
          .select(`
            *,
            profiles (*),
            curtidas (count),
            comentarios (count)
          `)
          .eq('nutricionista_id', profile.id)
          .order('created_at', { ascending: false })

        if (filter === 'active') query = query.eq('ativo', true)
        if (filter === 'hidden') query = query.eq('ativo', false)

        const { data } = await withTimeout(Promise.resolve(query) as Promise<any>, 8000)
        setPosts(data || [])
      } catch (err) {
        console.error('Error fetching timeline posts:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchPosts()
  }, [profile, filter])

  const togglePost = async (postId: string, ativo: boolean) => {
    await supabase
      .from('posts')
      .update({ ativo: !ativo })
      .eq('id', postId)

    setPosts(posts.map(p => p.id === postId ? { ...p, ativo: !ativo } : p))
  }

  const getInitials = (nome: string) => nome?.charAt(0).toUpperCase() || '?'

  if (loading) {
    return <div className="p-8 text-center">Carregando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link to="/nutricionista" className="text-primary font-semibold hover:underline">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-xl font-bold">Moderação de Posts</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex gap-2 mb-6">
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            onClick={() => setFilter('all')}
          >
            Todos ({posts.length})
          </Button>
          <Button
            variant={filter === 'active' ? 'default' : 'outline'}
            onClick={() => setFilter('active')}
          >
            Ativos
          </Button>
          <Button
            variant={filter === 'hidden' ? 'default' : 'outline'}
            onClick={() => setFilter('hidden')}
          >
            Ocultos
          </Button>
        </div>

        {posts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Nenhum post encontrado</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <Card key={post.id} className={!post.ativo ? 'opacity-60' : ''}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3 mb-3">
                    <Avatar>
                      <AvatarImage src="" />
                      <AvatarFallback>{getInitials(post.profiles?.name || '')}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{post.profiles?.name}</span>
                        <Badge variant={post.ativo ? 'default' : 'secondary'}>
                          {post.ativo ? 'Visível' : 'Oculto'}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-500">
                        {new Date(post.created_at).toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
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

                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                    <span className="flex items-center gap-1">
                      <Heart className="h-4 w-4" />
                      {post.curtidas?.length || 0} curtidas
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="h-4 w-4" />
                      {post.comentarios?.length || 0} comentários
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant={post.ativo ? 'destructive' : 'default'}
                      size="sm"
                      onClick={() => togglePost(post.id, post.ativo)}
                    >
                      {post.ativo ? (
                        <>
                          <EyeOff className="h-4 w-4 mr-2" />
                          Ocultar
                        </>
                      ) : (
                        <>
                          <Eye className="h-4 w-4 mr-2" />
                          Mostrar
                        </>
                      )}
                    </Button>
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
