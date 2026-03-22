# FluxoStudio — Sistema de Gestão de Tarefas

**FluxoStudio** é uma aplicação web full-stack de gerenciamento de tarefas desenvolvida em 4 entregas incrementais, com foco em experiência premium, design moderno e boas práticas de engenharia de software.

> [!IMPORTANT]
> **Entrega Atual (Commit 1 de 4):** Este commit contém apenas o **Frontend** completo e funcional. O backend, banco de dados, filtros e painel Kanban serão adicionados nas próximas entregas conforme o roadmap abaixo.

---

## ✨ Funcionalidades (Entrega 1 — Frontend Premium)

- **Interface "Deep Tech"**: Tema escuro com detalhes em neon azul, glassmorphism e tipografia técnica
- **Dashboard de Estatísticas**: Total de tarefas, fluxos ativos e prioridade máxima em tempo real
- **Task Composer**: Criação de tarefas com título, descrição, prioridade, status e prazo
- **Cards Interativos**: Edição inline e exclusão de tarefas
- **100% em Português (PT-BR)** e totalmente responsivo (mobile-first)

---

## 🗺️ Roadmap de Entregas

| # | Entrega | Foco | Status |
|---|---------|------|--------|
| **1** | Frontend Premium | Interface completa + UX/UI | ✅ Concluído |
| **2** | Backend + Banco de Dados | API REST com Node.js + MongoDB | 🔵 Próximo |
| **3** | Filtros Inteligentes | Busca, filtros por status/prioridade e ordenação | ⏳ Planejado |
| **4** | Autenticação + Kanban | Login com JWT, board Kanban e dashboard de produtividade | ⏳ Planejado |

---

## 🛠️ Tecnologias Utilizadas

### Entrega 1 (atual)
- **React.js 18** — Biblioteca principal de UI
- **Axios** — Cliente HTTP para futura integração com a API
- **React Icons** — Biblioteca de ícones
- **Vanilla CSS** — Sistema de design customizado com variáveis CSS e glassmorphism
- **Fontes**: `Outfit` (UI principal) e `JetBrains Mono` (dados técnicos)

### Entregas futuras (planejado)
- **Node.js + Express.js** — Servidor da API REST
- **MongoDB + Mongoose** — Banco de dados NoSQL e ODM
- **JWT** — Autenticação de usuários
- **React DnD** — Drag and drop para o painel Kanban

---

## 📋 Pré-requisitos

- [Node.js](https://nodejs.org/en/) v18+ (LTS recomendado)
- npm (incluído com o Node.js)

---

## 🔧 Instalação e Execução Local

```bash
# 1. Clone ou baixe o repositório
git clone <url-do-repositorio>

# 2. Acesse a pasta do projeto
cd FluxoStudio

# 3. Instale as dependências
npm install

# 4. Inicie o servidor de desenvolvimento
npm start
```

A aplicação abrirá automaticamente em `http://localhost:3000`.

> **Nota:** Na Entrega 1, a aplicação funciona em modo **demo** — os dados são gerenciados localmente no React. A integração com o backend real ocorrerá na Entrega 2.

---

## 📁 Estrutura do Projeto

```
FluxoStudio/
├── public/
│   └── index.html
├── src/
│   ├── components/       # Componentes reutilizáveis
│   ├── App.js            # Componente raiz
│   ├── App.css           # Estilos globais e design system
│   └── index.js          # Ponto de entrada
├── package.json
└── README.md
```

---

*Desenvolvido por Laish — Projeto Full-Stack para apresentação acadêmica.*
