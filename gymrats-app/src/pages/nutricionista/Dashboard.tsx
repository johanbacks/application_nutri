import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { Users, FileText, Salad, BarChart3, LogOut, Plus, MessageSquare } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Profile, Post } from '../../types'

export default function NutricionistaDashboard() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState({ pacientes: 0, planos: 0 })
  const [recentPosts, setRecentPosts] = useState<(Post & { profiles: Profile })[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      if (!profile) return

      const [pacientesRes, planosRes, postsRes] = await Promise.all([
        supabase.from('profiles').select('id').eq('nutritionist_id', profile.id).eq('role', 'paciente'),
        supabase.from('planos_alimentares').select('id').eq('nutricionista_id', profile.id),
        supabase
          .from('posts')
          .select('*, profiles(*)')
          .eq('nutricionista_id', profile.id)
          .eq('ativo', true)
          .order('created_at', { ascending: false })
          .limit(5)
      ])

      setStats({
        pacientes: pacientesRes.data?.length || 0,
        planos: planosRes.data?.length || 0
      })
      setRecentPosts(postsRes.data || [])
      setLoading(false)
    }

    fetchData()
  }, [profile])

  const handleTogglePost = async (postId: string, ativo: boolean) => {
    await supabase
      .from('posts')
      .update({ ativo: !ativo })
      .eq('id', postId)
    window.location.reload()
  }

  if (loading) {
    return <div className="p-8 text-center">Carregando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">GymRats Nutrition</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">Olá, {profile?.name}</span>
            <Badge variant="secondary">Nutricionista</Badge>
            <Button variant="outline" size="sm" onClick={signOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Pacientes</CardTitle>
              <Users className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.pacientes}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Planos Criados</CardTitle>
              <Salad className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.planos}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Posts Ativos</CardTitle>
              <MessageSquare className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{recentPosts.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <Button className="w-full h-12" onClick={() => navigate('/nutricionista/pacientes/novo')}>
                <Plus className="h-4 w-4 mr-2" />
                Novo Paciente
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Ações Rápidas</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <Button variant="outline" className="h-20 flex-col gap-2" onClick={() => navigate('/nutricionista/pacientes')}>
                  <Users className="h-5 w-5" />
                  <span>Meus Pacientes</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2" onClick={() => navigate('/nutricionista/alimentos')}>
                  <BarChart3 className="h-5 w-5" />
                  <span>Banco de Alimentos</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2" onClick={() => navigate('/nutricionista/timeline')}>
                  <FileText className="h-5 w-5" />
                  <span>Moderação</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2" onClick={() => navigate('/nutricionista/comunidade')}>
                  <MessageSquare className="h-5 w-5" />
                  <span>Comunidade</span>
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Posts Recentes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentPosts.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">Nenhum post ainda</p>
                ) : (
                  recentPosts.map((post) => (
                    <div key={post.id} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-sm">{post.profiles?.name}</span>
                        <Badge variant={post.ativo ? 'default' : 'secondary'}>
                          {post.ativo ? 'Ativo' : 'Oculto'}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 truncate">{post.conteudo}</p>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="mt-2 w-full text-xs"
                        onClick={() => handleTogglePost(post.id, post.ativo)}
                      >
                        {post.ativo ? 'Ocultar Post' : 'Mostrar Post'}
                      </Button>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
