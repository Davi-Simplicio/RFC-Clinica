# SaúdeFem — Sistema Clínico (RFCC Jaraguá do Sul)

Front-end web do **SaúdeFem**, sistema de agenda e prontuário da **Rede Feminina de Combate ao Câncer (RFCC) — Jaraguá do Sul / SC**, desenvolvido em **Next.js 16 (App Router + Turbopack)**, **React 19**, **TypeScript** e **Tailwind CSS 4**, a partir dos protótipos em SVG.

Todos os dados (pacientes, agenda, procedimentos e profissionais) vêm da API REST do repositório **RFC-Clinica-backend**. Nada é salvo no navegador além do token de sessão.

---

## 🚀 Como executar

### Pré-requisitos
- Node.js 20+ (testado com Node 24)
- Back-end em execução (`RFC-Clinica-backend`, por padrão em `http://localhost:8080`)

### 1. Configurar a URL da API
```bash
cp .env.example .env.local   # ajuste NEXT_PUBLIC_API_URL se necessário
```
Sem `.env.local`, o padrão é `http://localhost:8080/api`.

### 2. Instalar dependências
```bash
npm ci
```
O `package-lock.json` aponta para o registry público (`registry.npmjs.org`). Se você usa um mirror corporativo, basta configurá-lo no seu `~/.npmrc` — o npm troca o host automaticamente.

### 3. Rodar em desenvolvimento
```bash
npm run dev
```
Acesse [http://localhost:3000](http://localhost:3000). Sem sessão, a aplicação redireciona para `/login`.
No perfil `dev` do back-end existem usuários de teste (veja o README do back-end).

### 4. Qualidade e build
```bash
npm run lint        # ESLint (next/core-web-vitals)
npm run typecheck   # next typegen + tsc
npm test            # testes unitários (Vitest)
npm run build       # build de produção
npm run start
```

---

## 🔐 Autenticação

- `POST /api/auth/login` retorna um **token JWT**; ele é guardado no `sessionStorage` (expira ao fechar a aba ou quando o token vence).
- Todas as chamadas à API enviam `Authorization: Bearer <token>`.
- Se a API responder **401** (token inválido/expirado), a sessão é encerrada e o usuário volta para `/login`.
- Nome, perfil e e-mail exibidos na barra lateral e no topo são os do usuário autenticado.

---

## 🌟 Funcionalidades

### Login (`01 — Login.svg`)
- Seletor de perfil (atalho para os e-mails de teste), e-mail e senha com mostrar/ocultar.
- Mensagens de erro da API exibidas no formulário.
- "Esqueceu a senha?" orienta a procurar o administrador (recuperação por e-mail ainda não implementada no back-end).

### Agenda (`02 — Agenda (Dashboard).svg`)
- Visualização **Dia / Semana / Mês** a partir da data selecionada (padrão: hoje), com navegação anterior/próximo, seletor de data e atalho "Hoje".
- Filtros por status (Marcado, Em andamento, Atendido, Faltou) e busca por paciente, protocolo ou procedimento.
- Divisão Manhã / Tarde, alteração rápida de status, WhatsApp no card.
- **+ Encaixe** e **Atribuir Paciente**: formulário único (`AppointmentFormModal`) com paciente, profissional e procedimento carregados da API, data, horário e duração. O protocolo é gerado pelo back-end.

### Ficha da paciente (`03` a `03d`)
Gaveta lateral com 5 abas: Dados Pessoais, Endereço (busca de CEP via ViaCEP), Contatos, Recepção e Anamnese.
Antes de gravar, o front valida nome, data de nascimento (no passado), CPF (dígitos verificadores) e D.U.M.; o back-end repete as validações. A gaveta só fecha quando a API confirma a gravação.

### WhatsApp (`04 — Modal WhatsApp.svg`)
Mensagem pré-formatada com data, horário, procedimento e protocolo; abre `https://wa.me/`. O envio é bloqueado se a paciente não tiver telefone.

### Pacientes
Lista com busca por nome/CPF e filtro por convênio, cadastro e exclusão.

---

## 📁 Estrutura

```
RFC-Clinica/
├── docs/
│   ├── design/                 # SVGs originais, previews e script render_previews.py
│   └── screenshots/            # Capturas da aplicação
├── public/rfcc-logo.png
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Layout raiz (pt-BR) e metadados
│   │   ├── page.tsx            # Dashboard (exige sessão; carrega dados da API)
│   │   └── login/page.tsx      # Login e criação da sessão
│   ├── components/
│   │   ├── LoginView.tsx
│   │   ├── Sidebar.tsx / TopBar.tsx
│   │   ├── AgendaView.tsx
│   │   ├── PatientsView.tsx
│   │   ├── PatientModalDrawer.tsx
│   │   ├── AppointmentFormModal.tsx   # Encaixe e atribuição
│   │   ├── WhatsAppModal.tsx
│   │   ├── HelpModal.tsx / SettingsModal.tsx
│   ├── services/
│   │   ├── api.ts              # Cliente REST (token, erros, mapeamento DTO ↔ tela)
│   │   ├── session.ts          # Sessão JWT no sessionStorage
│   │   └── useSession.ts       # Hook (useSyncExternalStore)
│   ├── types/index.ts
│   └── utils/helpers.ts        # Datas, máscaras, validação de CPF, ViaCEP
├── .env.example
└── vitest.config.mts
```

### Mapeamento dos SVGs

| Arquivo (`docs/design/`) | Tela | Componente |
| :--- | :--- | :--- |
| `01 — Login.svg` | Login | `LoginView.tsx`, `app/login/page.tsx` |
| `02 — Agenda (Dashboard).svg` | Agenda | `AgendaView.tsx`, `Sidebar.tsx`, `TopBar.tsx` |
| `03` a `03d — Modal Paciente (...)` | Ficha da paciente | `PatientModalDrawer.tsx` |
| `04 — Modal WhatsApp.svg` | WhatsApp | `WhatsAppModal.tsx` |
