# SaúdeFem — Sistema Clínico (RFCC Jaraguá do Sul)

Aplicação web desenvolvida em **Next.js 16 (App Router + Turbopack)**, **TypeScript** e **Tailwind CSS**, reproduzindo fielmente os protótipos e telas em SVG da **Rede Feminina de Combate ao Câncer (RFCC) — Jaraguá do Sul / SC**.

---

## 🎨 Mapeamento dos Arquivos SVG para Telas e Componentes

| Arquivo SVG | Tela / Funcionalidade | Componente Correspondente |
| :--- | :--- | :--- |
| `01 — Login.svg` | **Tela de Login e Seleção de Perfil** | [`LoginView.tsx`](file:///C:/Users/davii/RFC%20Clinica/src/components/LoginView.tsx) / rota [`/login`](file:///C:/Users/davii/RFC%20Clinica/src/app/login/page.tsx) |
| `02 — Agenda (Dashboard).svg` | **Dashboard da Agenda do Dia** | [`AgendaView.tsx`](file:///C:/Users/davii/RFC%20Clinica/src/components/AgendaView.tsx), [`Sidebar.tsx`](file:///C:/Users/davii/RFC%20Clinica/src/components/Sidebar.tsx), [`TopBar.tsx`](file:///C:/Users/davii/RFC%20Clinica/src/components/TopBar.tsx) |
| `03 — Modal Paciente (Dados Pessoais).svg` | **Gaveta da Paciente (Aba Dados Pessoais)** | [`PatientModalDrawer.tsx`](file:///C:/Users/davii/RFC%20Clinica/src/components/PatientModalDrawer.tsx) |
| `03a — Modal Paciente (Endereço).svg` | **Gaveta da Paciente (Aba Endereço)** | [`PatientModalDrawer.tsx`](file:///C:/Users/davii/RFC%20Clinica/src/components/PatientModalDrawer.tsx) |
| `03b — Modal Paciente (Contatos).svg` | **Gaveta da Paciente (Aba Contatos)** | [`PatientModalDrawer.tsx`](file:///C:/Users/davii/RFC%20Clinica/src/components/PatientModalDrawer.tsx) |
| `03c — Modal Paciente (Recepção).svg` | **Gaveta da Paciente (Aba Recepção)** | [`PatientModalDrawer.tsx`](file:///C:/Users/davii/RFC%20Clinica/src/components/PatientModalDrawer.tsx) |
| `03d — Modal Paciente (Anamnese).svg` | **Gaveta da Paciente (Aba Anamnese)** | [`PatientModalDrawer.tsx`](file:///C:/Users/davii/RFC%20Clinica/src/components/PatientModalDrawer.tsx) |
| `04 — Modal WhatsApp.svg` | **Modal de Confirmação via WhatsApp** | [`WhatsAppModal.tsx`](file:///C:/Users/davii/RFC%20Clinica/src/components/WhatsAppModal.tsx) |

---

## 🚀 Como Executar o Projeto

### Pré-requisitos
- Node.js >= 18 (recomendado Node 20+)
- npm ou pnpm

### 1. Instalar dependências (já instaladas neste diretório)
```bash
npm install
```

### 2. Rodar em ambiente de desenvolvimento
```bash
npm run dev
```
Acesse em seu navegador: [http://localhost:3000](http://localhost:3000)

### 3. Rodar build de produção
```bash
npm run build
npm run start
```

---

## 🌟 Funcionalidades Implementadas

### 1. Autenticação e Perfis (`01 — Login.svg`)
- Banner esquerdo vibrante com gradiente oficial e o brasão em alta resolução da **RFCC Jaraguá do Sul - SC** (`/public/rfcc-logo.png`).
- Seletor de Perfis de Acesso:
  - **Recepcionista** (Emília — Agenda e cadastro)
  - **Médica** (Dra. Ana Beatriz — Consulta e anamnese)
  - **Enfermeira** (Carla Silva — Procedimentos)
- Campos de e-mail e senha com visualizador (mostrar/ocultar senha) e recuperação de senha.

### 2. Agenda Clínica Interativa (`02 — Agenda (Dashboard).svg`)
- **Filtros por Status em tempo real**:
  - `Marcado` (Rosa / Magenta)
  - `Em Andamento` (Âmbar)
  - `Atendido` (Verde Esmeralda)
  - `Faltou` (Cinza ardósia)
- **Divisão por Períodos**: Manhã e Tarde com badge central de **"Intervalo · Almoço"**.
- **Busca Global**: Filtra instantaneamente por nome da paciente, número de protocolo ou procedimento.
- **Ações Rápidas**:
  - Clique no card abre o Prontuário Completo da paciente.
  - Ícone de WhatsApp direto no card.
  - Alteração de status rápida via dropdown.
  - Botão **+ Encaixe**: Inserção rápida de paciente para atendimento extra hoje.
  - Botão **Atribuir Paciente**: Agendamento de paciente para médica responsável.

### 3. Ficha Clínica & Prontuário (`03` a `03d`)
Gaveta lateral (Drawer) animada com navegação em 5 abas:
- **Dados Pessoais**: Identificação, tratamento, cálculo automático de idade a partir da data de nascimento, documentos (CPF e CNS com máscara).
- **Endereço**: CEP com botão de busca e preenchimento automático integrado via API ViaCEP, logradouro, número, complemento, bairro, cidade, UF e código IBGE.
- **Contatos**: Múltiplos telefones, tipo (Celular, Fixo, etc.), switch de WhatsApp e botão de adicionar novos telefones.
- **Recepção**: Data da Última Menstruação (D.U.M.), Convênio médico (Particular, SUS, Unimed, etc.) e campo de observações.
- **Anamnese**: Histórico reprodutivo (1ª relação, 1ª menstruação, paridade normal/cesárea, curetagem, aborto, anticoncepcional) e avaliação clínica (Câncer na Família, Mamas e Sintomas) com barra de ferramentas de formatação.
- **Persistência**: Alterações são salvas em memória e sincronizadas com o `localStorage`.

### 4. Integração com WhatsApp (`04 — Modal WhatsApp.svg`)
- Modal com pré-visualização estilizada em balão de mensagem do WhatsApp.
- Mensagem personalizada com nome, data, horário, procedimento e protocolo.
- Campo de edição para ajustes antes do envio.
- Botão **Abrir WhatsApp** que redireciona diretamente para a API `https://wa.me/` com a mensagem pré-formatada.

### 5. Gestão de Pacientes (Aba "Pacientes")
- Tabela com lista de todas as pacientes cadastradas.
- Busca por nome, CPF e filtro por plano de saúde/convênio.
- Botão **+ Novo Paciente** que permite cadastrar novas mulheres com a ficha completa.

---

## 📁 Estrutura do Projeto

```
RFC Clinica/
├── public/
│   ├── rfcc-logo.png           # Logotipo oficial da RFCC Jaraguá do Sul extraído do SVG
│   └── svgs/                   # Arquivos SVG originais de referência
├── src/
│   ├── app/
│   │   ├── globals.css         # Configurações de estilo Tailwind CSS v4
│   │   ├── layout.tsx          # Layout raiz e metadados SaúdeFem
│   │   ├── page.tsx            # Página principal integrando Dashboard, Agenda, Drawer e Modais
│   │   └── login/
│   │       └── page.tsx        # Rota dedicada para a tela de Login
│   ├── components/
│   │   ├── LoginView.tsx       # Tela de login (01 — Login.svg)
│   │   ├── Sidebar.tsx         # Barra lateral de navegação (02 — Agenda)
│   │   ├── TopBar.tsx          # Barra superior com busca e perfil
│   │   ├── AgendaView.tsx      # Agenda do Dia e timeline (02 — Agenda)
│   │   ├── PatientsView.tsx    # Listagem e gestão de pacientes
│   │   ├── PatientModalDrawer.tsx # Gaveta da paciente com 5 abas (03 a 03d)
│   │   ├── WhatsAppModal.tsx   # Modal de WhatsApp (04 — Modal WhatsApp)
│   │   ├── EncaixeModal.tsx    # Modal de encaixe rápido
│   │   ├── AtribuirModal.tsx   # Modal de atribuição de consulta
│   │   ├── HelpModal.tsx       # Guia do sistema
│   │   └── SettingsModal.tsx   # Configurações e restauração de dados
│   ├── data/
│   │   └── mockData.ts         # Dados clínicos iniciais espelhando os protótipos
│   ├── types/
│   │   └── index.ts            # Tipagens TypeScript (Patient, Appointment, Role, etc.)
│   └── utils/
│       └── helpers.ts          # Máscaras de CPF, CEP, Telefone, cálculo de idade e ViaCEP
├── package.json
├── tsconfig.json
└── README.md
```
