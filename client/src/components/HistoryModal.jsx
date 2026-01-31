import React, { useState, useEffect } from 'react';
import { api } from '../services/api.js';
import { formatMonth } from '../utils/quarterUtils.js';

const HistoryModal = ({ year, month, cards, preselectedCard, onClose }) => {
  const [usageRecords, setUsageRecords] = useState([]);
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, [year, month]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [usageResponse, summaryResponse] = await Promise.all([
        api.getUsageByMonth(year, month),
        api.getSummaryByMonth(year, month)
      ]);
      setUsageRecords(usageResponse.data);
      setSummary(summaryResponse.data);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Failed to load history:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('이 기록을 삭제하시겠습니까?')) return;

    try {
      await api.deleteUsage(id);
      loadData();
    } catch (err) {
      alert(`삭제 실패: ${err.message}`);
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    setEditForm({
      liters: record.liters_used,
      usageDate: record.usage_date,
      notes: record.notes || ''
    });
  };

  const handleUpdate = async (id) => {
    try {
      await api.updateUsage(id, {
        liters: parseFloat(editForm.liters),
        usageDate: editForm.usageDate,
        notes: editForm.notes.trim() || null
      });
      setEditingId(null);
      loadData();
    } catch (err) {
      alert(`수정 실패: ${err.message}`);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  // Group records by card
  const groupedRecords = {};
  cards.forEach(card => {
    groupedRecords[card.card_name] = usageRecords.filter(
      r => r.card_name === card.card_name
    );
  });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>사용 내역</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <div className="month-indicator">
            {year}년 {formatMonth(month)}
          </div>

          {loading ? (
            <div className="loading">로딩 중...</div>
          ) : error ? (
            <div className="error-message">{error}</div>
          ) : (
            <>
              {/* Usage records by card */}
              {Object.entries(groupedRecords).map(([cardName, records]) => (
                <div key={cardName} className="card-history-section">
                  <h3 className="card-history-title">{cardName}</h3>

                  {records.length === 0 ? (
                    <p className="no-records">사용 기록 없음</p>
                  ) : (
                    <div className="history-list">
                      {records.map(record => (
                        <div key={record.id} className="history-item">
                          {editingId === record.id ? (
                            <div className="edit-form">
                              <input
                                type="number"
                                step="0.1"
                                value={editForm.liters}
                                onChange={(e) => setEditForm({ ...editForm, liters: e.target.value })}
                              />
                              <input
                                type="date"
                                value={editForm.usageDate}
                                onChange={(e) => setEditForm({ ...editForm, usageDate: e.target.value })}
                              />
                              <input
                                type="text"
                                value={editForm.notes}
                                onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                                placeholder="메모"
                              />
                              <div className="edit-actions">
                                <button onClick={() => handleUpdate(record.id)} className="btn-save">
                                  저장
                                </button>
                                <button onClick={handleCancelEdit} className="btn-cancel">
                                  취소
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="history-info">
                                <span className="history-date">{record.usage_date}</span>
                                <span className="history-liters">{record.liters_used.toFixed(1)}L</span>
                                {record.notes && (
                                  <span className="history-notes">{record.notes}</span>
                                )}
                              </div>
                              <div className="history-actions">
                                <button
                                  onClick={() => handleEdit(record)}
                                  className="btn-icon btn-edit"
                                  title="수정"
                                >
                                  ✏️
                                </button>
                                <button
                                  onClick={() => handleDelete(record.id)}
                                  className="btn-icon btn-delete"
                                  title="삭제"
                                >
                                  🗑️
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};

export default HistoryModal;
