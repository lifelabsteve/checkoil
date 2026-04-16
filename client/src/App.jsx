import React, { useState, useEffect } from 'react';
import MonthGrid from './components/MonthGrid.jsx';
import RolloverModal from './components/RolloverModal.jsx';
import BackupRestore from './components/BackupRestore.jsx';
import { api } from './services/api.js';
import './App.css';

function App() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [cards, setCards] = useState([]);
  const [showRolloverModal, setShowRolloverModal] = useState(false);
  const [rolloverMonth, setRolloverMonth] = useState(null);

  useEffect(() => {
    loadCards();
  }, []);

  const loadCards = async () => {
    try {
      const response = await api.getCards();
      setCards(response.data);
    } catch (err) {
      console.error('Failed to load cards:', err);
    }
  };

  const handleYearChange = (delta) => {
    setYear(year + delta);
  };

  const handleOpenRollover = () => {
    const currentMonth = new Date().getMonth() + 1;
    setRolloverMonth(currentMonth);
    setShowRolloverModal(true);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>⛽ CheckOil</h1>
        <p className="subtitle">주유카드 관리 시스템</p>
      </header>

      <div className="year-selector">
        <button onClick={() => handleYearChange(-1)} className="year-btn">
          ◀
        </button>
        <h2 className="current-year">{year}년</h2>
        <button onClick={() => handleYearChange(1)} className="year-btn">
          ▶
        </button>
      </div>

      <div className="action-bar">
        <button onClick={handleOpenRollover} className="btn-rollover">
          잔량 이월하기
        </button>
      </div>

      <main className="app-main">
        <MonthGrid year={year} />
      </main>

      <footer className="app-footer">
        <div className="legend">
          <div className="legend-item">
            <span className="legend-color status-unused"></span>
            <span>미사용 (클릭하여 기록)</span>
          </div>
          <div className="legend-item">
            <span className="legend-color status-partial"></span>
            <span>한 카드만 사용</span>
          </div>
          <div className="legend-item">
            <span className="legend-color status-complete"></span>
            <span>양쪽 모두 사용</span>
          </div>
        </div>
        <p className="footer-note">
          각 칸을 클릭하여 해당 카드의 사용량을 입력하세요. 같은 분기 안에서만 다음 달로 이월 가능합니다.
        </p>
        <BackupRestore />
      </footer>

      {showRolloverModal && (
        <RolloverModal
          year={year}
          month={rolloverMonth}
          cards={cards}
          onClose={() => setShowRolloverModal(false)}
        />
      )}
    </div>
  );
}

export default App;
