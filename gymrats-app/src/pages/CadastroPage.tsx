import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Salad, Loader2, User, ChefHat } from 'lucide-react'

export default function CadastroPage() {
  const [inputEmail, setInputEmail] = useState('')
  const [inputPassword, setInputPassword] = useState('')
  const [inputNome, setInputNome] = useState('')
  const [inputTipo, setInputTipo] = useState<'nutricionista' | 'paciente'>('nutricionista')
  const [tipoSelecionado, setTipoSelecionado] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signUp } = useAuth()

  const handleSelecionarTipo = (novoTipo: 'nutricionista' | 'paciente') => {
    if (!tipoSelecionado) {
      setInputTipo(novoTipo)
      setTipoSelecionado(true)
    }
  }

  const handleEditarTipo = () => {
    setTipoSelecionado(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    console.log('Cadastrando:', { inputEmail, inputNome, inputTipo })

    try {
      const resultado = await signUp(inputEmail, inputPassword, inputNome, inputTipo)
      console.log('Resultado do signup:', resultado)
      
      if (resultado && resultado.error) {
        console.error('Erro no signup:', resultado.error)
        if (resultado.error.message && resultado.error.message.includes('user_already_exists')) {
          setError('Este email já está cadastrado. Faça login ou use outro email.')
        } else {
          setError(resultado.error.message || 'Erro ao criar conta. Verifique seus dados.')
        }
        setLoading(false)
      } else {
        console.log('Cadastro realizado com sucesso!')
        setTimeout(() => {
          window.location.href = '/login'
        }, 100)
      }
    } catch (err) {
      console.error('Erro inesperado:', err)
      setError('Erro ao criar conta. Verifique seus dados.')
    } finally {
      setTimeout(() => setLoading(false), 500)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-green-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-primary rounded-full">
              <Salad className="h-8 w-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl">Criar Conta</CardTitle>
          <CardDescription>
            Cadastre-se no GymRats Nutrition
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
                {error}
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="nome">Nome completo</Label>
              <Input
                id="nome"
                type="text"
                placeholder="Seu nome"
                value={inputNome}
                onChange={(e) => setInputNome(e.target.value)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={inputEmail}
                onChange={(e) => setInputEmail(e.target.value)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                minLength={6}
                value={inputPassword}
                onChange={(e) => setInputPassword(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Tipo de conta</Label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleSelecionarTipo('nutricionista')}
                  disabled={tipoSelecionado}
                  className={`flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-colors ${
                    inputTipo === 'nutricionista'
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border hover:border-primary/50'
                  } ${tipoSelecionado ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <ChefHat className="h-5 w-5" />
                  <span className="text-sm font-medium">Nutricionista</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelecionarTipo('paciente')}
                  disabled={tipoSelecionado}
                  className={`flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-colors ${
                    inputTipo === 'paciente'
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border hover:border-primary/50'
                  } ${tipoSelecionado ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <User className="h-5 w-5" />
                  <span className="text-sm font-medium">Paciente</span>
                </button>
              </div>
              {tipoSelecionado && (
                <button
                  type="button"
                  onClick={handleEditarTipo}
                  className="text-sm text-primary hover:underline"
                >
                  Editar tipo de conta
                </button>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Criar Conta
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            Já tem conta?{' '}
            <Link to="/login" className="text-primary hover:underline">
              Entre
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
