import React from 'react';
import {
  MdClose, MdEdit, MdDelete, MdAccessTime,
  MdCheckCircle, MdPendingActions, MdListAlt,
} from 'react-icons/md';

const TaskDetailModal = ({ task, onClose, onEdit, onDelete, getDueDateInfo }) => {
  if (!task) return null;

  const dueInfo  = getDueDateInfo(task.dueDate);
  const catCls   = task.category ? `category-${task.category.toLowerCase()}` : '';

  const getStatusClass = (s) =>
    s === 'Concluído' ? 'status-concluido' : s === 'Em Andamento' ? 'status-andamento' : 'status-afazer';

  const getStatusIcon = (s) =>
    s === 'Concluído'    ? <MdCheckCircle size={14} /> :
    s === 'Em Andamento' ? <MdPendingActions size={14} /> :
                           <MdListAlt size={14} />;

  const priorityClass = (p) =>
    p === 'Urgente' ? 'status-concluido' : p === 'Média' ? 'status-andamento' : 'status-afazer';

  const handleOverlay = (e) => { if (e.target === e.currentTarget) onClose(); };

  return (
    <div className="modal-overlay" onClick={handleOverlay} role="dialog" aria-modal="true">
      <div className="modal-card">

        {/* Close */}
        <button className="modal-close-btn" onClick={onClose} aria-label="Fechar">
          <MdClose size={18} />
        </button>

        {/* ID + Categoria */}
        <div className="modal-header-meta">
          <span className="tech-id" style={{ margin: 0 }}>
            ID: {task._id.substring(0, 8).toUpperCase()}
          </span>
          {task.category && (
            <span className={`category-badge ${catCls}`}>{task.category}</span>
          )}
        </div>

        {/* Título */}
        <h2 className="modal-title">{task.title}</h2>

        {/* Descrição */}
        {task.description
          ? <p className="modal-description">{task.description}</p>
          : <p className="modal-description" style={{ opacity: 0.3, fontStyle: 'italic' }}>Sem descrição.</p>
        }

        {/* Badges de status/prioridade/prazo */}
        <div className="modal-meta">
          <span className={`badge ${getStatusClass(task.status)}`}>
            {getStatusIcon(task.status)}
            <span style={{ marginLeft: '6px' }}>{task.status || 'A Fazer'}</span>
          </span>

          <span className={`badge ${priorityClass(task.priority)}`} style={{ fontSize: '0.72rem' }}>
            {task.priority?.toUpperCase() || 'MÉDIA'}
          </span>

          <div className={`due-date-chip ${dueInfo.class}`}>
            <MdAccessTime size={12} />
            {dueInfo.text}
          </div>
        </div>

        {/* Ações */}
        <div className="modal-actions">
          <button
            className="btn btn-outline"
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
            onClick={() => { onEdit(task); onClose(); }}
          >
            <MdEdit size={15} /> EDITAR
          </button>
          <button
            className="btn btn-outline"
            style={{
              display: 'flex', alignItems: 'center', gap: '0.4rem',
              color: '#f87171', borderColor: 'rgba(239,68,68,0.25)',
            }}
            onClick={() => { onDelete(task._id); onClose(); }}
          >
            <MdDelete size={15} /> EXCLUIR
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailModal;
