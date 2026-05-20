# FluxoStudio

**FluxoStudio** é uma aplicação web fullstack de gerenciamento de tarefas com design **premium** e voltada à produtividade real. A interface foi pensada para quem gerencia fluxos de trabalho com alta densidade de informação, mantendo clareza e controle sem sacrificar a estética.

---

## 🔗 Links do Projeto
- **Repositório GitHub**: [https://github.com/khaled-haikel/FluxoStudio](https://github.com/khaled-haikel/FluxoStudio)
- **Quadro Kanban (GitHub Projects)**: [https://github.com/users/khaled-haikel/projects/2/views/1](https://github.com/users/khaled-haikel/projects/2/views/1)

---

## ✨ O que você pode fazer com o FluxoStudio

- **Criar tarefas detalhadas** com título, descrição, prioridade, status e prazo — tudo num compositor expansível estilo editor moderno
- **Monitorar em tempo real** quantas tarefas estão ativas, concluídas ou com prioridade urgente pelo painel de estatísticas
- **Gerenciar visualmente** cada tarefa com edição inline, atualização de status e exclusão direta sem sair da tela
- **Filtrar por urgência e status** para manter o foco no que importa
- **Trabalhar com prazos claros**: chips de prazo alertam visualmente quando uma entrega está próxima ou atrasada
- **Persistência real**: todos os dados são salvos no servidor e sobrevivem ao refresh da página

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
| Frontend | React.js 18 |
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
│   ├── Home.js            # Tela principal com cards e dashboard
│   ├── App.js             # Componente raiz
│   ├── App.css            # Estilos dos componentes
│   └── index.css          # Design system (tokens, cores, tipografia)
├── package.json
└── README.md
```

---

*Desenvolvido por Khaled.*

