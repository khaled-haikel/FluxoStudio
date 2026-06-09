import React, { useState } from 'react';
import './App.css';
import axios from 'axios';
import { MdAdd, MdPriorityHigh, MdEvent, MdFormatListBulleted, MdLabel } from 'react-icons/md';

const CATEGORIES = ['Trabalho', 'Estudo', 'Pessoal', 'Urgente', 'Ideia'];

const Create = ({ onTaskCreated }) => {
  const [formValues, setFormValues] = useState({
    title: '', description: '', priority: 'Média', status: 'A Fazer',
    dueDate: '', category: '',
  });
  const [isFocused, setIsFocused] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formValues.title.trim()) {
      setError('CAMPO OBRIGATÓRIO: O TÍTULO ESTÁ EM BRANCO');
      return;
    }
    try {
      const payload = {
        ...formValues,
        title:       formValues.title.trim(),
        description: formValues.description.trim(),
        dueDate:     formValues.dueDate || null,
        category:    formValues.category || null,
      };
      const response = await axios.post('http://localhost:5000/tasks', payload);
      if (onTaskCreated) onTaskCreated(response.data);
      setFormValues({ title: '', description: '', priority: 'Média', status: 'A Fazer', dueDate: '', category: '' });
      setIsFocused(false);
      setError('');
    } catch (err) {
      console.error(err);
      setError('ERRO DE CONEXÃO: SERVIDOR OFFLINE');
    }
  };

  return (
    <section
      className={`composer-section glass-panel ${isFocused ? 'composer-active' : ''}`}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget) && !formValues.title) {
          setIsFocused(false);
        }
      }}
    >
      <form className="task-composer" onSubmit={handleSubmit}>
        <div className="composer-body">
          <div className="composer-title-row">
            <div className="composer-title-indicator" />
            <input
              id="title" name="title" type="text"
              placeholder="Nome da tarefa..."
              className="composer-title"
              value={formValues.title}
              onChange={handleChange}
              onFocus={() => setIsFocused(true)}
              required autoComplete="off"
            />
          </div>
          {(isFocused || formValues.description) && (
            <textarea
              id="description" name="description"
              placeholder="Adicione uma descrição, notas ou links..."
              className="composer-description"
              value={formValues.description}
              onChange={handleChange}
              rows={2}
              onInput={(e) => {
                e.target.style.height = 'auto';
                e.target.style.height = e.target.scrollHeight + 'px';
              }}
            />
          )}
        </div>

        {(isFocused || formValues.title) && (
          <div className="composer-toolbar">
            <div className="meta-actions">
              {/* Priority */}
              <div className="meta-select-wrapper">
                <MdPriorityHigh size={13} />
                <span className="meta-label">PRIORIDADE</span>
                <select name="priority" value={formValues.priority} onChange={handleChange}>
                  <option value="Baixa">BAIXA</option>
                  <option value="Média">MÉDIA</option>
                  <option value="Urgente">URGENTE</option>
                </select>
              </div>

              {/* Status */}
              <div className="meta-select-wrapper">
                <MdFormatListBulleted size={13} />
                <span className="meta-label">STATUS</span>
                <select name="status" value={formValues.status} onChange={handleChange}>
                  <option value="A Fazer">A FAZER</option>
                  <option value="Em Andamento">EM ANDAMENTO</option>
                  <option value="Concluído">CONCLUÍDO</option>
                </select>
              </div>

              {/* Category */}
              <div className="meta-select-wrapper">
                <MdLabel size={13} />
                <span className="meta-label">CATEGORIA</span>
                <select name="category" value={formValues.category} onChange={handleChange}>
                  <option value="">SEM CATEGORIA</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c.toUpperCase()}</option>
                  ))}
                </select>
              </div>

              {/* Due Date */}
              <div className="meta-select-wrapper date-input-wrapper">
                <MdEvent size={13} />
                <span className="meta-label">PRAZO</span>
                <input name="dueDate" type="date" value={formValues.dueDate} onChange={handleChange} />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ height: 'fit-content', whiteSpace: 'nowrap' }}>
              <MdAdd size={18} /> SALVAR
            </button>
          </div>
        )}
      </form>

      {error && (
        <p className="error-message" style={{ margin: '0 2rem 1.5rem', background: 'rgba(239,68,68,0.05)', fontSize: '0.8rem', padding: '0.6rem', border: '1px solid rgba(239,68,68,0.2)', fontWeight: 600 }}>
          {error}
        </p>
      )}
    </section>
  );
};

export default Create;
