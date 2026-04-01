import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'
import { withTimeout } from '../../lib/asyncUtils'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { Avatar, AvatarFallback } from '../../components/ui/avatar'
import { LogOut, Salad, Calendar, MessageSquare } from 'lucide-react'
import type { PlanoAlimentar, Profile } from '../../types'

export default function PacienteDashboard() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [planos, setPlanos] = useState<PlanoAlimentar[]>([])
  const [nutricionista, setNutricionista] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      if (!profile) return

      try {
        await withTimeout((async () => {
          if (profile.nutritionist_id) {
            const { data: nutri } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', profile.nutritionist_id)
              .single()
            setNutricionista(nutri)
          }

          const { data: planosData } = await supabase
            .from('planos_alimentares')
            .select('*')
            .eq('paciente_id', profile.id)
            .order('created_at', { ascending: false })

          setPlanos(planosData || [])
        })(), 8000)
      } catch (err) {
        console.error('Error fetching patient dashboard data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [profile])

  const getInitials = (nome: string) => nome?.charAt(0).toUpperCase() || '?'

  if (loading) {
    return <div className="p-8 text-center">Carregando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">GymRats Nutrition</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">Olá, {profile?.name}</span>
            <Badge variant="secondary">Paciente</Badge>
            <Button variant="outline" size="sm" onClick={signOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold">{planos.length}</p>
                <p className="text-sm text-gray-500">Planos Alimentares</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <Button variant="outline" className="w-full h-16" onClick={() => navigate('/paciente/comunidade')}>
                <MessageSquare className="h-5 w-5 mr-2" />
                Ver Comunidade
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <Button variant="outline" className="w-full h-16" onClick={() => navigate('/paciente/post/novo')}>
                <Calendar className="h-5 w-5 mr-2" />
                Criar Post
              </Button>
            </CardContent>
          </Card>
        </div>

        {nutricionista && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-lg">Seu Nutricionista</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="text-xl">
                    {getInitials(nutricionista.name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-lg">{nutricionista.name}</p>
                  <p className="text-sm text-gray-500">{nutricionista.email}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Meus Planos Alimentares</CardTitle>
          </CardHeader>
          <CardContent>
            {planos.length === 0 ? (
              <div className="text-center py-8">
                <Salad className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">Você ainda não tem planos alimentares</p>
                <p className="text-sm text-gray-400">
                  Seu nutricionista criará um plano para você em breve.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {planos.map((plano) => (
                  <div key={plano.id} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">{plano.nome}</p>
                        <p className="text-sm text-gray-500">
                          Criado em {new Date(plano.created_at || '').toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => navigate(`/paciente/plano/${plano.id}`)}>
                        Ver detalhes
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Meus Dados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="text-xl">
                  {getInitials(profile?.name || '')}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-lg">{profile?.name}</p>
                <p className="text-sm text-gray-500">{profile?.email}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
