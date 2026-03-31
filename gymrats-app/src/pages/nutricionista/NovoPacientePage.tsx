import { useNavigate, Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { ArrowLeft, Search } from 'lucide-react'

export default function NovoPacientePage() {
  const navigate = useNavigate()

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
                <Button onClick={() => navigate('/nutricionista/pacientes')}>
                  <Search className="h-4 w-4 mr-2" />
                  Buscar por Email
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
