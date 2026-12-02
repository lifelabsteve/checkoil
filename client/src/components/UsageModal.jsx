import React, { useState, useEffect } from 'react';
import { api } from '../services/api.js';
import { formatMonth } from '../utils/quarterUtils.js';

const UsageModal = ({ year, month, cards, preselectedCard, onClose }) => {
  const [selectedCardId, setSelectedCardId] = useState(preselectedCard ? preselectedCard.id.toString() : '');
  const [liters, setLiters] = useState('40');
  const [usageDate, setUsageDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (selectedCardId) {
      const card = cards.find(c => c.id === parseInt(selectedCardId));
      if (card?.default_monthly_liters) setLiters(String(card.default_monthly_liters));
      loadBalance();
    }
  }, [selectedCardId]);

  const loadBalance = async () => {
    try {
      const response = await api.getSummaryByMonth(year, month);
      const cardBalance = response.data.find(
        s => s.card_id === parseInt(selectedCardId)
      );
      setBalance(cardBalance);
    } catch (err) {
      console.error('Failed to load balance:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await api.createUsage({
        cardId: parseInt(selectedCardId),
        year,
        month,
        liters: parseFloat(liters),
        usageDate,
        notes: notes.trim() || null
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isOverLimit = balance && parseFloat(liters) > balance.remaining_balance;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>사용 기록 추가</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <div className="month-indicator">
            {year}년 {formatMonth(month)}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>카드</label>
              {preselectedCard ? (
                <div className="preselected-card">
                  <strong>{preselectedCard.name}</strong>
                </div>
              ) : (
                <select
                  value={selectedCardId}
                  onChange={(e) => setSelectedCardId(e.target.value)}
                  required
                >
                  <option value="">카드를 선택하세요</option>
                  {cards.map(card => (
                    <option key={card.id} value={card.id}>
                      {card.card_name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {balance && (
              <div className="balance-info">
                <div className="balance-item">
                  <span>현재 잔액:</span>
                  <strong>{balance.remaining_balance.toFixed(1)}L</strong>
                </div>
                <div className="balance-item">
                  <span>총 할당량:</span>
                  <span>{balance.total_allocation}L</span>
                </div>
                <div className="balance-item">
                  <span>사용량:</span>
                  <span>{balance.total_used.toFixed(1)}L</span>
                </div>
              </div>
            )}

            <div className="form-group">
              <label>사용량 (리터)</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                max={balance ? balance.remaining_balance : 100}
                value={liters}
                onChange={(e) => setLiters(e.target.value)}
                required
              />
              {isOverLimit && (
                <div className="warning">
                  잔액을 초과할 수 없습니다!
                </div>
              )}
            </div>

            <div className="form-group">
              <label>사용 날짜</label>
              <input
                type="date"
                value={usageDate}
                onChange={(e) => setUsageDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>메모 (선택사항)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="예: 서울 주유소"
                rows="3"
              />
            </div>

            {error && (
              <div className="error-message">{error}</div>
            )}

            <div className="form-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={onClose}
              >
                취소
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={loading || !selectedCardId || isOverLimit}
              >
                {loading ? '처리 중...' : '기록 추가'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UsageModal;
