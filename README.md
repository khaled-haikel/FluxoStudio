# FluxoStudio

**FluxoStudio** é uma aplicação web fullstack de gerenciamento de tarefas com design **premium** e voltada à produtividade real. A interface foi pensada para quem gerencia fluxos de trabalho com alta densidade de informação, mantendo clareza e controle sem sacrificar a estética.

---

## 🔗 Links do Projeto
- **Repositório GitHub**: [https://github.com/khaled-haikel/FluxoStudio](https://github.com/khaled-haikel/FluxoStudio)
- **Quadro Kanban (GitHub Projects)**: [https://github.com/users/khaled-haikel/projects/2/views/1](https://github.com/users/khaled-haikel/projects/2/views/1)

---

## ✨ O que você pode fazer com o FluxoStudio

- **Alternar Visualizações**: Escolha entre a tradicional **Visualização em Lista** ou o dinâmico **Quadro Kanban**
- **Quadro Kanban Interativo (Drag & Drop)**: Organize fluxos arrastando e soltando tarefas de forma simples e rápida entre as colunas *A Fazer*, *Em Andamento* e *Concluído*
- **Análise Visual & Dashboards (Chart.js)**: Painel de análises contendo gráfico de rosca para status das tarefas e gráfico de barras horizontais para distribuição por prioridades
- **Modal de Detalhes Expandidos**: Clique em qualquer tarefa nas visualizações de Lista ou Kanban para abrir um modal completo contendo descrição detalhada, prazos, categorias e histórico
- **Filtros e Busca Avançados**: Busque tarefas por texto e filtre dinamicamente por status, prioridade e categoria
- **Ordenação Dinâmica**: Ordene facilmente as tarefas pelo prazo de entrega (mais próximo/distante) ou data de criação (mais recente/antigo)
- **Categorização Inteligente**: Organize tarefas atribuindo categorias (*Trabalho*, *Estudo*, *Pessoal*, *Urgente*, *Ideia*) com badges visuais coloridos
- **Criar tarefas detalhadas**: Use o compositor de tarefas com título, descrição, prioridade, status, categoria e prazo
- **Persistência de Dados**: Backend robusto em Express com banco de dados em arquivo JSON, mantendo dados salvos e atualizados

---

## 🏗️ Arquitetura

O projeto segue uma arquitetura **cliente-servidor** com separação clara de responsabilidades:

```
┌──────────────────┐       HTTP (REST API)       ┌──────────────────┐
│    FRONTEND      │ ◄──────────────────────────► │    BACKEND       │
│  React.js (3000) │    GET / POST / PUT / DELETE │  Express (5000)  │
│                  │                              │                  │
│  - Componentes   │                              │  - Rotas REST    │
│  - Estado local  │                              │  - Validação     │
│  - UI Premium    │                              │  - Persistência  │
└──────────────────┘                              └────────┬─────────┘
                                                           │
                                                  ┌────────▼─────────┐
                                                  │   JSON Database  │
                                                  │  tasks.json      │
                                                  └──────────────────┘
```

---

## 🛠️ Tecnologias

| Camada | Tecnologia |
|---|---|
| Frontend | React.js 18 + [Chart.js](https://www.chartjs.org/) (`react-chartjs-2`) |
| Backend | Node.js + Express |
| Banco de Dados | JSON File Storage |
| Estilo | Vanilla CSS com glassmorphism e variáveis CSS |
| HTTP Client | Axios |
| Ícones | React Icons |
| Tipografia | Outfit + JetBrains Mono (Google Fonts) |

---

## 📡 API REST — Endpoints

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/tasks` | Lista todas as tarefas (suporta filtros) |
| `GET` | `/tasks/:id` | Busca uma tarefa pelo ID |
| `GET` | `/tasks/stats` | Retorna estatísticas gerais |
| `POST` | `/tasks` | Cria uma nova tarefa |
| `PUT` | `/tasks/:id` | Atualiza uma tarefa existente |
| `DELETE` | `/tasks/:id` | Remove uma tarefa |

### Filtros disponíveis (query params)

```
GET /tasks?status=Concluído          → Filtra por status
GET /tasks?priority=Urgente          → Filtra por prioridade
GET /tasks?search=relatório          → Busca no título e descrição
GET /tasks?sort=dueDate&order=asc    → Ordena por campo
```

---

## 📋 Pré-requisitos

- [Node.js](https://nodejs.org/en/) v18+ (LTS recomendado)
- npm (incluído com o Node.js)

---

## 🔧 Instalação e Execução Local

```bash
# Clone o repositório
git clone https://github.com/khaled-haikel/FluxoStudio.git

# Acesse a pasta
cd FluxoStudio

# Instale as dependências
npm install

# Inicie frontend + backend simultaneamente
npm run dev
```

O frontend abrirá em `http://localhost:3000` e a API roda em `http://localhost:5000`.

### Scripts disponíveis

| Comando | O que faz |
|---|---|
| `npm run dev` | Roda frontend + backend ao mesmo tempo |
| `npm run server` | Roda só o backend (porta 5000) |
| `npm run client` | Roda só o frontend (porta 3000) |
| `npm start` | Alias para o frontend |

---

## 📁 Estrutura do Projeto

```
FluxoStudio/
├── public/
│   └── index.html
├── server/
│   ├── server.js          # API REST Express
│   └── data/
│       └── tasks.json     # Banco de dados JSON
├── src/
│   ├── Create.js          # Compositor de nova tarefa
│   ├── Home.js            # Tela principal com filtros, dashboard e listagem
│   ├── KanbanBoard.js     # Quadro Kanban interativo com Drag & Drop
│   ├── TaskDetailModal.js # Modal de visualização detalhada da tarefa
│   ├── App.js             # Componente raiz
│   ├── App.css            # Estilos dos componentes
│   └── index.css          # Design system (tokens, cores, tipografia)
├── package.json
└── README.md
```

---

*Desenvolvido por Khaled.*

