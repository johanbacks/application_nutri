import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { withTimeout } from '../../lib/asyncUtils'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { Textarea } from '../../components/ui/textarea'
import { Separator } from '../../components/ui/separator'
import { ArrowLeft, Phone, Target, Heart, FileText, Plus, Loader2, Pill, Mail } from 'lucide-react'
import type { Profile, Prontuario } from '../../types'

export default function DetalhesPacientePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [paciente, setPaciente] = useState<Profile | null>(null)
  const [prontuarios, setProntuarios] = useState<Prontuario[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    telefone: '',
    objetivos: '',
    alergias: '',
    comorbidades: ''
  })

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return

      try {
        const [pacienteRes, prontuariosRes] = await withTimeout(
          Promise.all([
            supabase
              .from('profiles')
              .select('*')
              .eq('id', id)
              .single(),
            supabase
              .from('prontuarios')
              .select('*')
              .eq('paciente_id', id)
              .order('data', { ascending: false })
          ]),
          8000
        )

        if (pacienteRes.data) {
          setPaciente(pacienteRes.data)
        }
        setProntuarios(prontuariosRes.data || [])
      } catch (err) {
        console.error('Error fetching patient details:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [id])

  const handleSave = async () => {
    if (!id) return
    setSaving(true)

    await supabase.from('profiles').update({
      telefone: formData.telefone || null,
      objetivos: formData.objetivos || null,
      alergias: formData.alergias ? formData.alergias.split(',').map(a => a.trim()) : [],
      comorbidades: formData.comorbidades || null
    }).eq('id', id)

    setEditing(false)
    setSaving(false)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  if (loading) {
    return <div className="p-8 text-center">Carregando...</div>
  }

  if (!paciente) {
    return <div className="p-8 text-center">Paciente não encontrado</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/nutricionista/pacientes" className="text-primary font-semibold hover:underline">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <span className="text-lg font-semibold text-primary">
                  {paciente.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <h1 className="text-xl font-bold">{paciente.name}</h1>
                <p className="text-sm text-gray-500">{paciente.email}</p>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate(`/nutricionista/pacientes/${id}/prontuario`)}>
              <FileText className="h-4 w-4 mr-2" />
              Prontuário
            </Button>
            <Button onClick={() => navigate(`/nutricionista/pacientes/${id}/plano`)}>
              <Plus className="h-4 w-4 mr-2" />
              Criar Plano
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Informações Pessoais</CardTitle>
                {!editing ? (
                  <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                    Editar
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => setEditing(false)}>
                      Cancelar
                    </Button>
                    <Button size="sm" onClick={handleSave} disabled={saving}>
                      {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Salvar
                    </Button>
                  </div>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-500">Email</Label>
                    <p className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-gray-400" />
                      {paciente.email}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-500">Telefone</Label>
                    {editing ? (
                      <Input name="telefone" value={formData.telefone} onChange={handleChange} placeholder="(11) 99999-9999" />
                    ) : (
                      <p className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-gray-400" />
                        {paciente.telefone || 'Não informado'}
                      </p>
                    )}
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label className="text-gray-500">Objetivos</Label>
                  {editing ? (
                    <Textarea name="objetivos" value={formData.objetivos} onChange={handleChange} />
                  ) : (
                    <p className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-gray-400" />
                      {paciente.objetivos || 'Não informados'}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-500">Alergias</Label>
                  {editing ? (
                    <Input name="alergias" value={formData.alergias} onChange={handleChange} placeholder="Separadas por vírgula" />
                  ) : (
                    <p className="flex items-center gap-2">
                      <Pill className="h-4 w-4 text-gray-400" />
                      {paciente.alergias?.length ? (
                        <div className="flex gap-1 flex-wrap">
                          {paciente.alergias.map((a, i) => (
                            <Badge key={i} variant="destructive">{a}</Badge>
                          ))}
                        </div>
                      ) : 'Nenhuma'}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-500">Comorbidades</Label>
                  {editing ? (
                    <Textarea name="comorbidades" value={formData.comorbidades} onChange={handleChange} />
                  ) : (
                    <p className="flex items-center gap-2">
                      <Heart className="h-4 w-4 text-gray-400" />
                      {paciente.comorbidades || 'Nenhuma'}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Planos Alimentares</CardTitle>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full" onClick={() => navigate(`/nutricionista/pacientes/${id}/plano`)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Criar Novo Plano
                </Button>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Histórico de Prontuários</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {prontuarios.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">
                    Nenhum prontuário registrado
                  </p>
                ) : (
                  prontuarios.slice(0, 5).map((prontuario) => (
                    <div key={prontuario.id} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-sm font-medium">
                          {new Date(prontuario.data).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                      {prontuario.peso && (
                        <p className="text-xs text-gray-500">Peso: {prontuario.peso} kg</p>
                      )}
                      {prontuario.altura && (
                        <p className="text-xs text-gray-500">Altura: {prontuario.altura} cm</p>
                      )}
                    </div>
                  ))
                )}
                <Button variant="ghost" className="w-full" onClick={() => navigate(`/nutricionista/pacientes/${id}/prontuario`)}>
                  Ver todos
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
