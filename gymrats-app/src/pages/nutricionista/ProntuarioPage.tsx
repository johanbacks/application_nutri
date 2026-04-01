import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { withTimeout } from '../../lib/asyncUtils'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { Textarea } from '../../components/ui/textarea'
import { Separator } from '../../components/ui/separator'
import { ArrowLeft, Plus, Scale, Ruler, Heart, Loader2, Save } from 'lucide-react'
import type { Prontuario, Profile } from '../../types'

export default function ProntuarioPage() {
  const { id } = useParams()
  const [paciente, setPaciente] = useState<Profile | null>(null)
  const [prontuarios, setProntuarios] = useState<Prontuario[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    data: new Date().toISOString().split('T')[0],
    peso: '',
    altura: '',
    pressao_arterial: '',
    anamnese: '',
    observacoes: ''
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

        setPaciente(pacienteRes.data)
        setProntuarios(prontuariosRes.data || [])
      } catch (err) {
        console.error('Error fetching prontuario data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id) return
    setSaving(true)

    await supabase.from('prontuarios').insert({
      paciente_id: id,
      data: formData.data,
      peso: formData.peso ? parseFloat(formData.peso) : null,
      altura: formData.altura ? parseFloat(formData.altura) : null,
      pressao_arterial: formData.pressao_arterial || null,
      anamnese: formData.anamnese || null,
      observacoes: formData.observacoes || null
    })

    const { data } = await supabase
      .from('prontuarios')
      .select('*')
      .eq('paciente_id', id)
      .order('data', { ascending: false })

    setProntuarios(data || [])
    setShowForm(false)
    setFormData({
      data: new Date().toISOString().split('T')[0],
      peso: '',
      altura: '',
      pressao_arterial: '',
      anamnese: '',
      observacoes: ''
    })
    setSaving(false)
  }

  if (loading) {
    return <div className="p-8 text-center">Carregando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link to={`/nutricionista/pacientes/${id}`} className="text-primary font-semibold hover:underline">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold">Prontuário</h1>
            <p className="text-sm text-gray-500">{paciente?.name}</p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="mb-6">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Novo Registro</CardTitle>
                <Button onClick={() => setShowForm(!showForm)}>
                  <Plus className="h-4 w-4 mr-2" />
                  {showForm ? 'Cancelar' : 'Adicionar'}
                </Button>
              </CardHeader>
              {showForm && (
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="data">Data</Label>
                        <Input
                          id="data"
                          type="date"
                          value={formData.data}
                          onChange={(e) => setFormData({...formData, data: e.target.value})}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="peso">Peso (kg)</Label>
                        <Input
                          id="peso"
                          type="number"
                          step="0.1"
                          value={formData.peso}
                          onChange={(e) => setFormData({...formData, peso: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="altura">Altura (cm)</Label>
                        <Input
                          id="altura"
                          type="number"
                          value={formData.altura}
                          onChange={(e) => setFormData({...formData, altura: e.target.value})}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="pressao">Pressão Arterial</Label>
                        <Input
                          id="pressao"
                          placeholder="120/80"
                          value={formData.pressao_arterial}
                          onChange={(e) => setFormData({...formData, pressao_arterial: e.target.value})}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="anamnese">Anamnese</Label>
                      <Textarea
                        id="anamnese"
                        placeholder="Histórico clínico e queixas..."
                        value={formData.anamnese}
                        onChange={(e) => setFormData({...formData, anamnese: e.target.value})}
                        rows={4}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="observacoes">Observações</Label>
                      <Textarea
                        id="observacoes"
                        placeholder="Observações adicionais..."
                        value={formData.observacoes}
                        onChange={(e) => setFormData({...formData, observacoes: e.target.value})}
                        rows={3}
                      />
                    </div>

                    <Button type="submit" disabled={saving}>
                      {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      <Save className="h-4 w-4 mr-2" />
                      Salvar Prontuário
                    </Button>
                  </form>
                </CardContent>
              )}
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Histórico</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {prontuarios.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">Nenhum registro encontrado</p>
                ) : (
                  prontuarios.map((prontuario, index) => (
                    <div key={prontuario.id} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-4">
                          <span className="font-semibold">
                            {new Date(prontuario.data).toLocaleDateString('pt-BR')}
                          </span>
                          {index === 0 && (
                            <span className="text-xs bg-primary text-white px-2 py-0.5 rounded">
                              Mais recente
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Scale className="h-4 w-4 text-gray-400" />
                          <span>Peso: {prontuario.peso || '-'} kg</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Ruler className="h-4 w-4 text-gray-400" />
                          <span>Altura: {prontuario.altura || '-'} cm</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Heart className="h-4 w-4 text-gray-400" />
                          <span>PA: {prontuario.pressao_arterial || '-'}</span>
                        </div>
                      </div>
                      {prontuario.anamnese && (
                        <>
                          <Separator className="my-3" />
                          <div>
                            <p className="text-sm font-medium text-gray-500 mb-1">Anamnese:</p>
                            <p className="text-sm whitespace-pre-wrap">{prontuario.anamnese}</p>
                          </div>
                        </>
                      )}
                      {prontuario.observacoes && (
                        <>
                          <Separator className="my-3" />
                          <div>
                            <p className="text-sm font-medium text-gray-500 mb-1">Observações:</p>
                            <p className="text-sm whitespace-pre-wrap">{prontuario.observacoes}</p>
                          </div>
                        </>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Dados do Paciente</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <p className="text-gray-500">Alergias</p>
                  <p className="font-medium">
                    {paciente?.alergias?.length
                      ? paciente.alergias.join(', ')
                      : 'Nenhuma'}
                  </p>
                </div>
                <Separator />
                <div>
                  <p className="text-gray-500">Comorbidades</p>
                  <p className="font-medium">{paciente?.comorbidades || 'Nenhuma'}</p>
                </div>
                <Separator />
                <div>
                  <p className="text-gray-500">Objetivos</p>
                  <p className="font-medium">{paciente?.objetivos || 'Não informados'}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
