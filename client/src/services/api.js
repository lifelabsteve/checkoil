const API_BASE = '/api';

async function fetchJSON(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'API request failed');
  }

  return data;
}

export const api = {
  // Cards
  getCards: () => fetchJSON(`${API_BASE}/cards`),

  // Usage
  getUsageByYear: (year) => fetchJSON(`${API_BASE}/usage/${year}`),
  getUsageByMonth: (year, month) => fetchJSON(`${API_BASE}/usage/${year}/${month}`),
  createUsage: (data) => fetchJSON(`${API_BASE}/usage`, {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  updateUsage: (id, data) => fetchJSON(`${API_BASE}/usage/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  deleteUsage: (id) => fetchJSON(`${API_BASE}/usage/${id}`, {
    method: 'DELETE'
  }),

  // Summary
  getSummaryByYear: (year) => fetchJSON(`${API_BASE}/summary/${year}`),
  getSummaryByMonth: (year, month) => fetchJSON(`${API_BASE}/summary/${year}/${month}`),

  // Rollover
  createRollover: (data) => fetchJSON(`${API_BASE}/rollover`, {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  getRolloverHistory: (cardId, year, month) =>
    fetchJSON(`${API_BASE}/rollover/${cardId}/${year}/${month}`),

  // Notifications
  testNotification: (day) => fetchJSON(`${API_BASE}/notifications/test`, {
    method: 'POST',
    body: JSON.stringify({ day })
  }),
  getNotificationLogs: () => fetchJSON(`${API_BASE}/notifications/logs`)
};
