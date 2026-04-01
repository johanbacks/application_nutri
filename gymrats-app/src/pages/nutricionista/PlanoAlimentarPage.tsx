import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'
import { withTimeout } from '../../lib/asyncUtils'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { ArrowLeft, Search, Loader2, Save, Trash2, Clock, Coffee, Sun, Moon, Cookie } from 'lucide-react'
import type { Alimento, RefeicaoTipo } from '../../types'

interface PacienteWithProfile {
  name?: string
}

const refeicaoIcons = {
  cafe: Coffee,
  almoco: Sun,
  jantar: Moon,
  lanche: Cookie
}

const refeicaoLabels = {
  cafe: 'Café da Manhã',
  almoco: 'Almoço',
  jantar: 'Jantar',
  lanche: 'Lanche'
}

export default function PlanoAlimentarPage() {
  const { id } = useParams()
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [paciente, setPaciente] = useState<PacienteWithProfile | null>(null)
  const [alimentos, setAlimentos] = useState<Alimento[]>([])
  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState<Alimento[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [planoNome, setPlanoNome] = useState('')
  const [refeicoes, setRefeicoes] = useState<{
    cafe: { horario: string; items: { alimento: Alimento; quantidade: number }[] };
    almoco: { horario: string; items: { alimento: Alimento; quantidade: number }[] };
    jantar: { horario: string; items: { alimento: Alimento; quantidade: number }[] };
    lanche: { horario: string; items: { alimento: Alimento; quantidade: number }[] };
  }>({
    cafe: { horario: '07:00', items: [] },
    almoco: { horario: '12:00', items: [] },
    jantar: { horario: '19:00', items: [] },
    lanche: { horario: '15:00', items: [] }
  })

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return

      try {
        const [pacienteRes, alimentosRes] = await withTimeout(
          Promise.all([
            supabase.from('profiles').select('*').eq('id', id).single(),
            supabase.from('alimentos').select('*').order('name')
          ]),
          8000
        )

        setPaciente(pacienteRes.data as any)
        setAlimentos(alimentosRes.data || [])
      } catch (err) {
        console.error('Error fetching plano alimentar data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [id])

  const handleSearch = () => {
    if (!search.trim()) {
      setSearchResults([])
      return
    }
    const results = alimentos.filter(a =>
      a.name.toLowerCase().includes(search.toLowerCase())
    )
    setSearchResults(results)
  }

  const addAlimento = (alimento: Alimento, tipo: RefeicaoTipo) => {
    setRefeicoes(prev => ({
      ...prev,
      [tipo]: {
        ...prev[tipo],
        items: [...prev[tipo].items, { alimento, quantidade: alimento.porcao || 100 }]
      }
    }))
    setSearchResults([])
    setSearch('')
  }

  const removeAlimento = (tipo: RefeicaoTipo, index: number) => {
    setRefeicoes(prev => ({
      ...prev,
      [tipo]: {
        ...prev[tipo],
        items: prev[tipo].items.filter((_, i) => i !== index)
      }
    }))
  }

  const updateQuantidade = (tipo: RefeicaoTipo, index: number, quantidade: number) => {
    setRefeicoes(prev => ({
      ...prev,
      [tipo]: {
        ...prev[tipo],
        items: prev[tipo].items.map((item, i) =>
          i === index ? { ...item, quantidade } : item
        )
      }
    }))
  }

  const calculateMacros = (items: { alimento: Alimento; quantidade: number }[]) => {
    return items.reduce((acc, item) => ({
      cal: acc.cal + ((item.alimento.caloria || 0) * item.quantidade / 100),
      protein: acc.protein + ((item.alimento.proteina || 0) * item.quantidade / 100),
      carb: acc.carb + ((item.alimento.carboidrato || 0) * item.quantidade / 100),
      fat: acc.fat + ((item.alimento.gordura || 0) * item.quantidade / 100)
    }), { cal: 0, protein: 0, carb: 0, fat: 0 })
  }

  const handleSave = async () => {
    if (!id || !profile || !planoNome) return
    setSaving(true)

    const { data: plano, error: planoError } = await supabase
      .from('planos_alimentares')
      .insert({
        paciente_id: id,
        nutricionista_id: profile.id,
        nome: planoNome
      })
      .select()
      .single()

    if (planoError || !plano) {
      setSaving(false)
      return
    }

    for (const [tipo, data] of Object.entries(refeicoes)) {
      if (data.items.length === 0) continue

      const { data: refeicao } = await supabase
        .from('refeicoes')
        .insert({
          plano_id: plano.id,
          tipo,
          horario: data.horario
        })
        .select()
        .single()

      if (refeicao) {
        for (const item of data.items) {
          await supabase.from('refeicao_alimentos').insert({
            refeicao_id: refeicao.id,
            alimento_id: item.alimento.id,
            quantidade: item.quantidade
          })
        }
      }
    }

    setSaving(false)
    navigate(`/nutricionista/pacientes/${id}`)
  }

  const totalMacros = (Object.keys(refeicoes) as RefeicaoTipo[]).reduce((acc, tipo) => {
    const macros = calculateMacros(refeicoes[tipo].items)
    return {
      cal: acc.cal + macros.cal,
      protein: acc.protein + macros.protein,
      carb: acc.carb + macros.carb,
      fat: acc.fat + macros.fat
    }
  }, { cal: 0, protein: 0, carb: 0, fat: 0 })

  if (loading) {
    return <div className="p-8 text-center">Carregando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link to={`/nutricionista/pacientes/${id}`} className="text-primary font-semibold hover:underline">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold">Criar Plano Alimentar</h1>
            <p className="text-sm text-gray-500">Paciente: {paciente?.name}</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <Label htmlFor="planoNome">Nome do Plano</Label>
                <Input
                  id="planoNome"
                  value={planoNome}
                  onChange={(e) => setPlanoNome(e.target.value)}
                  placeholder="Ex: Plano de emagrecimento - Fase 1"
                  className="mt-1"
                />
              </div>
              <Button onClick={handleSave} disabled={saving || !planoNome}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                <Save className="h-4 w-4 mr-2" />
                Salvar Plano
              </Button>
            </div>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-4 gap-6 mb-6">
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="pt-6 text-center">
              <p className="text-2xl font-bold">{Math.round(totalMacros.cal)}</p>
              <p className="text-sm text-gray-500">Calorias</p>
            </CardContent>
          </Card>
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6 text-center">
              <p className="text-2xl font-bold">{Math.round(totalMacros.protein)}g</p>
              <p className="text-sm text-gray-500">Proteína</p>
            </CardContent>
          </Card>
          <Card className="bg-orange-50 border-orange-200">
            <CardContent className="pt-6 text-center">
              <p className="text-2xl font-bold">{Math.round(totalMacros.carb)}g</p>
              <p className="text-sm text-gray-500">Carboidratos</p>
            </CardContent>
          </Card>
          <Card className="bg-yellow-50 border-yellow-200">
            <CardContent className="pt-6 text-center">
              <p className="text-2xl font-bold">{Math.round(totalMacros.fat)}g</p>
              <p className="text-sm text-gray-500">Gorduras</p>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Adicionar Alimento</CardTitle>
            <div className="flex gap-2 mt-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Buscar alimento..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-10"
                />
              </div>
              <Button onClick={handleSearch}>Buscar</Button>
            </div>
            {searchResults.length > 0 && (
              <div className="mt-2 border rounded-lg divide-y max-h-60 overflow-y-auto">
                {searchResults.map((alimento) => (
                  <div key={alimento.id} className="p-2 hover:bg-gray-50 flex items-center justify-between">
                    <div>
                      <p className="font-medium">{alimento.name}</p>
                      <p className="text-xs text-gray-500">
                        {alimento.caloria} cal | P: {alimento.proteina}g | C: {alimento.carboidrato}g | G: {alimento.gordura}g
                      </p>
                    </div>
                    <div className="flex gap-1">
                      {(['cafe', 'almoco', 'jantar', 'lanche'] as RefeicaoTipo[]).map((tipo) => (
                        <Button key={tipo} size="sm" variant="ghost" onClick={() => addAlimento(alimento, tipo)}>
                          +{tipo.charAt(0).toUpperCase()}
                        </Button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardHeader>
        </Card>

        <div className="grid grid-cols-2 gap-6">
          {(Object.keys(refeicoes) as RefeicaoTipo[]).map((tipo) => {
            const Icon = refeicaoIcons[tipo]
            const macros = calculateMacros(refeicoes[tipo].items)

            return (
              <Card key={tipo}>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Icon className="h-5 w-5 text-primary" />
                    <CardTitle className="text-lg">{refeicaoLabels[tipo]}</CardTitle>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <Input
                      type="time"
                      value={refeicoes[tipo].horario}
                      onChange={(e) => setRefeicoes(prev => ({
                        ...prev,
                        [tipo]: { ...prev[tipo], horario: e.target.value }
                      }))}
                      className="w-32"
                    />
                    <span className="text-sm text-gray-500 ml-4">
                      {Math.round(macros.cal)} cal
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  {refeicoes[tipo].items.length === 0 ? (
                    <p className="text-sm text-gray-400 text-center py-4">
                      Nenhum alimento adicionado
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {refeicoes[tipo].items.map((item, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                          <div className="flex-1">
                            <p className="font-medium text-sm">{item.alimento.name}</p>
                            <p className="text-xs text-gray-500">
                              {Math.round((item.alimento.caloria || 0) * item.quantidade / 100)} cal
                            </p>
                          </div>
                          <Input
                            type="number"
                            value={item.quantidade}
                            onChange={(e) => updateQuantidade(tipo, index, parseFloat(e.target.value) || 0)}
                            className="w-20 text-sm"
                          />
                          <span className="text-xs text-gray-400">{item.alimento.unidade || 'g'}</span>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => removeAlimento(tipo, index)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      </main>
    </div>
  )
}
