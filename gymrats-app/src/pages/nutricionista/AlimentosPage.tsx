import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { withTimeout } from '../../lib/asyncUtils'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Badge } from '../../components/ui/badge'
import { ArrowLeft, Search, Loader2, Plus } from 'lucide-react'
import type { Alimento } from '../../types'

export default function AlimentosPage() {
  const [alimentos, setAlimentos] = useState<Alimento[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    nome: '',
    grupo: '',
    caloria: '',
    proteina: '',
    carboidrato: '',
    gordura: '',
    fibra: '',
    porcao: '',
    unidade: 'g'
  })

  useEffect(() => {
    fetchAlimentos()
  }, [])

  const fetchAlimentos = async () => {
    setLoading(true)
    try {
      const { data } = await withTimeout(
        Promise.resolve(supabase
          .from('alimentos')
          .select('*')
          .order('nome')) as Promise<any>,
        8000
      )
      setAlimentos(data || [])
    } catch (err) {
      console.error('Error fetching alimentos:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    if (!search.trim()) {
      fetchAlimentos()
      return
    }
    setLoading(true)
    try {
      const { data } = await withTimeout(
        Promise.resolve(supabase
          .from('alimentos')
          .select('*')
          .ilike('nome', `%${search}%`)
          .order('nome')) as Promise<any>,
        8000
      )
      setAlimentos(data || [])
    } catch (err) {
      console.error('Error searching alimentos:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    await supabase.from('alimentos').insert({
      nome: formData.nome,
      grupo: formData.grupo || null,
      caloria: formData.caloria ? parseFloat(formData.caloria) : null,
      proteina: formData.proteina ? parseFloat(formData.proteina) : null,
      carboidrato: formData.carboidrato ? parseFloat(formData.carboidrato) : null,
      gordura: formData.gordura ? parseFloat(formData.gordura) : null,
      fibra: formData.fibra ? parseFloat(formData.fibra) : null,
      porcao: formData.porcao ? parseFloat(formData.porcao) : null,
      unidade: formData.unidade || 'g'
    })

    setShowAddForm(false)
    setFormData({
      nome: '', grupo: '', caloria: '', proteina: '', carboidrato: '',
      gordura: '', fibra: '', porcao: '', unidade: 'g'
    })
    fetchAlimentos()
    setSaving(false)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link to="/nutricionista" className="text-primary font-semibold hover:underline">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-xl font-bold">Banco de Alimentos</h1>
          <Button className="ml-auto" onClick={() => setShowAddForm(!showAddForm)}>
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Alimento
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {showAddForm && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Adicionar Novo Alimento</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-4 gap-4">
                  <div className="col-span-2 space-y-2">
                    <label className="text-sm font-medium">Nome *</label>
                    <Input
                      value={formData.nome}
                      onChange={(e) => setFormData({...formData, nome: e.target.value})}
                      placeholder="Ex: Arroz branco cozido"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Grupo</label>
                    <Input
                      value={formData.grupo}
                      onChange={(e) => setFormData({...formData, grupo: e.target.value})}
                      placeholder="Ex: Cereais"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Unidade</label>
                    <Input
                      value={formData.unidade}
                      onChange={(e) => setFormData({...formData, unidade: e.target.value})}
                      placeholder="g, ml, unidade"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-6 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Calorias</label>
                    <Input type="number" step="0.1" value={formData.caloria} onChange={(e) => setFormData({...formData, caloria: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Proteína (g)</label>
                    <Input type="number" step="0.1" value={formData.proteina} onChange={(e) => setFormData({...formData, proteina: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Carbo (g)</label>
                    <Input type="number" step="0.1" value={formData.carboidrato} onChange={(e) => setFormData({...formData, carboidrato: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Gordura (g)</label>
                    <Input type="number" step="0.1" value={formData.gordura} onChange={(e) => setFormData({...formData, gordura: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Fibra (g)</label>
                    <Input type="number" step="0.1" value={formData.fibra} onChange={(e) => setFormData({...formData, fibra: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Porção</label>
                    <Input type="number" step="0.1" value={formData.porcao} onChange={(e) => setFormData({...formData, porcao: e.target.value})} />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button type="submit" disabled={saving}>
                    {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Salvar
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}>
                    Cancelar
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <div className="flex gap-4">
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
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <Loader2 className="h-6 w-6 animate-spin mx-auto" />
              </div>
            ) : alimentos.length === 0 ? (
              <p className="text-center text-gray-500 py-8">
                {search ? 'Nenhum alimento encontrado' : 'Nenhum alimento cadastrado'}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="pb-3 font-medium">Alimento</th>
                      <th className="pb-3 font-medium">Grupo</th>
                      <th className="pb-3 font-medium text-right">Calorias</th>
                      <th className="pb-3 font-medium text-right">Proteína</th>
                      <th className="pb-3 font-medium text-right">Carbo</th>
                      <th className="pb-3 font-medium text-right">Gordura</th>
                      <th className="pb-3 font-medium text-right">Fibra</th>
                    </tr>
                  </thead>
                  <tbody>
                    {alimentos.map((alimento) => (
                      <tr key={alimento.id} className="border-b">
                        <td className="py-3 font-medium">{alimento.nome}</td>
                        <td className="py-3">
                          <Badge variant="secondary">{alimento.grupo || '-'}</Badge>
                        </td>
                        <td className="py-3 text-right">{alimento.caloria ?? '-'}</td>
                        <td className="py-3 text-right">{alimento.proteina ?? '-'}g</td>
                        <td className="py-3 text-right">{alimento.carboidrato ?? '-'}g</td>
                        <td className="py-3 text-right">{alimento.gordura ?? '-'}g</td>
                        <td className="py-3 text-right">{alimento.fibra ?? '-'}g</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
