import React, { useState } from 'react';

export default function BackupRestore() {
  const [open, setOpen] = useState(false);
  const [token, setToken] = useState(() => localStorage.getItem('admin_token') || '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const saveToken = (v) => {
    setToken(v);
    localStorage.setItem('admin_token', v);
  };

  const doBackup = async () => {
    if (!token) { setMessage('관리자 토큰을 입력하세요'); return; }
    setBusy(true); setMessage('');
    try {
      const res = await fetch('/api/admin/backup', {
        headers: { 'x-admin-token': token }
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(err.error || '백업 실패');
      }
      const blob = await res.blob();
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `checkoil-backup-${stamp}.db`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setMessage('✓ 백업 완료');
    } catch (e) {
      setMessage('✗ ' + e.message);
    } finally {
      setBusy(false);
    }
  };

  const doRestore = async (file) => {
    if (!token) { setMessage('관리자 토큰을 입력하세요'); return; }
    if (!file) return;
    if (!window.confirm(`"${file.name}" 파일로 데이터베이스를 덮어씁니다. 계속하시겠습니까?`)) return;
    setBusy(true); setMessage('');
    try {
      const fd = new FormData();
      fd.append('database', file);
      const res = await fetch('/api/admin/restore', {
        method: 'POST',
        headers: { 'x-admin-token': token },
        body: fd
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '복원 실패');
      setMessage('✓ 복원 완료. 페이지를 새로고침하세요.');
    } catch (e) {
      setMessage('✗ ' + e.message);
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button className="btn-admin" onClick={() => setOpen(true)} style={{ opacity: 0.6 }}>
        백업/복원
      </button>
    );
  }

  return (
    <div className="backup-restore-panel" style={{
      border: '1px solid #ddd', padding: '12px', borderRadius: 8,
      background: '#fafafa', marginTop: 8
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong>데이터 백업/복원</strong>
        <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', fontSize: 16 }}>✕</button>
      </div>
      <div style={{ marginTop: 8 }}>
        <input
          type="password"
          placeholder="관리자 토큰 (ADMIN_TOKEN)"
          value={token}
          onChange={(e) => saveToken(e.target.value)}
          style={{ width: '100%', padding: 6, boxSizing: 'border-box' }}
        />
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
        <button onClick={doBackup} disabled={busy}>⬇ 백업 다운로드</button>
        <label style={{ cursor: 'pointer', padding: '6px 10px', border: '1px solid #888', borderRadius: 4 }}>
          ⬆ 복원 업로드
          <input
            type="file"
            accept=".db,.sqlite,application/octet-stream"
            onChange={(e) => doRestore(e.target.files?.[0])}
            disabled={busy}
            style={{ display: 'none' }}
          />
        </label>
      </div>
      {message && <div style={{ marginTop: 8, fontSize: 13 }}>{message}</div>}
      <div style={{ marginTop: 8, fontSize: 11, color: '#888' }}>
        재배포 전에 백업, 재배포 후에 복원하세요. Railway 환경변수 ADMIN_TOKEN 설정 필요.
      </div>
    </div>
  );
}
