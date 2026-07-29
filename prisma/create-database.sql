-- =============================================================================
-- Flow — Leticia Frazon: Criação Completa do Banco de Dados
-- Gerado em: 2026-07-29
-- Execute este script inteiro no SQL Editor do Neon (banco vazio).
-- Ordem respeitada: enums → tabelas sem FK → tabelas com FK → índices → seed.
-- =============================================================================


-- =============================================================================
-- ENUMS
-- =============================================================================

CREATE TYPE "Recorrencia" AS ENUM (
  'NAO',
  'DIARIAMENTE',
  'SEMANALMENTE',
  'MENSALMENTE'
);

CREATE TYPE "TipoLancamento" AS ENUM (
  'DESPESA',
  'RECEITA'
);

CREATE TYPE "StatusLancamento" AS ENUM (
  'PENDENTE',
  'PAGO',
  'CANCELADO'
);

CREATE TYPE "CampoAlterado" AS ENUM (
  'CRIACAO',
  'TITULO',
  'DESCRICAO',
  'DT_VENCIMENTO',
  'PRIORIDADE',
  'DIFICULDADE',
  'COLUNA',
  'CONCLUSAO',
  'REABERTURA',
  'RESPONSAVEL',
  'ANEXO_REMOVIDO'
);


-- =============================================================================
-- TABELAS BASE (sem dependências externas)
-- =============================================================================

CREATE TABLE "workspace" (
  "id"        TEXT         NOT NULL DEFAULT gen_random_uuid(),
  "nome"      TEXT         NOT NULL,
  "dt_insert" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "workspace_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "opcao_prioridade" (
  "id"   INTEGER NOT NULL,
  "nome" TEXT    NOT NULL,

  CONSTRAINT "OpcaoPrioridade_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "opcao_dificuldade" (
  "id"   INTEGER NOT NULL,
  "nome" TEXT    NOT NULL,

  CONSTRAINT "OpcaoDificuldade_pkey" PRIMARY KEY ("id")
);


-- =============================================================================
-- EQUIPE (depende de workspace)
-- =============================================================================

CREATE TABLE "equipe" (
  "id"           TEXT         NOT NULL DEFAULT gen_random_uuid(),
  "nome"         TEXT         NOT NULL,
  "descricao"    TEXT,
  "workspace_id" TEXT         NOT NULL,
  "dt_insert"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "dt_update"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "equipe_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "equipe_workspace_id_fkey" FOREIGN KEY ("workspace_id")
    REFERENCES "workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE
);


-- =============================================================================
-- USUARIO (depende de workspace)
-- =============================================================================

CREATE TABLE "usuario" (
  "id"           TEXT         NOT NULL DEFAULT gen_random_uuid(),
  "nome"         TEXT         NOT NULL,
  "email"        TEXT         NOT NULL,
  "senha"        TEXT         NOT NULL,
  "dt_insert"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "ativo"        BOOLEAN      NOT NULL DEFAULT true,
  "cargo"        TEXT,
  "dt_update"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "imagem"       TEXT,
  "role"         TEXT         NOT NULL DEFAULT 'USER',
  "workspace_id" TEXT         NOT NULL,

  CONSTRAINT "usuario_pkey"      PRIMARY KEY ("id"),
  CONSTRAINT "usuario_email_key" UNIQUE ("email"),
  CONSTRAINT "Usuario_workspace_id_fkey" FOREIGN KEY ("workspace_id")
    REFERENCES "workspace"("id") ON UPDATE CASCADE
);


-- =============================================================================
-- EQUIPE_USUARIO (depende de equipe + usuario)
-- =============================================================================

CREATE TABLE "equipe_usuario" (
  "equipe_id"  TEXT         NOT NULL,
  "usuario_id" TEXT         NOT NULL,
  "role"       TEXT         NOT NULL DEFAULT 'MEMBER',
  "dt_insert"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "equipe_usuario_pkey" PRIMARY KEY ("equipe_id", "usuario_id"),
  CONSTRAINT "equipe_usuario_equipe_id_fkey" FOREIGN KEY ("equipe_id")
    REFERENCES "equipe"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "equipe_usuario_usuario_id_fkey" FOREIGN KEY ("usuario_id")
    REFERENCES "usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE
);


-- =============================================================================
-- COLUNA (depende de workspace + equipe)
-- =============================================================================

