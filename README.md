# 💻 IntelliData - Frontend de Gestão Comercial Multi-Tenant & IA

Interface web moderna, performante e responsiva para a plataforma de **Gestão Comercial IntelliData**. Desenvolvida como uma Single Page Application (SPA) com **React 18**, **TypeScript**, **Vite**, **Tailwind CSS**, gerenciamento de estado via **Zustand** e sincronização de dados com **TanStack React Query**, integrada ao backend **FastAPI** e assistente de **Inteligência Artificial (Google Gemini & Ollama Local)**.

---

## 📋 Sumário
- [Funcionalidades Principais](#-funcionalidades-principais)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Pré-requisitos](#-pré-requisitos)
- [Passo a Passo de Instalação e Execução](#-passo-a-passo-de-instalação-e-execução)
- [Configuração de Ambiente (.env)](#-configuração-de-ambiente-env)
- [Dados de Acesso Padrão (Ambiente Demo)](#-dados-de-acesso-padrão-ambiente-demo)
- [Controle de Acessos e Permissões (RBAC)](#-controle-de-acessos-e-permissões-rbac)
- [Módulos e Rotas da Aplicação](#-módulos-e-rotas-da-aplicação)
- [Agente de Inteligência Artificial Integrado](#-agente-de-inteligência-artificial-integrado)
- [Scripts Disponíveis](#-scripts-disponíveis)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Integração com a API Backend](#-integração-com-a-api-backend)

---

## ✨ Funcionalidades Principais

* **Arquitetura Multi-Tenant**: Suporte nativo a múltiplos inquilinos com isolamento completo de dados por empresa e gestão centralizada para administradores de plataforma (`SuperTenantRoute`).
* **Autenticação Segura & Sessão Inteligente**:
  * Login com tenant, e-mail e senha.
  * Injeção dinâmica de JWT Bearer Token com interceptors Axios.
  * Renovação silenciosa de token via Refresh Token com fila concorrente de requisições.
  * Fluxo obrigatório de troca de senha no primeiro acesso para usuários criados por administradores.
* **Painel de Controle e Indicadores (Dashboard Overview)**:
  * KPIs em tempo real (faturamento, pedidos, ticket médio e contas em aberto).
  * Gráficos e tabelas com resumo de produtos mais vendidos e alertas de estoque baixo.
* **Módulo de Vendas & Faturamento**:
  * Emissão ágil de ordens de venda com seleção instantânea de clientes e catálogo de itens.
  * Cálculo automatizado de subtotal, descontos, acréscimos e total líquido.
  * Condições de pagamento flexíveis com geração e visualização de parcelas.
  * Visualização de detalhes da venda e cancelamento com validações de regra de negócio.
* **Catálogo de Produtos & Controle de Estoque**:
  * Cadastro detalhado de mercadorias com preço de custo, margem de lucro e preço de venda.
  * Agrupamento por categorias e vínculo com fornecedores.
  * Registro e auditoria de movimentações de estoque (entradas, saídas e ajustes manuais).
* **Gestão de Pessoas (Clientes, Fornecedores e Colaboradores)**:
  * Cadastro unificado com validação e formatação de CPF/CNPJ, contatos e endereços.
  * Vinculação de colaboradores a papéis (perfis de acesso) e criação de usuários de acesso ao sistema.
* **Módulo Financeiro Completo**:
  * Painel consolidado de Contas a Receber e Contas a Pagar.
  * Liquidação/baixa de títulos com data de pagamento, juros e descontos.
  * Configuração de formas e condições de pagamento disponíveis para a empresa.
* **Controle de Acesso Granular (RBAC - Role Based Access Control)**:
  * Matriz completa de permissões segregadas por domínio (`vendas:criar`, `financeiro:ler`, `ia:usar`, etc.).
  * Proteção declarativa de rotas e componentes conforme permissões ativas do usuário.
* **Assistente de Inteligência Artificial com Tool Calling**:
  * Chat conversacional contextualizado com o tenant e regras da empresa.
  * Alternância dinâmica entre modelos na nuvem (**Google Gemini**) e locais (**Ollama / IBM Granite**).
  * Exibição visual e em tempo real da execução de ferramentas/skills do agente (`AIAgentActivity`).
  * Histórico de sessões de conversa e configurações de chave de API por empresa.
* **Design System & Dark Mode**:
  * Identidade visual personalizada (paleta *NEXUS Steel & Navy*).
  * Suporte nativo a Tema Claro e Tema Escuro com persistência de preferência.
  * Tipografia refinada utilizando *Manrope* e *JetBrains Mono*.
  * Feedback visual dinâmico através de toasts animados, modais acessíveis e skeletons.
* **Landing Page Institucional**:
  * Apresentação pública dos recursos do sistema, diferenciais competitivos e botão direto para contato via WhatsApp.

---

## 🛠️ Tecnologias Utilizadas

| Tecnologia | Versão | Finalidade |
| :--- | :--- | :--- |
| **React** | `18.3.1` | Biblioteca base para construção da interface de usuário declarativa |
| **TypeScript** | `5.5.3` | Tipagem estática rigorosa para escalabilidade e prevenção de erros |
| **Vite** | `5.3.4` | Build tool de alta performance com Fast Refresh e Proxy integrado |
| **Tailwind CSS** | `3.4.7` | Framework CSS utilitário com design tokens customizados e modo escuro |
| **React Router DOM** | `6.25.1` | Roteamento declarativo com suporte a rotas aninhadas e guards |
| **Zustand** | `4.5.4` | Gerenciamento de estado global leve e persistente (Auth, IA Chat, Tema, Toasts) |
| **TanStack React Query** | `5.51.15` | Sincronização, cache e gerenciamento de estado assíncrono do servidor |
| **Axios** | `1.7.2` | Cliente HTTP com interceptors para tokens JWT e refresh automático |
| **React Hook Form + Zod** | `7.52` / `3.23` | Gerenciamento e validação declarativa de formulários com esquemas |
| **Lucide React** | `0.414.0` | Conjunto abrangente de ícones SVG otimizados |
| **React Markdown + Remark GFM**| `10.1` / `4.0` | Renderização formatada de respostas ricas do agente de Inteligência Artificial |

---

## 📦 Pré-requisitos

Certifique-se de ter instalado em seu ambiente:
* **Node.js**: Versão `18.x` ou `20.x` LTS (ou superior)
* **npm**: Versão `9.x` ou superior (ou `pnpm` / `yarn`)
* **Navegador Moderno**: Google Chrome, Mozilla Firefox, Microsoft Edge, etc.
* **Backend [nexus-api](https://github.com/joaovsfaria/nexus-api)**: Executando localmente na porta padrão `8000` (necessário para consumir os endpoints e efetuar login)

---

## 🚀 Passo a Passo de Instalação e Execução

Siga as etapas abaixo utilizando o terminal (PowerShell, Command Prompt ou Bash):

### 1. Acessar o Diretório do Frontend
Caso esteja na raiz do repositório principal:
```bash
cd nexus-frontent
```

### 2. Instalar as Dependências do Projeto
Execute o gerenciador de pacotes para baixar todas as dependências declaradas no `package.json`:
```bash
npm install
```

### 3. Configurar as Variáveis de Ambiente (`.env`)
Copie o arquivo de exemplo `.env.example` para gerar o arquivo `.env`:

* **Windows (PowerShell):**
  ```powershell
  copy .env.example .env
  ```
* **Linux / macOS:**
  ```bash
  cp .env.example .env
  ```

> 💡 **Nota sobre o Proxy do Vite:** Por padrão, o arquivo `vite.config.ts` já possui um proxy configurado que redireciona todas as requisições iniciadas com `/api` para `http://localhost:8000`. Logo, em ambiente local, não é estritamente obrigatório definir `VITE_API_URL`, a menos que o backend esteja rodando em outro host ou porta.

### 4. Iniciar o Servidor de Desenvolvimento
```bash
npm run dev
```

A aplicação será compilada e estará acessível em:
👉 **`http://localhost:3000`**

---

## ⚙️ Configuração de Ambiente (.env)

| Variável | Obrigatória | Padrão | Descrição |
| :--- | :---: | :---: | :--- |
| `VITE_API_URL` | Não | `/api` | URL base do backend. Quando omitida, o Vite usa o proxy interno apontando para `http://localhost:8000`. Em produção, informe a URL completa da API (ex: `https://api.seudominio.com`). |

---

## 🔑 Dados de Acesso Padrão (Ambiente Demo)

Para testar o frontend conectado ao backend pré-populado pelo script `python -m app.database.seed_mock` da API:

| Campo | Conta Administrador | Conta Vendedor |
| :--- | :--- | :--- |
| **Identificador (Tenant)** | `demo` | `demo` |
| **E-mail** | `admin@demo.com` | `vendedor1@demo.com` |
| **Senha** | `admin123` | `vend123` |
| **Perfil** | Administrador da Empresa (Acesso total) | Vendedor (Restrito a vendas e consultas) |

---

## 🛡️ Controle de Acessos e Permissões (RBAC)

O frontend implementa um modelo de autorização baseado em papéis alinhado ao backend:

1. **Guardião de Rota Autenticada (`ProtectedRoute`)**:
   Verifica se o usuário possui sessão ativa e `accessToken` válido. Se não autenticado, redireciona para `/login`. Se o usuário possui a flag `deve_trocar_senha = true`, o modal obrigatório de troca de credencial é acionado antes de permitir a navegação.

2. **Guardião de Permissões Granulares (`PermissionRoute`)**:
   Compara as permissões efetivas do usuário (obtidas na rota `GET /auth/me`) com a chave necessária para o módulo:
   * `vendas:ler` / `vendas:criar` / `vendas:editar`
   * `produtos:ler` / `produtos:criar` / `produtos:editar` / `estoque:movimentar`
   * `pessoas:ler` / `pessoas:criar` / `pessoas:editar`
   * `financeiro:ler` / `financeiro:criar` / `financeiro:configurar`
   * `empresa:ler` / `empresa:editar`
   * `ia:usar` / `ia:configurar`
   * `papeis:gerenciar` / `usuarios:gerenciar`

3. **Guardião de Administrador da Plataforma (`SuperTenantRoute`)**:
   Garante que telas administrativas de catálogo (`/tenants`) só possam ser acessadas por contas de inquilinos autorizados (`isPlatformAdmin`).

---

## 🗺️ Módulos e Rotas da Aplicação

```text
/ (Pública)                      ➔ Landing Page institucional com apresentação e WhatsApp CTA
/login (Pública)                 ➔ Autenticação por Tenant ID, E-mail e Senha
/register (Pública)              ➔ Auto-cadastro de nova Empresa (Criação de Tenant autônomo)
│
└── / (Área Autenticada - DashboardLayout)
    ├── /dashboard               ➔ Visão geral dos indicadores de faturamento e vendas
    ├── /vendas                  ➔ Gestão de ordens de venda, criação de pedidos e parcelas
    ├── /produtos                ➔ Catálogo de produtos, precificação e histórico de estoque
    ├── /pessoas                 ➔ Gestão unificada de clientes, fornecedores e colaboradores
    ├── /financeiro              ➔ Contas a pagar/receber, conciliação e baixas de títulos
    ├── /acessos                 ➔ Configuração de papéis, matriz de permissões e credenciais
    ├── /empresa                 ➔ Dados cadastrais da empresa e credenciais de IA
    ├── /tenants                 ➔ Gestão e status de provisionamento de bancos dos tenants
    └── /ai                      ➔ Assistente inteligente conversacional com tool calling
```

---

## 🤖 Agente de Inteligência Artificial Integrado

A tela do assistente de IA (`/ai`) oferece uma experiência completa e reativa:

* **Múltiplos Provedores**:
  * **Local**: Modelos executados via **Ollama** (ex: `granite3.2`, `granite3.2:8b` da IBM). Ideal para privacidade total e custo zero de inferência.
  * **Nuvem**: Modelos de ponta do **Google Gemini** (ex: `gemini-1.5-flash`, `gemini-2.0-flash`).
* **Tool Calling Visual (`AIAgentActivity`)**:
  Quando o modelo decide consultar o banco de dados da empresa (ex: verificar estoque, emitir relatório de vendas ou calcular inadimplência), o frontend exibe em tempo real:
  * A ferramenta acionada e o status da execução.
  * Os argumentos enviados e os dados retornados pela API.
* **Persistência de Sessão**:
  O estado do chat é mantido globalmente pelo **Zustand** (`useAIChatStore`), permitindo que você navegue entre outras telas do sistema enquanto o assistente processa respostas longas ou executa tarefas complexas.

---

## 📜 Scripts Disponíveis

No diretório do frontend, você pode executar:

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Inicia o servidor Vite local com Hot Module Replacement na porta `3000` |
| `npm run build` | Valida as tipagens TypeScript (`tsc`) e compila os assets otimizados para produção em `dist/` |
| `npm run typecheck` | Executa a verificação estática de tipos do TypeScript sem gerar arquivos de saída |
| `npm run lint` | Executa o linter ESLint para validar boas práticas e consistência do código |
| `npm run preview` | Inicia um servidor local para inspecionar e testar a build de produção gerada |

---

## 📂 Estrutura do Projeto

```text
nexus-frontent/
├── public/                       # Arquivos estáticos e favicons
├── src/
│   ├── components/               # Componentes reutilizáveis de interface
│   │   ├── layout/               # Estrutura base (DashboardLayout, Sidebar, Topbar)
│   │   └── ui/                   # Design System (Button, Input, Modal, Card, Table,
│   │                             # DatePicker, SearchableSelect, AIAgentActivity, etc.)
│   ├── hooks/                    # Hooks utilitários customizados
│   │   ├── useDebounce.ts        # Otimização de filtros e buscas em tempo real
│   │   └── usePermissao.ts       # Hook declarativo para conferência de permissões RBAC
│   ├── modules/                  # Módulos de domínio e páginas de negócio
│   │   ├── acessos/              # Gestão de papéis, permissões e usuários
│   │   ├── ai/                   # Assistente de IA, histórico e seletor de modelos
│   │   ├── auth/                 # Login, cadastro de empresa e troca de senha
│   │   ├── dashboard/            # Visão geral, gráficos e KPIs
│   │   ├── empresa/              # Configurações do tenant e painel super-tenant
│   │   ├── financeiro/           # Contas a pagar, receber e formas de pagamento
│   │   ├── landing/              # Landing Page pública com componentes modulares
│   │   ├── pessoas/              # Clientes, fornecedores e colaboradores
│   │   ├── produtos/             # Produtos, categorias e histórico de movimentações
│   │   └── vendas/               # Emissão e acompanhamento de ordens de venda
│   ├── routes/                   # Configuração e guardiões de rotas
│   │   ├── AppRoutes.tsx         # Mapeamento central de rotas da aplicação
│   │   ├── PermissionRoute.tsx   # Guardião por chave de permissão ou admin
│   │   └── ProtectedRoute.tsx    # Guardião de autenticação e troca de senha
│   ├── services/                 # Clientes e camadas de comunicação HTTP (Axios)
│   │   ├── api.ts                # Instância base com interceptors e refresh silencioso
│   │   ├── aiService.ts          # Endpoints do assistente e configurações de IA
│   │   ├── authService.ts        # Login, logout, refresh e dados do perfil (/me)
│   │   ├── empresaService.ts     # Dados e atualizações do cadastro da empresa
│   │   ├── financeiroService.ts  # Títulos, baixas e formas de pagamento
│   │   ├── pessoaService.ts      # CRUD de clientes, fornecedores e funcionários
│   │   ├── produtoService.ts     # CRUD de produtos e movimentação de estoque
│   │   ├── queryClient.ts        # Instância e configurações do React Query
│   │   ├── roleService.ts        # Consulta e edição de papéis e permissões
│   │   ├── tenantService.ts      # Gestão administrativa de tenants
│   │   ├── usuarioService.ts     # Criação e manutenção de usuários
│   │   └── vendaService.ts       # Emissão, itens e cancelamento de vendas
│   ├── store/                    # Gerenciamento de estado global com Zustand
│   │   ├── useAIChatStore.ts     # Mensagens, histórico e status de execução da IA
│   │   ├── useAuthStore.ts       # Tokens, dados do usuário autenticado e permissões
│   │   ├── useFilterStore.ts     # Filtros globais compartilhados entre tabelas
│   │   ├── useThemeStore.ts      # Alternância e persistência de Tema Claro/Escuro
│   │   └── useToastStore.ts      # Notificações visuais flutuantes do sistema
│   ├── types/                    # Interfaces e definições de tipo TypeScript
│   ├── utils/                    # Funções utilitárias (formatações monetárias, datas, etc.)
│   ├── App.tsx                   # Provedores raiz (React Query, ToastContainer, Router)
│   ├── index.css                 # Estilos globais e diretivas do Tailwind CSS
│   ├── main.tsx                  # Ponto de entrada da aplicação React
│   └── vite-env.d.ts             # Declaração de tipos de variáveis de ambiente
├── .env.example                  # Modelo de variáveis de ambiente
├── eslint.config.js              # Configuração do ESLint v9
├── index.html                    # Documento HTML raiz e importação de fontes
├── package.json                  # Manifesto de dependências e scripts do Node.js
├── postcss.config.js             # Processamento do Tailwind CSS
├── tailwind.config.js            # Configuração do Design System e cores NEXUS
├── tsconfig.json                 # Configurações do compilador TypeScript
└── vite.config.ts                # Configuração do servidor Vite e Proxy para o backend
```

---

## 🔗 Integração com a API Backend

Para executar o ambiente completo de desenvolvimento:

1. **Terminal 1 (Backend):**
   ```powershell
   cd nexus-api
   .\venv\Scripts\Activate.ps1
   uvicorn app.main:app --reload
   ```
   *API rodando em `http://localhost:8000`*

2. **Terminal 2 (Frontend):**
   ```powershell
   cd nexus-frontent
   npm run dev
   ```
   *Frontend rodando em `http://localhost:3000`*

3. **Navegação:**
   Acesse **`http://localhost:3000`** e faça o login com o tenant `demo`. As chamadas à API serão direcionadas sem problemas de CORS graças ao proxy nativo do Vite configurado no projeto.
