import React from 'react';
import { formatMonth } from '../utils/quarterUtils.js';

const MonthCard = ({ month, summary, cards, onCardClick }) => {
  const monthName = formatMonth(month);

  // Find each card's data
  const card1 = cards.find(c => c.card_name === '홍석환');
  const card2 = cards.find(c => c.card_name === '전중진');

  const card1Summary = summary.find(s => s.card_name === '홍석환');
  const card2Summary = summary.find(s => s.card_name === '전중진');

  const card1Used = card1Summary && card1Summary.total_used > 0;
  const card2Used = card2Summary && card2Summary.total_used > 0;

  const getCardClass = (used) => {
    return used ? 'card-half used' : 'card-half unused';
  };

  return (
    <div className="month-card">
      <div className="month-header">
        <h3>{monthName}</h3>
      </div>

      <div className="month-body">
        {/* 홍석환 Card - Left Side */}
        <div
          className={getCardClass(card1Used)}
          onClick={(e) => {
            e.stopPropagation();
            onCardClick(month, card1.id, card1.card_name);
          }}
        >
          <div className="card-label">홍석환</div>
          {card1Used ? (
            <div className="card-info">
              <div className="usage-amount">{card1Summary.total_used.toFixed(1)}L</div>
              <div className="balance">잔액 {card1Summary.remaining_balance.toFixed(1)}L</div>
            </div>
          ) : (
            <div className="card-empty">
              <div className="plus-icon">+</div>
            </div>
          )}
        </div>

        {/* 전중진 Card - Right Side */}
        <div
          className={getCardClass(card2Used)}
          onClick={(e) => {
            e.stopPropagation();
            onCardClick(month, card2.id, card2.card_name);
          }}
        >
          <div className="card-label">전중진</div>
          {card2Used ? (
            <div className="card-info">
              <div className="usage-amount">{card2Summary.total_used.toFixed(1)}L</div>
              <div className="balance">잔액 {card2Summary.remaining_balance.toFixed(1)}L</div>
            </div>
          ) : (
            <div className="card-empty">
              <div className="plus-icon">+</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MonthCard;