CREATE TABLE "coluna" (
  "id"           TEXT         NOT NULL DEFAULT gen_random_uuid(),
  "nome"         TEXT         NOT NULL,
  "cor"          TEXT,
  "workspace_id" TEXT         NOT NULL,
  "dt_insert"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "dt_update"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "equipe_id"    TEXT,

  CONSTRAINT "Coluna_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Coluna_workspace_id_fkey" FOREIGN KEY ("workspace_id")
    REFERENCES "workspace"("id") ON UPDATE CASCADE,
  CONSTRAINT "coluna_equipe_id_fkey" FOREIGN KEY ("equipe_id")
    REFERENCES "equipe"("id") ON DELETE SET NULL ON UPDATE CASCADE
);


-- =============================================================================
-- PROJETO (depende de workspace + usuario + equipe)
-- =============================================================================

CREATE TABLE "projeto" (
  "id"                     TEXT         NOT NULL DEFAULT gen_random_uuid(),
  "nome"                   TEXT         NOT NULL,
  "workspace_id"           TEXT         NOT NULL,
  "dt_insert"              TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "descricao"              TEXT,
  "dt_acesso"              TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "dt_update"              TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "usuario_id"             TEXT         NOT NULL,
  "ativo"                  BOOLEAN      NOT NULL DEFAULT true,
  "imagem"                 TEXT,
  "equipe_id"              TEXT,
  "fase_macro"             TEXT,
  "erp"                    TEXT,
  "dados_acesso"           TEXT,
  "status_cliente"         TEXT                  DEFAULT 'EM_ANDAMENTO',
  "pacote_onblox"          TEXT,
  "tipo_integracao"        TEXT,
  "motivo_pausa"           TEXT,
  "data_inicio"            TIMESTAMP(3),
  "data_prevista_entrega"  TIMESTAMP(3),
  "link_fluxo_implantacao" TEXT,

  CONSTRAINT "projeto_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Projeto_workspace_id_fkey" FOREIGN KEY ("workspace_id")
    REFERENCES "workspace"("id") ON UPDATE CASCADE,
  CONSTRAINT "Projeto_usuario_id_fkey" FOREIGN KEY ("usuario_id")
    REFERENCES "usuario"("id") ON UPDATE CASCADE,
  CONSTRAINT "projeto_equipe_id_fkey" FOREIGN KEY ("equipe_id")
    REFERENCES "equipe"("id") ON DELETE SET NULL ON UPDATE CASCADE
);


-- =============================================================================
-- PROJETO_COLUNA — tabela pivot projeto ↔ coluna (depende de projeto + coluna + usuario)
-- =============================================================================

CREATE TABLE "projeto_coluna" (
  "projeto_id"     TEXT         NOT NULL,
  "coluna_id"      TEXT         NOT NULL,
  "ordem"          INTEGER      NOT NULL,
  "data_inicio"    TIMESTAMP(3),
  "data_fim"       TIMESTAMP(3),
  "responsavel_id" TEXT,

  CONSTRAINT "projeto_coluna_pkey" PRIMARY KEY ("projeto_id", "coluna_id"),
  CONSTRAINT "ProjetoColuna_projeto_id_fkey" FOREIGN KEY ("projeto_id")
    REFERENCES "projeto"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "ProjetoColuna_coluna_id_fkey" FOREIGN KEY ("coluna_id")
    REFERENCES "coluna"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "projeto_coluna_responsavel_id_fkey" FOREIGN KEY ("responsavel_id")
    REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE
);


-- =============================================================================
-- TAREFA (depende de coluna + opcao_dificuldade + opcao_prioridade + projeto + usuario)
-- =============================================================================

