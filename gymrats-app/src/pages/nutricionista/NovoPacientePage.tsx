import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { ArrowLeft, Search, UserPlus, Mail, Lock } from 'lucide-react'

export default function NovoPacientePage() {
  const navigate = useNavigate()
  const { profile } = useAuth()
  const [modo, setModo] = useState<'escolher' | 'buscar' | 'cadastrar'>('escolher')
  const [buscarEmail, setBuscarEmail] = useState('')
  const [resultadoBusca, setResultadoBusca] = useState<any>(null)
  const [buscando, setBuscando] = useState(false)
  const [erroBusca, setErroBusca] = useState('')
  const [vinculando, setVinculando] = useState(false)
  const [sucessoVincular, setSucessoVincular] = useState(false)
  
  // Campos do formulário de cadastro
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [cadastrando, setCadastrando] = useState(false)
  const [erroCadastro, setErroCadastro] = useState('')
  const [sucessoCadastro, setSucessoCadastro] = useState(false)

  const handleBuscarPorEmail = async () => {
    if (!buscarEmail.trim()) return

    setBuscando(true)
    setErroBusca('')
    setResultadoBusca(null)

    const emailLower = buscarEmail.trim().toLowerCase()

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .ilike('email', emailLower)
      .single()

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

    const { error } = await supabase
      .from('profiles')
      .update({ nutritionist_id: profile.id })
      .eq('id', resultadoBusca.id)

    if (error) {
      setErroBusca('Erro ao vincular paciente: ' + error.message)
    } else {
      setSucessoVincular(true)
      setTimeout(() => {
        navigate('/nutricionista/pacientes')
      }, 1500)
    }

    setVinculando(false)
  }

  const handleCadastrar = async () => {
    if (!nome.trim() || !email.trim() || !senha.trim()) {
      setErroCadastro('Preencha todos os campos')
      return
    }

    if (!profile) return

    setCadastrando(true)
    setErroCadastro('')

    try {
      // 1. Criar usuário no auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password: senha
      })

      if (authError) {
        setErroCadastro('Erro ao criar conta: ' + authError.message)
        setCadastrando(false)
        return
      }

      if (!authData.user) {
        setErroCadastro('Erro ao criar usuário')
        setCadastrando(false)
        return
      }

      // 2. Criar profile vinculado ao nutricionista
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          email: email.trim(),
          name: nome.trim(),
          role: 'paciente',
          nutritionist_id: profile.id
        })

      if (profileError) {
        // Se falhar, tenta deletar o auth user
        await supabase.auth.admin.deleteUser(authData.user.id)
        setErroCadastro('Erro ao criar perfil: ' + profileError.message)
        setCadastrando(false)
        return
      }

      setSucessoCadastro(true)
      setTimeout(() => {
        navigate('/nutricionista/pacientes')
      }, 1500)
    } catch (err: any) {
      setErroCadastro(err.message || 'Erro ao cadastrar')
    }

    setCadastrando(false)
  }

  if (modo === 'escolher') {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b">
          <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-4">
            <Link to="/nutricionista/pacientes" className="text-primary font-semibold hover:underline">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <h1 className="text-xl font-bold">Novo Paciente</h1>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-4 py-8">
          <Card>
            <CardHeader>
              <CardTitle>Como adicionar um paciente</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-600">
                Para adicionar um novo paciente à sua lista, você tem duas opções:
              </p>
              
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-medium mb-2">Opção 1: Buscar paciente existente</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Se o paciente já possui cadastro no app, você pode buscá-lo pelo email e vinculá-lo à sua lista.
                  </p>
                  <Button onClick={() => setModo('buscar')}>
                    <Search className="h-4 w-4 mr-2" />
                    Buscar por Email
                  </Button>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-medium mb-2">Opção 2: Cadastrar novo paciente</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Se o paciente ainda não tem cadastro, você pode criar uma nova conta para ele.
                  </p>
                  <Button onClick={() => setModo('cadastrar')}>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Cadastrar Novo Paciente
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  if (modo === 'buscar') {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b">
          <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => setModo('escolher')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-bold">Buscar Paciente</h1>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-4 py-8">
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
      </div>
    )
  }

  if (modo === 'cadastrar') {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b">
          <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => setModo('escolher')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-bold">Cadastrar Paciente</h1>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-4 py-8">
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-4">Novo Paciente</h3>
              <p className="text-sm text-gray-500 mb-6">
                Preencha os dados para criar a conta do paciente. Ele receberá um email para definir sua senha.
              </p>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="nome">Nome completo</Label>
                  <Input
                    id="nome"
                    placeholder="João Silva"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="paciente@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="senha">Senha temporária</Label>
                  <Input
                    id="senha"
                    type="password"
                    placeholder="Mínimo 6 caracteres"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    O paciente poderá alterar a senha após fazer login.
                  </p>
                </div>

                {erroCadastro && (
                  <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
                    {erroCadastro}
                  </div>
                )}

                {sucessoCadastro && (
                  <div className="p-3 text-sm text-green-500 bg-green-50 rounded-md">
                    Paciente cadastrado com sucesso!
                  </div>
                )}

                <div className="pt-4">
                  <Button 
                    onClick={handleCadastrar} 
                    disabled={cadastrando || !nome || !email || !senha}
                    className="w-full"
                  >
                    {cadastrando ? 'Cadastrando...' : 'Cadastrar Paciente'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  return null
}
