import React, { useState } from 'react';
import axios from 'axios';
import { MdEdit, MdDelete, MdAccessTime } from 'react-icons/md';

const API_URL = 'http://localhost:5000/tasks';

const COLUMNS = [
  { status: 'A Fazer',      cls: 'kanban-column-afazer',    label: 'A FAZER' },
  { status: 'Em Andamento', cls: 'kanban-column-andamento', label: 'EM ANDAMENTO' },
  { status: 'Concluído',    cls: 'kanban-column-concluido', label: 'CONCLUÍDO' },
];

const KanbanBoard = ({ tasks, setTasks, getDueDateInfo, onEdit, onDelete, onCardClick }) => {
  const [draggedId, setDraggedId]     = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  const handleDragStart = (e, taskId) => {
    setDraggedId(taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, status) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverCol !== status) setDragOverCol(status);
  };

  const handleDragLeave = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setDragOverCol(null);
  };

  const handleDrop = async (e, newStatus) => {
    e.preventDefault();
    setDragOverCol(null);
    if (!draggedId) return;

    const task = tasks.find((t) => t._id === draggedId);
    if (!task || task.status === newStatus) { setDraggedId(null); return; }

    // Optimistic update
    setTasks((prev) => prev.map((t) => t._id === draggedId ? { ...t, status: newStatus } : t));
    const prevId = draggedId;
    setDraggedId(null);

    try {
      await axios.put(`${API_URL}/${task._id}`, { status: newStatus });
    } catch (err) {
      // Rollback
      setTasks((prev) => prev.map((t) => t._id === prevId ? { ...t, status: task.status } : t));
    }
  };

  const handleDragEnd = () => { setDraggedId(null); setDragOverCol(null); };

  const grouped = {
    'A Fazer':      tasks.filter((t) => t.status === 'A Fazer'),
    'Em Andamento': tasks.filter((t) => t.status === 'Em Andamento'),
    'Concluído':    tasks.filter((t) => t.status === 'Concluído'),
  };

  const priorityBadgeClass = (p) =>
    p === 'Urgente' ? 'status-concluido' : p === 'Média' ? 'status-andamento' : 'status-afazer';

  return (
    <div className="kanban-board">
      {COLUMNS.map(({ status, cls, label }) => (
        <div
          key={status}
          className={`kanban-column ${cls} ${dragOverCol === status ? 'drag-over' : ''}`}
          onDragOver={(e) => handleDragOver(e, status)}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e, status)}
        >
          {/* Column header */}
          <div className="kanban-column-header">
            <span className="kanban-column-title">{label}</span>
            <span className="kanban-column-count">{grouped[status].length}</span>
          </div>

          {/* Cards */}
          {grouped[status].map((task) => {
            const dueInfo = getDueDateInfo(task.dueDate);
            const catCls  = task.category ? `category-${task.category.toLowerCase()}` : '';
            const isDragging = draggedId === task._id;

            return (
              <div
                key={task._id}
                className={`kanban-card ${isDragging ? 'is-dragging' : ''}`}
                draggable
                onDragStart={(e) => handleDragStart(e, task._id)}
                onDragEnd={handleDragEnd}
                onClick={() => onCardClick && onCardClick(task)}
                title="Clique para ver detalhes"
              >
                {task.category && (
                  <span className={`category-badge ${catCls}`} style={{ display: 'inline-block', marginBottom: '0.45rem' }}>
                    {task.category}
                  </span>
                )}
                <p className="kanban-card-title">{task.title}</p>
                {task.description && (
                  <p className="task-description" style={{ fontSize: '0.78rem', marginBottom: '0.4rem', WebkitLineClamp: 2 }}>
                    {task.description}
                  </p>
                )}
                <div className="kanban-card-footer">
                  {task.dueDate && (
                    <div className={`due-date-chip ${dueInfo.class}`} style={{ fontSize: '0.68rem', padding: '0.2rem 0.5rem' }}>
                      <MdAccessTime size={10} />
                      {dueInfo.text}
                    </div>
                  )}
                  <span className={`badge ${priorityBadgeClass(task.priority)}`} style={{ fontSize: '0.6rem' }}>
                    {task.priority.toUpperCase()}
                  </span>
                  <div className="kanban-card-actions">
                    <button className="btn btn-outline" onClick={(e) => { e.stopPropagation(); onEdit(task); }} style={{ padding: '0.3rem', borderRadius: '6px' }}>
                      <MdEdit size={13} />
                    </button>
                    <button className="btn btn-danger" onClick={(e) => { e.stopPropagation(); onDelete(task._id); }} style={{ padding: '0.3rem', borderRadius: '6px', background: 'transparent' }}>
                      <MdDelete size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {grouped[status].length === 0 && (
            <div style={{ textAlign: 'center', padding: '2.5rem 0', opacity: 0.2, fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.1em' }}>
              VAZIO
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default KanbanBoard;