CREATE TABLE "tarefa" (
  "id"                  TEXT          NOT NULL DEFAULT gen_random_uuid(),
  "titulo"              TEXT          NOT NULL,
  "descricao"           TEXT,
  "usuario_id"          TEXT,
  "dt_insert"           TIMESTAMP(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "coluna_id"           TEXT,
  "concluida"           BOOLEAN       NOT NULL DEFAULT false,
  "dificuldade_id"      INTEGER       NOT NULL,
  "dt_conclusao"        TIMESTAMP(3),
  "dt_update"           TIMESTAMP(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "dt_vencimento"       TIMESTAMP(3),
  "prioridade_id"       INTEGER       NOT NULL,
  "projeto_id"          TEXT          NOT NULL,
  "recorrencia"         "Recorrencia" NOT NULL DEFAULT 'NAO',
  "dias_recorrencia"    TEXT,
  "dia_mes_recorrencia" INTEGER,
  "formato"             TEXT,
  "selecionar"          TEXT,
  "ordem"               INTEGER       NOT NULL DEFAULT 0,

  CONSTRAINT "tarefa_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Tarefa_coluna_id_fkey" FOREIGN KEY ("coluna_id")
    REFERENCES "coluna"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "Tarefa_dificuldade_id_fkey" FOREIGN KEY ("dificuldade_id")
    REFERENCES "opcao_dificuldade"("id") ON UPDATE CASCADE,
  CONSTRAINT "Tarefa_prioridade_id_fkey" FOREIGN KEY ("prioridade_id")
    REFERENCES "opcao_prioridade"("id") ON UPDATE CASCADE,
  CONSTRAINT "Tarefa_projeto_id_fkey" FOREIGN KEY ("projeto_id")
    REFERENCES "projeto"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "Tarefa_usuario_id_fkey" FOREIGN KEY ("usuario_id")
    REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE
);


-- =============================================================================
-- NOTIFICACAO (depende de usuario x2 + tarefa)
-- =============================================================================

CREATE TABLE "notificacao" (
  "id"              TEXT         NOT NULL DEFAULT gen_random_uuid(),
  "workspace_id"    TEXT         NOT NULL,
  "destinatario_id" TEXT         NOT NULL,
  "remetente_id"    TEXT         NOT NULL,
  "tarefa_id"       TEXT         NOT NULL,
  "mensagem"        TEXT         NOT NULL,
  "lida"            BOOLEAN      NOT NULL DEFAULT false,
  "dt_insert"       TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "notificacao_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "notificacao_destinatario_id_fkey" FOREIGN KEY ("destinatario_id")
    REFERENCES "usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "notificacao_remetente_id_fkey" FOREIGN KEY ("remetente_id")
    REFERENCES "usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "notificacao_tarefa_id_fkey" FOREIGN KEY ("tarefa_id")
    REFERENCES "tarefa"("id") ON DELETE CASCADE ON UPDATE CASCADE
);


-- =============================================================================
-- COMENTARIO (depende de tarefa + usuario)
-- =============================================================================

CREATE TABLE "comentario" (
  "id"         TEXT         NOT NULL DEFAULT gen_random_uuid(),
  "texto"      TEXT         NOT NULL,
  "tarefa_id"  TEXT         NOT NULL,
  "usuario_id" TEXT         NOT NULL,
  "dt_insert"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "dt_update"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "imagemUrl"  TEXT,

  CONSTRAINT "Comentario_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Comentario_tarefa_id_fkey" FOREIGN KEY ("tarefa_id")
    REFERENCES "tarefa"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "Comentario_usuario_id_fkey" FOREIGN KEY ("usuario_id")
    REFERENCES "usuario"("id") ON UPDATE CASCADE
);


-- =============================================================================
-- HISTORICO_TAREFA (depende de tarefa + usuario)
-- =============================================================================

CREATE TABLE "historico_tarefa" (
  "id"           TEXT           NOT NULL DEFAULT gen_random_uuid(),
  "tarefa_id"    TEXT           NOT NULL,
  "usuario_id"   TEXT,
  "campo"        "CampoAlterado" NOT NULL,
  "valor_antigo" TEXT,
  "valor_novo"   TEXT,
  "dt_evento"    TIMESTAMP(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "HistoricoTarefa_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "HistoricoTarefa_tarefa_id_fkey" FOREIGN KEY ("tarefa_id")
    REFERENCES "tarefa"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "HistoricoTarefa_usuario_id_fkey" FOREIGN KEY ("usuario_id")
    REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE
);


-- =============================================================================
-- ANEXO (depende de tarefa)
-- =============================================================================

CREATE TABLE "anexo" (
  "id"        TEXT         NOT NULL DEFAULT gen_random_uuid(),
  "nome"      TEXT         NOT NULL,
  "url"       TEXT         NOT NULL,
  "key"       TEXT         NOT NULL,
  "tamanho"   INTEGER      NOT NULL,
  "dt_upload" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "tarefa_id" TEXT         NOT NULL,

  CONSTRAINT "Anexo_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Anexo_tarefa_id_fkey" FOREIGN KEY ("tarefa_id")
    REFERENCES "tarefa"("id") ON DELETE CASCADE ON UPDATE CASCADE
);


-- =============================================================================
-- PACOTE_TEMPLATE (depende de equipe)
-- =============================================================================

CREATE TABLE "pacote_template" (
  "id"        TEXT         NOT NULL DEFAULT gen_random_uuid(),
  "nome"      TEXT         NOT NULL,
  "descricao" TEXT,
  "equipe_id" TEXT         NOT NULL,
  "dt_insert" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "dt_update" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "pacote_template_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "pacote_template_equipe_id_fkey" FOREIGN KEY ("equipe_id")
    REFERENCES "equipe"("id") ON DELETE CASCADE ON UPDATE CASCADE
);


-- =============================================================================
-- TAREFA_TEMPLATE (depende de pacote_template)
-- =============================================================================

CREATE TABLE "tarefa_template" (
  "id"             TEXT         NOT NULL DEFAULT gen_random_uuid(),
  "titulo"         TEXT         NOT NULL,
  "descricao"      TEXT,
  "dificuldade_id" INTEGER      NOT NULL DEFAULT 1,
  "prioridade_id"  INTEGER      NOT NULL DEFAULT 1,
  "pacote_id"      TEXT         NOT NULL,
  "dt_insert"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "ordem"          INTEGER      NOT NULL DEFAULT 0,

  CONSTRAINT "tarefa_template_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "tarefa_template_pacote_id_fkey" FOREIGN KEY ("pacote_id")
    REFERENCES "pacote_template"("id") ON DELETE CASCADE ON UPDATE CASCADE
);


-- =============================================================================
-- RECURSO_EQUIPE (depende de equipe)
-- =============================================================================

CREATE TABLE "recurso_equipe" (
  "id"           TEXT         NOT NULL DEFAULT gen_random_uuid(),
  "equipe_id"    TEXT         NOT NULL,
  "titulo"       TEXT         NOT NULL,
  "url"          TEXT         NOT NULL,
  "descricao"    TEXT,
  "categoria"    TEXT,
  "icone"        TEXT,
  "tipo"         TEXT         NOT NULL DEFAULT 'LINK',
  "arquivo_nome" TEXT,
  "ordem"        INTEGER      NOT NULL DEFAULT 0,
  "dt_insert"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "dt_update"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "recurso_equipe_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "recurso_equipe_equipe_id_fkey" FOREIGN KEY ("equipe_id")
    REFERENCES "equipe"("id") ON DELETE CASCADE ON UPDATE CASCADE
);


-- =============================================================================
-- PLANO_CONTAS (workspace_id sem FK — referência de aplicação)
-- =============================================================================

CREATE TABLE "plano_contas" (
  "id"           TEXT              NOT NULL DEFAULT gen_random_uuid(),
  "workspace_id" TEXT              NOT NULL,
  "tipo"         "TipoLancamento"  NOT NULL,
  "nome"         TEXT              NOT NULL,
  "ativo"        BOOLEAN           NOT NULL DEFAULT true,
  "dt_insert"    TIMESTAMP(3)      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "dt_update"    TIMESTAMP(3)      NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "plano_contas_pkey" PRIMARY KEY ("id")
);


-- =============================================================================
-- LANCAMENTO_FINANCEIRO (depende de plano_contas + self-reference para parcelas)
-- =============================================================================

CREATE TABLE "lancamento_financeiro" (
  "id"                TEXT              NOT NULL DEFAULT gen_random_uuid(),
  "workspace_id"      TEXT              NOT NULL,
  "tipo"              "TipoLancamento"  NOT NULL,
  "descricao"         TEXT              NOT NULL,
  "beneficiario"      TEXT,
  "valor"             DECIMAL(15, 2)    NOT NULL,
  "dt_vencimento"     TIMESTAMP(3)      NOT NULL,
  "dt_pagamento"      TIMESTAMP(3),
  "numero_documento"  TEXT,
  "plano_contas_id"   TEXT              NOT NULL,
  "status"            "StatusLancamento" NOT NULL DEFAULT 'PENDENTE',
  "recorrencia"       "Recorrencia"     NOT NULL DEFAULT 'NAO',
  "numero_parcelas"   INTEGER,
  "parcela_atual"     INTEGER,
  "grupo_parcela_id"  TEXT,
  "lancamento_pai_id" TEXT,
  "dt_insert"         TIMESTAMP(3)      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "dt_update"         TIMESTAMP(3)      NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "lancamento_financeiro_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "lancamento_financeiro_plano_contas_id_fkey" FOREIGN KEY ("plano_contas_id")
    REFERENCES "plano_contas"("id") ON UPDATE CASCADE,
  CONSTRAINT "lancamento_financeiro_lancamento_pai_id_fkey" FOREIGN KEY ("lancamento_pai_id")
    REFERENCES "lancamento_financeiro"("id") ON DELETE SET NULL ON UPDATE CASCADE
);


-- =============================================================================
-- ANEXO_FINANCEIRO (depende de lancamento_financeiro)
-- =============================================================================

CREATE TABLE "anexo_financeiro" (
  "id"            TEXT         NOT NULL DEFAULT gen_random_uuid(),
  "lancamento_id" TEXT         NOT NULL,
  "nome"          TEXT         NOT NULL,
  "url"           TEXT         NOT NULL,
  "key"           TEXT         NOT NULL,
  "tamanho"       INTEGER      NOT NULL,
  "dt_upload"     TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "anexo_financeiro_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "anexo_financeiro_lancamento_id_fkey" FOREIGN KEY ("lancamento_id")
    REFERENCES "lancamento_financeiro"("id") ON DELETE CASCADE ON UPDATE CASCADE
);


-- =============================================================================
-- CLIENTE (workspace_id sem FK — referência de aplicação)
-- =============================================================================

CREATE TABLE "cliente" (
  "id"                TEXT           NOT NULL DEFAULT gen_random_uuid(),
  "workspace_id"      TEXT           NOT NULL,
  "nome"              TEXT           NOT NULL,
  "plano_contratado"  TEXT,
  "valor_mensalidade" DECIMAL(15, 2),
  "vencimento_1"      TIMESTAMP(3),
  "vencimento_2"      TIMESTAMP(3),
  "data_entrada"      TIMESTAMP(3),
  "data_prevista"     TIMESTAMP(3),
  "ativo"             BOOLEAN        NOT NULL DEFAULT true,
  "dt_insert"         TIMESTAMP(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "dt_update"         TIMESTAMP(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "cliente_pkey" PRIMARY KEY ("id")
);


-- =============================================================================
-- ÍNDICES
-- =============================================================================

CREATE INDEX "historico_tarefa_dt_evento_idx" ON "historico_tarefa"("dt_evento");
CREATE INDEX "historico_tarefa_tarefa_id_idx"  ON "historico_tarefa"("tarefa_id");


-- =============================================================================
-- SEED OBRIGATÓRIO — dados que o app precisa para funcionar
-- =============================================================================

INSERT INTO "opcao_prioridade" ("id", "nome") VALUES
  (1, 'Baixa'),
  (2, 'Média'),
  (3, 'Alta');

INSERT INTO "opcao_dificuldade" ("id", "nome") VALUES
  (1, 'Muito Fácil'),
  (2, 'Fácil'),
  (3, 'Média'),
  (4, 'Difícil'),
  (5, 'Muito Difícil');


-- =============================================================================
-- SEED INICIAL — Workspace + Usuários (prontos para executar)
-- =============================================================================

INSERT INTO "workspace" ("id", "nome") VALUES
  ('98a93a34-61ad-4b09-8dab-5bd80e7adac2', 'Leticia Frazon');

INSERT INTO "usuario" ("nome", "email", "senha", "role", "ativo", "cargo", "workspace_id") VALUES
  (
    'Admin',
    'admin@flow.com',
    '$2b$10$ZYM1FelDyLwo5m5VERcGb.NK69bYl6vu8XsX1pvpR.dJkAtZikEEi',
    'OWNER',
    true,
    'Administrador',
    '98a93a34-61ad-4b09-8dab-5bd80e7adac2'
  ),
  (
    'Leticia Frazon',
    'leticia@flow.com',
    '$2b$10$BLZFllNugBYLjOxdOqgPJeL1/mCybvaOzCOx/mVdmIQwcbwfTlhj.',
    'OWNER',
    true,
    'Administrador',
    '98a93a34-61ad-4b09-8dab-5bd80e7adac2'
  );


-- =============================================================================
-- BASELINE PARA O PRISMA (execute DEPOIS do script acima, se for usar Prisma)
-- Isso evita que "prisma migrate deploy" tente recriar as tabelas.
-- =============================================================================

-- CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
--   "id"                TEXT         NOT NULL,
--   "checksum"          TEXT         NOT NULL,
--   "finished_at"       TIMESTAMPTZ,
--   "migration_name"    TEXT         NOT NULL,
--   "logs"              TEXT,
--   "rolled_back_at"    TIMESTAMPTZ,
--   "started_at"        TIMESTAMPTZ  NOT NULL DEFAULT now(),
--   "applied_steps_count" INTEGER    NOT NULL DEFAULT 0,
--   CONSTRAINT "_prisma_migrations_pkey" PRIMARY KEY ("id")
-- );

-- INSERT INTO "_prisma_migrations"
--   ("id", "checksum", "migration_name", "finished_at", "applied_steps_count")
-- VALUES
--   (gen_random_uuid(), 'baseline', 'init_leticia_frazon', now(), 1);
