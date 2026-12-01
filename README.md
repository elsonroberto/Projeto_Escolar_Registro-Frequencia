# Sistema Automatizado de Frequência Escolar

**Instituição parceira:** Escola Municipal Maria Júlia A. S. Rodrigues — Palmas/TO.

Este projeto foi feito para a disciplina de **Programação para Web II**. Criamos uma API para organizar turmas, alunos, responsáveis, registros de presença ou falta e justificativas. O sistema também possui cadastro de usuário, login com JWT e recuperação de senha.

## 1. Integrantes e divisão dos CRUDs

| Integrante | CRUD desenvolvido |
|---|---|
| Aquiles dos Santos | **[Responsáveis]** |
| Elson Roberto | **[Turmas]** |
| Janilson Andrade | **[Alunos]** |
| Lucas Macedo | **[Justificativas]** |
| Wilkonys Oliveira | **[Frequências]** |

## 2. Tecnologias utilizadas

- **Node.js:** v26.12.1 (versão utilizada nos testes; o projeto aceita Node.js 20 ou superior).
- **Express:** 4.21.2 — rotas da API.
- **Prisma:** 6.19.3 — acesso ao banco de dados.
- **SQLite:** banco de dados.
- **JWT e bcryptjs:** autenticação e proteção das senhas.
- **Zod:** validação dos dados.

## 3. Como instalar e executar

No terminal, clone o repositório (substituindo `URL_DO_REPOSITORIO` pelo link do GitHub):

```powershell
git clone URL_DO_REPOSITORIO Frequencia_Escolar
cd Frequencia_Escolar
npm install
Copy-Item .env.example .env
```

Abra o arquivo `.env`, confira `DATABASE_URL="file:./dev.db"` e `PORT=3000`, e substitua `JWT_SECRET` por uma chave longa e aleatória.

Em seguida, execute:

```powershell
npx prisma migrate deploy
npx prisma generate
npm run dev
```

A API ficará disponível em **http://localhost:3000**. Para conferir se está funcionando, acesse **http://localhost:3000/health**.

## 4. Rotas da API

### Cadastro, login e recuperação de senha

| Método | Rota | O que faz | JWT? | Exemplo de Body (JSON) |
|---|---|---|---|---|
| POST | `/api/auth/register` | Cadastra usuário | Não | `{"nome":"Professor Teste","email":"teste@example.com","senha":"SenhaTeste123!"}` |
| POST | `/api/auth/login` | Faz login e gera JWT | Não | `{"email":"teste@example.com","senha":"SenhaTeste123!"}` |
| GET | `/api/auth/me` | Consulta usuário logado | Sim | — |
| POST | `/api/auth/forgot-password` | Solicita recuperação | Não | `{"email":"teste@example.com"}` |
| POST | `/api/auth/reset-password` | Redefine a senha | Não | `{"token":"TOKEN_DE_RECUPERACAO","novaSenha":"NovaSenha123!"}` |

### Os cinco CRUDs

Todas as rotas abaixo exigem **JWT** no cabeçalho `Authorization: Bearer SEU_TOKEN`. As requisições `GET` e `DELETE` não precisam de Body.

| Método | Rota | O que faz | JWT? | Exemplo de Body (JSON) |
|---|---|---|---|---|
| POST | `/api/turmas` | Cadastra turma | Sim | `{"nome":"8A","turno":"MATUTINO","anoLetivo":2026}` |
| GET | `/api/turmas` | Lista turmas | Sim | — |
| GET | `/api/turmas/:id` | Busca turma por ID | Sim | — |
| PATCH | `/api/turmas/:id` | Atualiza turma | Sim | `{"turno":"VESPERTINO"}` |
| DELETE | `/api/turmas/:id` | Exclui turma | Sim | — |
| POST | `/api/responsaveis` | Cadastra responsável | Sim | `{"nome":"Responsável Teste","telefone":"(63) 99999-0000","parentesco":"Mãe"}` |
| GET | `/api/responsaveis` | Lista responsáveis | Sim | — |
| GET | `/api/responsaveis/:id` | Busca responsável por ID | Sim | — |
| PATCH | `/api/responsaveis/:id` | Atualiza responsável | Sim | `{"telefone":"(63) 98888-0000"}` |
| DELETE | `/api/responsaveis/:id` | Exclui responsável | Sim | — |
| POST | `/api/alunos` | Cadastra aluno | Sim | `{"nome":"Aluno Teste","matricula":"TESTE-001","turmaId":1,"responsavelId":1}` |
| GET | `/api/alunos` | Lista alunos | Sim | — |
| GET | `/api/alunos/:id` | Busca aluno por ID | Sim | — |
| PATCH | `/api/alunos/:id` | Atualiza aluno | Sim | `{"ativo":false}` |
| DELETE | `/api/alunos/:id` | Exclui aluno | Sim | — |
| POST | `/api/frequencias` | Registra presença ou falta | Sim | `{"data":"2026-11-27","disciplina":"Matemática","status":"FALTA","alunoId":1}` |
| GET | `/api/frequencias` | Lista frequências | Sim | — |
| GET | `/api/frequencias/:id` | Busca frequência por ID | Sim | — |
| PATCH | `/api/frequencias/:id` | Atualiza frequência | Sim | `{"disciplina":"História"}` |
| DELETE | `/api/frequencias/:id` | Exclui frequência | Sim | — |
| POST | `/api/justificativas` | Registra justificativa de falta | Sim | `{"motivo":"Consulta médica","frequenciaId":1,"responsavelId":1}` |
| GET | `/api/justificativas` | Lista justificativas | Sim | — |
| GET | `/api/justificativas/:id` | Busca justificativa por ID | Sim | — |
| PATCH | `/api/justificativas/:id` | Atualiza justificativa | Sim | `{"motivo":"Justificativa confirmada pela escola"}` |
| DELETE | `/api/justificativas/:id` | Exclui justificativa | Sim | — |

Substitua `:id` pelo ID real do registro. Nos exemplos de aluno e justificativa, use os IDs gerados nos cadastros anteriores.

## 5. Como testar pelo Postman

O arquivo de testes está em **`docs/postman/colecao.postman_collection.json`**.

1. Inicie a API com `npm run dev` e importe esse JSON no **Postman**.
2. Execute `GET /health`, cadastre um usuário e faça login. A coleção salva o **JWT** automaticamente.
3. Teste as pastas nesta ordem: **Turmas → Responsáveis → Alunos → Frequências → Justificativas**. A coleção também guarda os IDs criados.
4. Teste as consultas e atualizações de cada CRUD. As exclusões ficam na pasta **09 — Exclusões**, na ordem: Justificativa → Frequência → Aluno → Responsável → Turma.
5. Por último, teste a **recuperação de senha**. Solicite o token em `POST /api/auth/forgot-password`. Nesta versão de desenvolvimento, ele aparece no **terminal onde a API está rodando**. Copie o token para a variável `resetToken` da coleção e execute `POST /api/auth/reset-password`. Depois faça login com a nova senha.

Use apenas dados fictícios nos testes. O arquivo `.env` e a pasta `node_modules` não devem ser enviados ao GitHub; as migrations e o JSON do Postman devem estar no repositório.
