import React, { useEffect, useState, useCallback, useRef } from 'react';
import axios from 'axios';
import Create from './Create';
import KanbanBoard from './KanbanBoard';
import TaskDetailModal from './TaskDetailModal';
import './App.css';
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement,
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  MdEdit, MdDelete, MdSave, MdCancel, MdAccessTime,
  MdCheckCircle, MdPendingActions, MdListAlt, MdAssessment,
  MdErrorOutline, MdSearch, MdFilterList, MdSort, MdBarChart,
  MdViewList, MdLabel,
} from 'react-icons/md';
import { TbLayoutKanban } from 'react-icons/tb';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const API_URL = 'http://localhost:5000/tasks';
const CATEGORIES = ['Trabalho', 'Estudo', 'Pessoal', 'Urgente', 'Ideia'];

const CHART_OPTIONS_BASE = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        color: '#94a3b8',
        font: { family: 'Outfit', size: 12, weight: '600' },
        padding: 16,
        usePointStyle: true,
        pointStyleWidth: 8,
      },
    },
    tooltip: {
      backgroundColor: '#0a0a0b',
      borderColor: 'rgba(255,255,255,0.08)',
      borderWidth: 1,
      titleColor: '#f8fafc',
      bodyColor: '#94a3b8',
      titleFont: { family: 'Outfit', weight: '700' },
      bodyFont: { family: 'Outfit' },
      padding: 12,
      cornerRadius: 10,
    },
  },
};

