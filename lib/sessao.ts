import { cache } from 'react'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

// Helpers memoizados por requisição (React `cache`): layout e página da mesma navegação
// chamavam `auth()` e buscavam o usuário logado cada um por conta própria — agora a
// sessão e o usuário são resolvidos uma única vez por request e reaproveitados.

export const getSessao = cache(() => auth())

export const buscarUsuarioPorEmail = cache((email: string) =>
  prisma.usuario.findUnique({
    where: { email },
    include: { equipes: { include: { equipe: true } } },
  })
)
