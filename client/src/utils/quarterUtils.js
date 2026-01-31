export function getQuarter(month) {
  if (month >= 1 && month <= 3) return 1;
  if (month >= 4 && month <= 6) return 2;
  if (month >= 7 && month <= 9) return 3;
  return 4;
}

export function canRollover(fromMonth, toMonth) {
  return getQuarter(fromMonth) === getQuarter(toMonth);
}

export function getNextMonth(year, month) {
  if (month === 12) {
    return { year: year + 1, month: 1 };
  }
  return { year, month: month + 1 };
}

export function getQuarterMonths(quarter) {
  const quarters = {
    1: [1, 2, 3],
    2: [4, 5, 6],
    3: [7, 8, 9],
    4: [10, 11, 12]
  };
  return quarters[quarter] || [];
}

export function getQuarterName(quarter) {
  return `Q${quarter}`;
}

export function formatMonth(month) {
  return `${month}월`;
}

export function formatDate(dateString) {
  const date = new Date(dateString);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
