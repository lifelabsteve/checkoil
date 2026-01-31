import React, { useState, useEffect } from 'react';
import MonthCard from './MonthCard.jsx';
import UsageModal from './UsageModal.jsx';
import HistoryModal from './HistoryModal.jsx';
import { api } from '../services/api.js';

const MonthGrid = ({ year }) => {
  const [summary, setSummary] = useState([]);
  const [cards, setCards] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [showUsageModal, setShowUsageModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, [year]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [summaryResponse, cardsResponse] = await Promise.all([
        api.getSummaryByYear(year),
        api.getCards()
      ]);
      setSummary(summaryResponse.data);
      setCards(cardsResponse.data);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCardClick = (month, cardId, cardName) => {
    setSelectedMonth(month);
    setSelectedCard({ id: cardId, name: cardName });

    // Check if this specific card has usage
    const cardSummary = summary.find(s => s.month === month && s.card_id === cardId);
    const hasUsage = cardSummary && cardSummary.total_used > 0;

    if (hasUsage) {
      setShowHistoryModal(true);
    } else {
      setShowUsageModal(true);
    }
  };

  const [selectedCard, setSelectedCard] = React.useState(null);

  const handleModalClose = () => {
    setShowUsageModal(false);
    setShowHistoryModal(false);
    setSelectedMonth(null);
    setSelectedCard(null);
    loadData(); // Reload data after modal closes
  };

  if (loading) {
    return <div className="loading">데이터를 불러오는 중...</div>;
  }

  if (error) {
    return (
      <div className="error">
        <p>데이터 로드 실패: {error}</p>
        <button onClick={loadData}>다시 시도</button>
      </div>
    );
  }

  // Group summary by month
  const monthlyData = {};
  for (let month = 1; month <= 12; month++) {
    monthlyData[month] = summary.filter(s => s.month === month);
  }

  return (
    <div className="month-grid-container">
      <div className="month-grid">
        {Object.keys(monthlyData).map(month => (
          <MonthCard
            key={month}
            month={parseInt(month)}
            summary={monthlyData[month]}
            cards={cards}
            onCardClick={handleCardClick}
          />
        ))}
      </div>

      {showUsageModal && (
        <UsageModal
          year={year}
          month={selectedMonth}
          cards={cards}
          preselectedCard={selectedCard}
          onClose={handleModalClose}
        />
      )}

      {showHistoryModal && (
        <HistoryModal
          year={year}
          month={selectedMonth}
          cards={cards}
          preselectedCard={selectedCard}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
};

export default MonthGrid;
