import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'
import { withTimeout } from '../../lib/asyncUtils'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { Users, Search, ChevronRight, Mail, UserPlus } from 'lucide-react'
import type { Profile } from '../../types'

interface PacienteComProfile extends Profile {
  nutritionist_id?: string
}

export default function PacientesPage() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [pacientes, setPacientes] = useState<PacienteComProfile[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const [showBuscar, setShowBuscar] = useState(false)
  const [buscarEmail, setBuscarEmail] = useState('')
  const [resultadoBusca, setResultadoBusca] = useState<Profile | null>(null)
  const [buscando, setBuscando] = useState(false)
  const [erroBusca, setErroBusca] = useState('')
  const [vinculando, setVinculando] = useState(false)
  const [sucessoVincular, setSucessoVincular] = useState(false)

  useEffect(() => {
    const fetchPacientes = async () => {
      if (!profile) return

      try {
        const { data } = await withTimeout(
          Promise.resolve(supabase
            .from('profiles')
            .select('*')
            .eq('nutritionist_id', profile.id)
            .eq('role', 'paciente')) as Promise<any>,
          8000
        )

        setPacientes(data || [])
      } catch (err) {
        console.error('Error fetching pacientes:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchPacientes()
  }, [profile])

  const filteredPacientes = pacientes.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase())
  )

  const handleBuscarPorEmail = async () => {
    if (!buscarEmail.trim()) return

    setBuscando(true)
    setErroBusca('')
    setResultadoBusca(null)
    setSucessoVincular(false)

    const emailLower = buscarEmail.trim().toLowerCase()
    console.log('Buscando email:', emailLower)
    console.log('Nutricionista atual:', profile?.id, profile?.name)

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .ilike('email', emailLower)
      .single()

    console.log('Resultado busca:', { data, error })

    if (error || !data) {
      setErroBusca('Nenhum usuário encontrado com este email.')
    } else if (data.role === 'nutricionista') {
      setErroBusca('Este usuário é um nutricionista, não pode ser vinculado como paciente.')
    } else if (data.nutritionist_id) {
      setErroBusca('Este paciente já está vinculado a outro nutricionista.')
    } else {
      setResultadoBusca(data)
    }

    setBuscando(false)
  }

  const handleVincular = async () => {
    if (!resultadoBusca || !profile) return

    setVinculando(true)
    setErroBusca('')

    console.log('Vinculando paciente:', resultadoBusca.id)
    console.log(' ao nutricionista:', profile.id, profile.name)

    const { error } = await supabase
      .from('profiles')
      .update({ nutritionist_id: profile.id })
      .eq('id', resultadoBusca.id)

    console.log('Resultado update:', { error })

    if (error) {
      setErroBusca('Erro ao vincular paciente: ' + error.message)
    } else {
      setSucessoVincular(true)
      setTimeout(() => {
        setShowBuscar(false)
        setBuscarEmail('')
        setResultadoBusca(null)
        setSucessoVincular(false)
        window.location.reload()
      }, 1500)
    }

    setVinculando(false)
  }

  if (loading) {
    return <div className="p-8 text-center">Carregando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/nutricionista" className="text-primary font-semibold hover:underline">
              ← Voltar
            </Link>
            <h1 className="text-xl font-bold">Meus Pacientes</h1>
          </div>
          <Button variant="outline" onClick={() => setShowBuscar(!showBuscar)}>
            <Search className="h-4 w-4 mr-2" />
            Buscar por Email
          </Button>
        </div>
      </header>

      {showBuscar && (
        <main className="max-w-7xl mx-auto px-4 py-4">
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-4">Vincular paciente existente</h3>
              <p className="text-sm text-gray-500 mb-4">
                Busque um paciente pelo email para vinculá-lo à sua lista.
              </p>

              <div className="flex gap-2 mb-4">
                <div className="flex-1">
                  <Label htmlFor="buscarEmail">Email do paciente</Label>
                  <Input
                    id="buscarEmail"
                    type="email"
                    placeholder="paciente@email.com"
                    value={buscarEmail}
                    onChange={(e) => setBuscarEmail(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleBuscarPorEmail()}
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={handleBuscarPorEmail} disabled={buscando}>
                    {buscando ? 'Buscando...' : 'Buscar'}
                  </Button>
                </div>
              </div>

              {erroBusca && (
                <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md mb-4">
                  {erroBusca}
                </div>
              )}

              {sucessoVincular && (
                <div className="p-3 text-sm text-green-500 bg-green-50 rounded-md mb-4">
                  Paciente vinculado com sucesso!
                </div>
              )}

              {resultadoBusca && (
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="font-semibold text-primary">
                        {resultadoBusca.name?.charAt(0).toUpperCase() || '?'}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium">{resultadoBusca.name}</p>
                      <p className="text-sm text-gray-500">{resultadoBusca.email}</p>
                    </div>
                  </div>
                  <Button onClick={handleVincular} disabled={vinculando}>
                    {vinculando ? 'Vinculando...' : (
                      <>
                        <UserPlus className="h-4 w-4 mr-2" />
                        Vincular
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      )}

      <main className="max-w-7xl mx-auto px-4 py-8">
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar paciente..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {filteredPacientes.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Nenhum paciente encontrado</p>
              <Button className="mt-4" onClick={() => setShowBuscar(true)}>
                Buscar primeiro paciente
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredPacientes.map((paciente) => (
              <Card key={paciente.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-lg font-semibold text-primary">
                          {paciente.name?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-semibold">{paciente.name}</h3>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          {paciente.email && (
                            <span className="flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {paciente.email}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => navigate(`/nutricionista/pacientes/${paciente.id}`)}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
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