const Home = () => {
  const [tasks, setTasks]               = useState([]);
  const [allTasks, setAllTasks]         = useState([]);
  const [refreshKey, setRefreshKey]     = useState(0);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editValues, setEditValues]     = useState({
    title: '', description: '', priority: 'Média', status: 'A Fazer', dueDate: '', category: '',
  });
  const [isLoading, setIsLoading]     = useState(false);
  const [error, setError]             = useState('');
  const [showCharts, setShowCharts]   = useState(false);
  const [viewMode, setViewMode]       = useState('list'); // 'list' | 'kanban'
  const [selectedTask, setSelectedTask] = useState(null); // modal

  // ── Filters ──────────────────────────────────────────────────────────────
  const [filters, setFilters] = useState({
    search: '', status: '', priority: '', sort: '', order: 'asc',
  });
  const debounceRef = useRef(null);

  const buildParams = useCallback((f) => {
    const p = {};
    if (f.search)   p.search   = f.search;
    if (f.status)   p.status   = f.status;
    if (f.priority) p.priority = f.priority;
    if (f.sort)     { p.sort = f.sort; p.order = f.order; }
    return p;
  }, []);

  // Close modal on Escape key
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setSelectedTask(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const fetchTasks = useCallback(async (f = filters) => {
    setIsLoading(true);
    try {
      const { data } = await axios.get(API_URL, { params: buildParams(f) });
      setTasks(data || []);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Falha na sincronização. O servidor de dados está offline.');
    } finally {
      setIsLoading(false);
    }
  }, [buildParams, filters]);

  // Fetch all tasks (unfiltered) for stat cards — refreshed after CRUD
  useEffect(() => {
    axios.get(API_URL).then((r) => setAllTasks(r.data || [])).catch(() => {});
  }, [refreshKey]);

  useEffect(() => { fetchTasks(); }, []); // eslint-disable-line

  const handleFilterChange = (key, value) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    if (key === 'search') {
      clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => fetchTasks(next), 300);
    } else {
      fetchTasks(next);
    }
  };

  const clearFilters = () => {
    const clean = { search: '', status: '', priority: '', sort: '', order: 'asc' };
    setFilters(clean);
    fetchTasks(clean);
  };

  const hasActiveFilters = filters.search || filters.status || filters.priority || filters.sort;

  // ── CRUD ──────────────────────────────────────────────────────────────────
  const handleTaskCreated = (newTask) => {
    setTasks((prev) => [newTask, ...prev]);
    setRefreshKey((k) => k + 1);
  };

  const startEdit = (task) => {
    setEditingTaskId(task._id);
    setEditValues({
      title:       task.title       || '',
      description: task.description || '',
      priority:    task.priority    || 'Média',
      status:      task.status      || 'A Fazer',
      dueDate:     task.dueDate ? task.dueDate.substring(0, 10) : '',
      category:    task.category    || '',
    });
    // Switch to list view when editing
    setViewMode('list');
    setTimeout(() => {
      document.getElementById(`task-${task._id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditValues((prev) => ({ ...prev, [name]: value }));
  };

  const cancelEdit = () => setEditingTaskId(null);

  const saveEdit = async (taskId) => {
    try {
      const { data: updated } = await axios.put(`${API_URL}/${taskId}`, {
        ...editValues,
        title:       editValues.title.trim(),
        description: editValues.description.trim(),
        dueDate:     editValues.dueDate   || null,
        category:    editValues.category  || null,
      });
      setTasks((prev) => prev.map((t) => (t._id === taskId ? updated : t)));
      setEditingTaskId(null);
      setRefreshKey((k) => k + 1);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Erro ao salvar alterações.');
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await axios.delete(`${API_URL}/${taskId}`);
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
      setRefreshKey((k) => k + 1);
    } catch (err) {
      console.error(err);
      setError('Erro ao remover tarefa.');
    }
  };

  // ── Stats ─────────────────────────────────────────────────────────────────
  const stats = {
    total:     allTasks.length,
    pending:   allTasks.filter((t) => t.status !== 'Concluído').length,
    completed: allTasks.filter((t) => t.status === 'Concluído').length,
    urgent:    allTasks.filter((t) => t.priority === 'Urgente').length,
  };

  const doughnutData = {
    labels: ['A Fazer', 'Em Andamento', 'Concluído'],
    datasets: [{
      data: [
        allTasks.filter((t) => t.status === 'A Fazer').length,
        allTasks.filter((t) => t.status === 'Em Andamento').length,
        allTasks.filter((t) => t.status === 'Concluído').length,
      ],
      backgroundColor: ['rgba(148,163,184,0.85)', 'rgba(59,130,246,0.85)', 'rgba(16,185,129,0.85)'],
      borderColor: ['#0a0a0b', '#0a0a0b', '#0a0a0b'],
      borderWidth: 3,
      hoverOffset: 6,
    }],
  };

  const barData = {
    labels: ['Baixa', 'Média', 'Urgente'],
    datasets: [{
      label: 'Tarefas',
      data: [
        allTasks.filter((t) => t.priority === 'Baixa').length,
        allTasks.filter((t) => t.priority === 'Média').length,
        allTasks.filter((t) => t.priority === 'Urgente').length,
      ],
      backgroundColor: ['rgba(148,163,184,0.85)', 'rgba(59,130,246,0.85)', 'rgba(0,242,255,0.85)'],
      borderRadius: 8,
      borderSkipped: false,
    }],
  };

  const barOptions = {
    ...CHART_OPTIONS_BASE,
    indexAxis: 'y',
    scales: {
      x: {
        ticks:  { color: '#475569', font: { family: 'JetBrains Mono', size: 11 } },
        grid:   { color: 'rgba(255,255,255,0.03)' },
        border: { color: 'rgba(255,255,255,0.06)' },
      },
      y: {
        ticks:  { color: '#94a3b8', font: { family: 'Outfit', size: 12, weight: '600' } },
        grid:   { display: false },
        border: { display: false },
      },
    },
  };

  const doughnutOptions = { ...CHART_OPTIONS_BASE, cutout: '72%' };

  // ── Helpers ───────────────────────────────────────────────────────────────
  const getDueDateInfo = (dateString) => {
    if (!dateString) return { text: 'SEM PRAZO DEFINIDO', class: '' };
    const dueDate   = new Date(dateString);
    const today     = new Date();
    today.setHours(0, 0, 0, 0);
    const diffDays  = Math.ceil((dueDate - today) / 86400000);
    const formatted = dueDate.toLocaleDateString('pt-BR');
    if (diffDays === 0) return { text: 'ENTREGA HOJE',              class: 'due-today' };
    if (diffDays < 0)  return { text: 'PRAZO ENCERRADO',           class: 'due-today' };
    if (diffDays <= 3) return { text: `ENTREGA EM ${diffDays} DIAS`, class: 'due-soon' };
    return { text: `ENTREGA: ${formatted}`, class: '' };
  };

  const getStatusClass = (s) =>
    s === 'Concluído' ? 'status-concluido' : s === 'Em Andamento' ? 'status-andamento' : 'status-afazer';

  const getStatusIcon = (s) =>
    s === 'Concluído'    ? <MdCheckCircle size={14} /> :
    s === 'Em Andamento' ? <MdPendingActions size={14} /> :
                           <MdListAlt size={14} />;

  const pad = (n) => (n < 10 ? `0${n}` : n);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <main className="app-container">

      {/* Header */}
      <header className="app-header">
        <h1>Fluxo<span>Studio</span></h1>
        <p className="subtitle">Gestão Inteligente de Projetos e Tarefas</p>
      </header>

      {/* Stats Dashboard */}
      <section className="stats-dashboard">
        <div className="stat-card">
          <span className="stat-label">Total de Projetos</span>
          <span className="stat-value">{pad(stats.total)}</span>
          <MdAssessment className="stat-icon" size={32} />
        </div>
        <div className="stat-card">
          <span className="stat-label">Fluxos Ativos</span>
          <span className="stat-value">{pad(stats.pending)}</span>
          <MdPendingActions className="stat-icon" size={32} />
        </div>
        <div className="stat-card">
          <span className="stat-label">Prioridade Máxima</span>
          <span className="stat-value">{pad(stats.urgent)}</span>
          <MdErrorOutline className="stat-icon" size={32} />
        </div>
        <div
          className={`stat-card stat-card--charts-toggle ${showCharts ? 'active' : ''}`}
          onClick={() => setShowCharts((v) => !v)}
          role="button" tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && setShowCharts((v) => !v)}
        >
          <span className="stat-label">Análise Visual</span>
          <span className="stat-value" style={{ fontSize: '1rem', marginTop: '0.25rem', color: showCharts ? 'var(--primary)' : undefined }}>
            {showCharts ? 'OCULTAR' : 'VER GRÁFICOS'}
          </span>
          <MdBarChart className="stat-icon" size={32} />
        </div>
      </section>

      {/* Charts Panel */}
      {showCharts && (
        <section className="charts-panel glass-panel">
          <div className="charts-grid">
            <div className="chart-wrapper">
              <p className="chart-title">STATUS DAS TAREFAS</p>
              <div className="chart-canvas-wrap">
                <Doughnut data={doughnutData} options={doughnutOptions} />
              </div>
            </div>
            <div className="chart-wrapper">
              <p className="chart-title">DISTRIBUIÇÃO POR PRIORIDADE</p>
              <div className="chart-canvas-wrap">
                <Bar data={barData} options={barOptions} />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Task Composer */}
      <Create onTaskCreated={handleTaskCreated} />

      {/* Filters Bar */}
      <section className="filters-bar glass-panel">
        {/* Search */}
        <div className="filter-search-wrapper">
          <MdSearch size={16} className="filter-icon" />
          <input
            type="text" placeholder="Buscar tarefas..."
            className="filter-search-input"
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
        </div>

        <div className="filter-controls">
          {/* Status — hide in kanban (columns ARE the status) */}
          {viewMode === 'list' && (
            <div className="filter-select-wrapper">
              <MdFilterList size={14} className="filter-icon" />
              <select value={filters.status} onChange={(e) => handleFilterChange('status', e.target.value)}>
                <option value="">Todos os Status</option>
                <option value="A Fazer">A Fazer</option>
                <option value="Em Andamento">Em Andamento</option>
                <option value="Concluído">Concluído</option>
              </select>
            </div>
          )}

          {/* Priority */}
          <div className="filter-select-wrapper">
            <MdFilterList size={14} className="filter-icon" />
            <select value={filters.priority} onChange={(e) => handleFilterChange('priority', e.target.value)}>
              <option value="">Todas as Prioridades</option>
              <option value="Baixa">Baixa</option>
              <option value="Média">Média</option>
              <option value="Urgente">Urgente</option>
            </select>
          </div>

          {/* Sort */}
          <div className="filter-select-wrapper">
            <MdSort size={14} className="filter-icon" />
            <select value={filters.sort} onChange={(e) => handleFilterChange('sort', e.target.value)}>
              <option value="">Sem Ordenação</option>
              <option value="dueDate">Prazo</option>
              <option value="title">Título</option>
              <option value="createdAt">Data de Criação</option>
            </select>
          </div>

          {filters.sort && (
            <button className="btn btn-outline filter-order-btn" onClick={() => handleFilterChange('order', filters.order === 'asc' ? 'desc' : 'asc')}>
              {filters.order === 'asc' ? '↑ ASC' : '↓ DESC'}
            </button>
          )}

          {hasActiveFilters && (
            <button className="btn btn-outline filter-clear-btn" onClick={clearFilters}>LIMPAR</button>
          )}

          {/* View Toggle */}
          <div className="view-toggle" style={{ marginLeft: 'auto' }}>
            <button
              className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              title="Visualização em lista"
            >
              <MdViewList size={16} /> LISTA
            </button>
            <button
              className={`view-toggle-btn ${viewMode === 'kanban' ? 'active' : ''}`}
              onClick={() => setViewMode('kanban')}
              title="Visualização Kanban"
            >
              <TbLayoutKanban size={16} /> KANBAN
            </button>
          </div>
        </div>
      </section>

      {/* Loading / Error */}
      {isLoading && (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.1em' }}>
          CARREGANDO FLUXOS...
        </p>
      )}
      {error && (
        <div style={{ textAlign: 'center', padding: '1rem', background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '12px' }}>
          <MdErrorOutline size={20} style={{ marginBottom: '0.5rem', color: '#f87171' }} /><br />{error}
        </div>
      )}

      {/* ── KANBAN VIEW ─────────────────────────────────────────────────── */}
      {viewMode === 'kanban' && !isLoading && (
        <KanbanBoard
          tasks={tasks}
          setTasks={(updater) => {
            setTasks(updater);
            setRefreshKey((k) => k + 1);
          }}
          getDueDateInfo={getDueDateInfo}
          onEdit={startEdit}
          onDelete={deleteTask}
          onCardClick={setSelectedTask}
        />
      )}

      {/* ── LIST VIEW ───────────────────────────────────────────────────── */}
      {viewMode === 'list' && (
        <section className="task-list">
          {tasks.length === 0 && !isLoading && !error && (
            <div style={{ textAlign: 'center', opacity: 0.5, fontWeight: 500, padding: '4rem 0' }}>
              {hasActiveFilters ? 'NENHUM FLUXO ENCONTRADO COM ESSES FILTROS.' : 'NENHUM FLUXO DETECTADO NO STUDIO.'}
            </div>
          )}

          {tasks.map((task) => (
            <article key={task._id} id={`task-${task._id}`} className="task-card">
              {editingTaskId === task._id ? (
                /* ── Inline Edit Form ─────────────────────────────── */
                <div className="task-composer" style={{ width: '100%', padding: 0 }}>
                  <div className="composer-main">
                    <input name="title" type="text" value={editValues.title} onChange={handleEditChange} className="composer-title" required />
                    <textarea name="description" value={editValues.description} onChange={handleEditChange} className="composer-description" rows={1} />
                  </div>
                  <div className="composer-toolbar">
                    <div className="meta-actions">
                      <div className="meta-select-wrapper">
                        <select name="priority" value={editValues.priority} onChange={handleEditChange}>
                          <option value="Baixa">BAIXA</option>
                          <option value="Média">MÉDIA</option>
                          <option value="Urgente">URGENTE</option>
                        </select>
                      </div>
                      <div className="meta-select-wrapper">
                        <select name="status" value={editValues.status} onChange={handleEditChange}>
                          <option value="A Fazer">A FAZER</option>
                          <option value="Em Andamento">EM ANDAMENTO</option>
                          <option value="Concluído">CONCLUÍDO</option>
                        </select>
                      </div>
                      <div className="meta-select-wrapper">
                        <MdLabel size={13} style={{ opacity: 0.5 }} />
                        <select name="category" value={editValues.category} onChange={handleEditChange}>
                          <option value="">SEM CATEGORIA</option>
                          {CATEGORIES.map((c) => <option key={c} value={c}>{c.toUpperCase()}</option>)}
                        </select>
                      </div>
                      <div className="meta-select-wrapper date-input-wrapper">
                        <input name="dueDate" type="date" value={editValues.dueDate} onChange={handleEditChange} />
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <button className="btn btn-primary" onClick={() => saveEdit(task._id)} style={{ padding: '0.5rem' }}><MdSave size={18} /></button>
                      <button className="btn btn-outline" onClick={cancelEdit} style={{ padding: '0.5rem' }}><MdCancel size={18} /></button>
                    </div>
                  </div>
                </div>
              ) : (
                /* ── Task Card View ───────────────────────────────── */
                <>
                  <div className="task-card-main" onClick={() => setSelectedTask(task)} title="Clique para ver detalhes">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                      <span className="tech-id" style={{ margin: 0 }}>ID: {task._id.substring(0, 8).toUpperCase()}</span>
                      {task.category && (
                        <span className={`category-badge category-${task.category.toLowerCase()}`}>{task.category}</span>
                      )}
                    </div>
                    <h3 className="task-title">{task.title}</h3>
                    {task.description && <p className="task-description">{task.description}</p>}
                  </div>
                  <div className="task-card-meta">
                    <div className={`due-date-chip ${getDueDateInfo(task.dueDate).class}`}>
                      <MdAccessTime size={12} />
                      {getDueDateInfo(task.dueDate).text}
                    </div>
                    <span className={`badge ${getStatusClass(task.status)}`}>
                      {getStatusIcon(task.status)}
                      <span style={{ marginLeft: '6px' }}>{task.status || 'A Fazer'}</span>
                    </span>
                    <div className="task-actions" style={{ marginLeft: '1rem' }}>
                      <button type="button" className="btn btn-outline" onClick={() => startEdit(task)} style={{ padding: '0.5rem', borderRadius: '8px' }}>
                        <MdEdit size={16} />
                      </button>
                      <button type="button" className="btn btn-danger" onClick={() => deleteTask(task._id)} style={{ padding: '0.5rem', borderRadius: '8px', background: 'transparent' }}>
                        <MdDelete size={16} />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </article>
          ))}
        </section>
      )}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onEdit={(task) => { setSelectedTask(null); startEdit(task); }}
          onDelete={(id) => { setSelectedTask(null); deleteTask(id); }}
          getDueDateInfo={getDueDateInfo}
        />
      )}
    </main>
  );
};

export default Home;
