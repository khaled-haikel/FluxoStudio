import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Create from './Create';
import './App.css';
import { MdEdit, MdDelete, MdSave, MdCancel, MdAccessTime, MdCheckCircle, MdPendingActions, MdListAlt, MdAssessment, MdErrorOutline } from 'react-icons/md';

const API_URL = 'http://localhost:5000/tasks';

const Home = () => {
  const [tasks, setTasks] = useState([]);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editValues, setEditValues] = useState({
    title: '',
    description: '',
    priority: 'Média',
    status: 'A Fazer',
    dueDate: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTasks = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(API_URL);
      setTasks(response.data || []);
      setError('');
    } catch (err) {
      console.error(err);
      setError(
        'Falha na sincronização. O servidor de dados está offline.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleTaskCreated = (newTask) => {
    setTasks((prev) => [newTask, ...prev]);
  };

  const startEdit = (task) => {
    setEditingTaskId(task._id);
    setEditValues({
      title: task.title || '',
      description: task.description || '',
      priority: task.priority || 'Média',
      status: task.status || 'A Fazer',
      dueDate: task.dueDate ? task.dueDate.substring(0, 10) : '',
    });
  };

  const handleEditChange = (event) => {
    const { name, value } = event.target;
    setEditValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const cancelEdit = () => {
    setEditingTaskId(null);
  };

  const saveEdit = async (taskId) => {
    try {
      const response = await axios.put(`${API_URL}/${taskId}`, {
        ...editValues,
        title: editValues.title.trim(),
        description: editValues.description.trim(),
        dueDate: editValues.dueDate || null,
      });

      const updatedTask = response.data;

      setTasks((prev) =>
        prev.map((task) => (task._id === taskId ? updatedTask : task))
      );
      setEditingTaskId(null);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Erro ao salvar alterações. Verifique sua conexão.');
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await axios.delete(`${API_URL}/${taskId}`);
      setTasks((prev) => prev.filter((task) => task._id !== taskId));
    } catch (err) {
      console.error(err);
      setError('Erro ao remover tarefa.');
    }
  };

  // Stats Calculations
  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status !== 'Concluído').length,
    completed: tasks.filter(t => t.status === 'Concluído').length,
    urgent: tasks.filter(t => t.priority === 'Urgente').length
  };

  const getDueDateInfo = (dateString) => {
    if (!dateString) return { text: 'SEM PRAZO DEFINIDO', class: '' };
    
    const dueDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const formattedDate = dueDate.toLocaleDateString('pt-BR');
    
    if (diffDays === 0) return { text: `ENTREGA HOJE`, class: 'due-today' };
    if (diffDays < 0) return { text: `PRAZO ENCERRADO`, class: 'due-today' };
    if (diffDays <= 3) return { text: `ENTREGA EM ${diffDays} DIAS`, class: 'due-soon' };
    
    return { text: `ENTREGA: ${formattedDate}`, class: '' };
  };

  const getStatusClass = (status) => {
    if (status === 'Concluído') return 'status-concluido';
    if (status === 'Em Andamento') return 'status-andamento';
    return 'status-afazer';
  };

  const getStatusIcon = (status) => {
    if (status === 'Concluído') return <MdCheckCircle size={14} />;
    if (status === 'Em Andamento') return <MdPendingActions size={14} />;
    return <MdListAlt size={14} />;
  };

  return (
    <main className="app-container">
      <header className="app-header">
        <h1>Fluxo<span>Studio</span></h1>
        <p className="subtitle">Gestão Inteligente de Projetos e Tarefas</p>
      </header>

      {/* Painel de Controle */}
      <section className="stats-dashboard">
        <div className="stat-card">
          <span className="stat-label">Total de Projetos</span>
          <span className="stat-value">{stats.total < 10 ? `0${stats.total}` : stats.total}</span>
          <MdAssessment className="stat-icon" size={32} />
        </div>
        <div className="stat-card">
          <span className="stat-label">Fluxos Ativos</span>
          <span className="stat-value">{stats.pending < 10 ? `0${stats.pending}` : stats.pending}</span>
          <MdPendingActions className="stat-icon" size={32} />
        </div>
        <div className="stat-card">
          <span className="stat-label">Prioridade Máxima</span>
          <span className="stat-value">{stats.urgent < 10 ? `0${stats.urgent}` : stats.urgent}</span>
          <MdErrorOutline className="stat-icon" size={32} />
        </div>
      </section>

      <Create onTaskCreated={handleTaskCreated} />

      {isLoading && <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontWeight: 600, marginTop: '2rem', letterSpacing: '0.1em' }}>CARREGANDO FLUXOS...</p>}
      {error && (
        <div className="error-message" style={{ marginTop: '2rem', textAlign: 'center', padding: '1rem', background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '12px' }}>
          <MdErrorOutline size={20} style={{ marginBottom: '0.5rem', color: '#f87171' }} /><br/>
          {error}
        </div>
      )}

      <section className="task-list" style={{ marginTop: '2rem' }}>
        {tasks.length === 0 && !isLoading && !error && (
          <div className="empty-message" style={{ textAlign: 'center', opacity: 0.5, fontWeight: 500, padding: '4rem 0' }}>
            NENHUM FLUXO DETECTADO NO STUDIO.
          </div>
        )}
        
        {tasks.map((task, index) => (
          <article key={task._id} className="task-card">
            {editingTaskId === task._id ? (
              <div className="task-composer" style={{ width: '100%', padding: '0' }}>
                <div className="composer-main">
                  <input
                    name="title"
                    type="text"
                    value={editValues.title}
                    onChange={handleEditChange}
                    className="composer-title"
                    required
                  />
                  <textarea
                    name="description"
                    value={editValues.description}
                    onChange={handleEditChange}
                    className="composer-description"
                    rows={1}
                  />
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
                    <div className="meta-select-wrapper date-input-wrapper">
                      <input
                        name="dueDate"
                        type="date"
                        value={editValues.dueDate}
                        onChange={handleEditChange}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-primary" onClick={() => saveEdit(task._id)} style={{ padding: '0.5rem' }}>
                      <MdSave size={18} />
                    </button>
                    <button className="btn btn-outline" onClick={cancelEdit} style={{ padding: '0.5rem' }}>
                      <MdCancel size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="task-card-main">
                  <span className="tech-id">ID: {task._id.substring(0, 8).toUpperCase()}</span>
                  <h3 className="task-title">{task.title}</h3>
                  {task.description && (
                    <p className="task-description">{task.description}</p>
                  )}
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
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => startEdit(task)}
                      style={{ padding: '0.5rem', borderRadius: '8px' }}
                    >
                      <MdEdit size={16} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => deleteTask(task._id)}
                      style={{ padding: '0.5rem', borderRadius: '8px', background: 'transparent' }}
                    >
                      <MdDelete size={16} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </article>
        ))}
      </section>
    </main>
  );
};

export default Home;
