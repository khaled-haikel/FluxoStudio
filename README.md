# FluxoStudio

**FluxoStudio** é uma aplicação web de gerenciamento de tarefas com design **premium** e voltada à produtividade real. A interface foi pensada para quem gerencia fluxos de trabalho com alta densidade de informação, mantendo clareza e controle sem sacrificar a estética.

---

## ✨ O que você pode fazer com o FluxoStudio

- **Criar tarefas detalhadas** com título, descrição, prioridade, status e prazo — tudo num compositor expansível estilo editor moderno
- **Monitorar em tempo real** quantas tarefas estão ativas, concluídas ou com prioridade urgente pelo painel de estatísticas
- **Gerenciar visualmente** cada tarefa com edição inline, atualização de status e exclusão direta sem sair da tela
- **Filtrar por urgência e status** para manter o foco no que importa
- **Trabalhar com prazos claros**: chips de prazo alertam visualmente quando uma entrega está próxima ou atrasada

---

## 🛠️ Tecnologias

| Camada | Tecnologia |
|---|---|
| Interface | React.js 18 |
| Estilo | Vanilla CSS com glassmorphism e variáveis CSS |
| Ícones | React Icons |
| HTTP | Axios |
| Tipografia | Outfit + JetBrains Mono (Google Fonts) |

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

# Inicie o servidor de desenvolvimento
npm start
```

A aplicação abrirá automaticamente em `http://localhost:3000`.

---

## 📁 Estrutura do Projeto

```
FluxoStudio/
├── public/
│   └── index.html
├── src/
│   ├── Create.js         # Compositor de nova tarefa
│   ├── Home.js           # Tela principal com cards e dashboard
│   ├── App.js            # Componente raiz
│   ├── App.css           # Estilos dos componentes
│   └── index.css         # Design system (tokens, cores, tipografia)
├── package.json
└── README.md
```

---

*Desenvolvido por Khaled.*

