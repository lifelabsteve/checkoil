#!/usr/bin/env node
/**
 * 배포된 서버의 기존 API로 데이터를 JSON으로 추출합니다.
 * 인증 불필요 - GET 엔드포인트만 사용합니다.
 *
 * 사용법:
 *   node scripts/export-api.js <서버URL>
 *   예: node scripts/export-api.js https://your-app.up.railway.app
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const APP_URL = process.argv[2] || process.env.APP_URL;
if (!APP_URL) {
  console.error('사용법: node scripts/export-api.js <서버URL>');
  console.error('  예: node scripts/export-api.js https://your-app.up.railway.app');
  process.exit(1);
}

const BASE = APP_URL.replace(/\/$/, '');

async function get(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`GET ${path} → HTTP ${res.status}: ${await res.text()}`);
  const json = await res.json();
  return json.data ?? json;
}

console.log(`📡 서버 연결 중: ${BASE}`);

// 1. 카드 목록
const cards = await get('/api/cards');
console.log(`✓ 카드 ${cards.length}개 발견: ${cards.map(c => c.card_name).join(', ')}`);

// 2. 사용 기록 - 전년도 + 올해
const currentYear = new Date().getFullYear();
const years = [currentYear - 1, currentYear];
const allUsage = [];
for (const year of years) {
  try {
    const records = await get(`/api/usage/${year}`);
    if (records.length > 0) {
      allUsage.push(...records);
      console.log(`✓ ${year}년 사용 기록 ${records.length}건`);
    }
  } catch (e) {
    console.warn(`⚠ ${year}년 사용 기록 조회 실패 (기록 없음?): ${e.message}`);
  }
}

// 3. 이월 기록 - 카드별 전체 조회
const allRollovers = [];
for (const card of cards) {
  try {
    const rollovers = await get(`/api/rollover/card/${card.id}`);
    if (rollovers.length > 0) {
      allRollovers.push(...rollovers);
      console.log(`✓ 카드 [${card.card_name}] 이월 기록 ${rollovers.length}건`);
    }
  } catch (e) {
    console.warn(`⚠ 카드 [${card.card_name}] 이월 기록 조회 실패: ${e.message}`);
  }
}

// 4. 저장
const outDir = path.join(__dirname, '..', 'backups');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const outPath = path.join(outDir, `checkoil-export-${stamp}.json`);

const backup = {
  exportedAt: new Date().toISOString(),
  sourceUrl: BASE,
  cards,
  usage: allUsage.sort((a, b) => a.usage_date.localeCompare(b.usage_date)),
  rollovers: allRollovers.sort((a, b) =>
    a.from_year !== b.from_year ? a.from_year - b.from_year :
    a.from_month !== b.from_month ? a.from_month - b.from_month :
    a.id - b.id
  )
};

fs.writeFileSync(outPath, JSON.stringify(backup, null, 2), 'utf8');

console.log('\n✅ 추출 완료!');
console.log(`   저장 위치: ${outPath}`);
console.log(`   카드: ${cards.length}개`);
console.log(`   사용 기록: ${allUsage.length}건`);
console.log(`   이월 기록: ${allRollovers.length}건`);
console.log('\n다음 단계:');
console.log('  1. git push (재배포 완료 대기)');
console.log(`  2. node scripts/import-api.js "${outPath}" <서버URL> <ADMIN_TOKEN>`);
