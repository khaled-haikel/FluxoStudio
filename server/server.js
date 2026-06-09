const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;

// ─── Caminho do "banco de dados" JSON ────────────────────────────────────────
const DB_PATH = path.join(__dirname, 'data', 'tasks.json');

// ─── Middlewares ─────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── Helpers de leitura/escrita ──────────────────────────────────────────────
const ensureDbFileExists = () => {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, '[]', 'utf-8');
  }
};

const readTasks = () => {
  try {
    ensureDbFileExists();
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
};

const writeTasks = (tasks) => {
  ensureDbFileExists();
  fs.writeFileSync(DB_PATH, JSON.stringify(tasks, null, 2), 'utf-8');
};

// Gera um ID no formato hex de 24 caracteres (similar ao MongoDB ObjectId)
const generateId = () => crypto.randomBytes(12).toString('hex');

// ─── ROTAS ───────────────────────────────────────────────────────────────────

// GET /tasks — Listar todas as tarefas (com filtros opcionais via query params)
//   ?status=Concluído      → filtra por status
//   ?priority=Urgente      → filtra por prioridade
//   ?search=termo          → busca no título e descrição
//   ?sort=dueDate           → ordena por campo (dueDate, title, createdAt)
//   ?order=asc|desc         → direção da ordenação
app.get('/tasks', (req, res) => {
  let tasks = readTasks();
  const { status, priority, search, sort, order } = req.query;

  // Filtro por status
  if (status) {
    tasks = tasks.filter(t => t.status === status);
  }

  // Filtro por prioridade
  if (priority) {
    tasks = tasks.filter(t => t.priority === priority);
  }

  // Busca textual (título ou descrição)
  if (search) {
    const termo = search.toLowerCase();
    tasks = tasks.filter(t =>
      (t.title && t.title.toLowerCase().includes(termo)) ||
      (t.description && t.description.toLowerCase().includes(termo))
    );
  }

  // Ordenação
  if (sort) {
    tasks.sort((a, b) => {
      let valA = a[sort] || '';
      let valB = b[sort] || '';
      if (sort === 'dueDate' || sort === 'createdAt') {
        valA = new Date(valA || 0).getTime();
        valB = new Date(valB || 0).getTime();
      }
      if (valA < valB) return order === 'desc' ? 1 : -1;
      if (valA > valB) return order === 'desc' ? -1 : 1;
      return 0;
    });
  }

  res.json(tasks);
});

// GET /tasks/stats — Estatísticas gerais (endpoint bônus)
app.get('/tasks/stats', (req, res) => {
  const tasks = readTasks();
  res.json({
    total: tasks.length,
    pending: tasks.filter(t => t.status !== 'Concluído').length,
    completed: tasks.filter(t => t.status === 'Concluído').length,
    urgent: tasks.filter(t => t.priority === 'Urgente').length,
    byStatus: {
      'A Fazer': tasks.filter(t => t.status === 'A Fazer').length,
      'Em Andamento': tasks.filter(t => t.status === 'Em Andamento').length,
      'Concluído': tasks.filter(t => t.status === 'Concluído').length,
    },
    byPriority: {
      'Baixa': tasks.filter(t => t.priority === 'Baixa').length,
      'Média': tasks.filter(t => t.priority === 'Média').length,
      'Urgente': tasks.filter(t => t.priority === 'Urgente').length,
    }
  });
});

// GET /tasks/:id — Buscar tarefa por ID
app.get('/tasks/:id', (req, res) => {
  const tasks = readTasks();
  const task = tasks.find(t => t._id === req.params.id);

  if (!task) {
    return res.status(404).json({ error: 'Tarefa não encontrada.' });
  }

  res.json(task);
});

// POST /tasks — Criar nova tarefa
app.post('/tasks', (req, res) => {
  const { title, description, priority, status, dueDate, category } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'O título é obrigatório.' });
  }

  const newTask = {
    _id: generateId(),
    title: title.trim(),
    description: description ? description.trim() : '',
    priority: priority || 'Média',
    status: status || 'A Fazer',
    category: category || null,
    dueDate: dueDate || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const tasks = readTasks();
  tasks.unshift(newTask); // Adiciona no início (mais recente primeiro)
  writeTasks(tasks);

  res.status(201).json(newTask);
});

// PUT /tasks/:id — Atualizar tarefa existente
app.put('/tasks/:id', (req, res) => {
  const tasks = readTasks();
  const index = tasks.findIndex(t => t._id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: 'Tarefa não encontrada.' });
  }

  const { title, description, priority, status, dueDate, category } = req.body;

  tasks[index] = {
    ...tasks[index],
    title: title !== undefined ? title.trim() : tasks[index].title,
    description: description !== undefined ? description.trim() : tasks[index].description,
    priority: priority || tasks[index].priority,
    status: status || tasks[index].status,
    category: category !== undefined ? category : tasks[index].category,
    dueDate: dueDate !== undefined ? dueDate : tasks[index].dueDate,
    updatedAt: new Date().toISOString(),
  };

  writeTasks(tasks);
  res.json(tasks[index]);
});

// DELETE /tasks/:id — Remover tarefa
app.delete('/tasks/:id', (req, res) => {
  const tasks = readTasks();
  const index = tasks.findIndex(t => t._id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: 'Tarefa não encontrada.' });
  }

  const [removed] = tasks.splice(index, 1);
  writeTasks(tasks);

  res.json(removed);
});

// ─── Inicialização ──────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n  ⚡ FluxoStudio API rodando em http://localhost:${PORT}`);
  console.log(`  📂 Dados armazenados em: ${DB_PATH}\n`);
});
