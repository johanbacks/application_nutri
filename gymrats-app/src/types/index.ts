export type UserType = 'nutricionista' | 'paciente'

export interface Profile {
  id: string
  email: string
  name: string
  role: UserType
  photo_url?: string
  invite_code?: string
  nutritionist_id?: string
  daily_water_goal?: number
  created_at: string
  updated_at?: string
  telefone?: string
  objetivos?: string
  alergias?: string[]
  comorbidades?: string
}

export interface Nutricionista {
  profile_id: string
  cref: string
  especialidade?: string
  bio?: string
}

export interface Paciente {
  profile_id: string
  nutricionista_id: string
  data_nascimento?: string
  telefone?: string
  objetivos?: string
  alergias?: string[]
  comorbidades?: string
}

export interface Prontuario {
  id: string
  paciente_id: string
  data: string
  peso?: number
  altura?: number
  pressao_arterial?: string
  observacoes?: string
  anamnese?: string
  created_at?: string
}

export interface Alimento {
  id: number
  name: string
  nome?: string
  grupo?: string
  caloria?: number
  proteina?: number
  carboidrato?: number
  gordura?: number
  fibra?: number
  porcao?: number
  unidade?: string
}

export interface PlanoAlimentar {
  id: string
  paciente_id: string
  nutricionista_id: string
  nome: string
  created_at?: string
}

export type RefeicaoTipo = 'cafe' | 'almoco' | 'jantar' | 'lanche'

export interface Refeicao {
  id: string
  plano_id: string
  tipo: RefeicaoTipo
  horario?: string
  observacao?: string
  refeicao_alimentos?: RefeicaoAlimento[]
}

export interface RefeicaoAlimento {
  refeicao_id: string
  alimento_id: number
  quantidade: number
  alimentos?: Alimento
}

export interface Post {
  id: string
  autor_id: string
  conteudo: string
  imagem_url?: string
  nutricionista_id: string
  ativo: boolean
  created_at: string
  profiles?: Profile
  curtidas_count?: number
  comentarios_count?: number
  is_liked?: boolean
}

export interface Comentario {
  id: string
  post_id: string
  autor_id: string
  conteudo: string
  created_at: string
  profiles?: Profile
}

export interface Curtida {
  post_id: string
  usuario_id: string
  created_at: string
}
