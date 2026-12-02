import React, { useState, useEffect } from 'react';
import { api } from '../services/api.js';
import { formatMonth, canRollover, getNextMonth, getQuarter } from '../utils/quarterUtils.js';

const RolloverModal = ({ year, month, cards, onClose }) => {
  const [selectedCardId, setSelectedCardId] = useState('');
  const [amount, setAmount] = useState('');
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const nextMonth = getNextMonth(year, month);
  const selectedCard = cards.find(c => c.id === parseInt(selectedCardId));
  const nextBase = selectedCard?.default_monthly_liters ?? 40;
  const canPerformRollover = month !== 12 && canRollover(month, nextMonth.month);

  useEffect(() => {
    if (selectedCardId) {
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
      setAmount(cardBalance?.remaining_balance.toString() || '0');
    } catch (err) {
      console.error('Failed to load balance:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await api.createRollover({
        cardId: parseInt(selectedCardId),
        fromYear: year,
        fromMonth: month,
        toYear: nextMonth.year,
        toMonth: nextMonth.month,
        amount: parseFloat(amount)
      });
      alert('이월 처리가 완료되었습니다!');
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isOverBalance = balance && parseFloat(amount) > balance.remaining_balance;
  const isAmountInvalid = !amount || parseFloat(amount) <= 0;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>잔량 이월</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {!canPerformRollover ? (
            <div className="warning-box">
              <h3>⚠️ 이월 불가</h3>
              <p>
                {month === 12
                  ? '12월은 다음 해 1월로 이월할 수 없습니다 (다른 분기).'
                  : `${month}월(Q${getQuarter(month)})에서 ${nextMonth.month}월(Q${getQuarter(nextMonth.month)})로 이월할 수 없습니다 (다른 분기).`}
              </p>
              <p>같은 분기 내에서만 이월이 가능합니다.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="rollover-info">
                <div className="rollover-direction">
                  <div className="rollover-month">
                    {year}년 {formatMonth(month)}
                  </div>
                  <div className="rollover-arrow">→</div>
                  <div className="rollover-month">
                    {nextMonth.year}년 {formatMonth(nextMonth.month)}
                  </div>
                </div>
                <div className="quarter-info">
                  같은 분기(Q{getQuarter(month)}) 내 이월
                </div>
              </div>

              <div className="form-group">
                <label>카드 선택</label>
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
              </div>

              {balance && (
                <div className="balance-info">
                  <div className="balance-item">
                    <span>이월 가능 잔액:</span>
                    <strong>{balance.remaining_balance.toFixed(1)}L</strong>
                  </div>
                </div>
              )}

              <div className="form-group">
                <label>이월량 (리터)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  max={balance ? balance.remaining_balance : 100}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  disabled={!selectedCardId}
                />
                {isOverBalance && (
                  <div className="warning">
                    잔액을 초과할 수 없습니다!
                  </div>
                )}
              </div>

              {balance && amount && !isOverBalance && (
                <div className="projected-balance">
                  <h4>이월 후 예상</h4>
                  <div>
                    {nextMonth.year}년 {formatMonth(nextMonth.month)} 할당량:
                    <strong> {nextBase + parseFloat(amount)}L</strong>
                    <span className="breakdown">
                      (기본 {nextBase}L + 이월 {parseFloat(amount).toFixed(1)}L)
                    </span>
                  </div>
                </div>
              )}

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
                  disabled={loading || !selectedCardId || isOverBalance || isAmountInvalid}
                >
                  {loading ? '처리 중...' : '이월 처리'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default RolloverModal;
