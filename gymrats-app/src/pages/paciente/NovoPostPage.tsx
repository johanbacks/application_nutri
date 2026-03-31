import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Textarea } from '../../components/ui/textarea'
import { Input } from '../../components/ui/input'
import { ArrowLeft, Loader2, Send } from 'lucide-react'

export default function NovoPostPage() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [conteudo, setConteudo] = useState('')
  const [imagemUrl, setImagemUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !profile) return

    setUploading(true)
    const fileExt = file.name.split('.').pop()
    const fileName = `${profile.id}-${Date.now()}.${fileExt}`
    const filePath = `posts/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('images')
      .upload(filePath, file)

    if (!uploadError) {
      const { data } = supabase.storage.from('images').getPublicUrl(filePath)
      setImagemUrl(data.publicUrl)
    }

    setUploading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile || !conteudo.trim()) return

    setLoading(true)

    await supabase.from('posts').insert({
      autor_id: profile.id,
      conteudo: conteudo.trim(),
      nutritionist_id: profile.nutritionist_id || profile.id,
      imagem_url: imagemUrl || null,
      ativo: true
    })

    setLoading(false)
    navigate('/paciente/comunidade')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link to="/paciente/comunidade" className="text-primary">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-xl font-bold">Novo Post</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Compartilhe sua jornada</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Textarea
                placeholder="No que você está pensando? Compartilhe sua refeição, treino ou experiência..."
                value={conteudo}
                onChange={(e) => setConteudo(e.target.value)}
                rows={6}
                required
              />

              <div className="space-y-2">
                <label className="text-sm font-medium">Adicionar imagem (URL)</label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                />
                {uploading && (
                  <p className="text-sm text-gray-500 flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Enviando imagem...
                  </p>
                )}
                {imagemUrl && (
                  <div className="mt-2">
                    <img src={imagemUrl} alt="Preview" className="max-h-48 rounded-lg" />
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm" 
                      className="mt-2 text-red-500"
                      onClick={() => setImagemUrl('')}
                    >
                      Remover imagem
                    </Button>
                  </div>
                )}
              </div>

              <div className="flex gap-4">
                <Button type="button" variant="outline" onClick={() => navigate('/paciente/comunidade')}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={loading || !conteudo.trim()}>
                  {loading ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4 mr-2" />
                  )}
                  Publicar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
