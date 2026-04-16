#!/usr/bin/env node
/**
 * 재배포 후 export-api.js로 저장한 JSON 백업을 서버에 복원합니다.
 *
 * 사용법:
 *   node scripts/import-api.js <백업파일.json> <서버URL> <ADMIN_TOKEN>
 *   예: node scripts/import-api.js backups/checkoil-export-xxx.json \
 *           https://your-app.up.railway.app mytoken
 */

import fs from 'fs';

const [, , FILE, APP_URL, TOKEN] = process.argv;

if (!FILE || !APP_URL || !TOKEN) {
  console.error('사용법: node scripts/import-api.js <백업파일.json> <서버URL> <ADMIN_TOKEN>');
  process.exit(1);
}
if (!fs.existsSync(FILE)) {
  console.error(`✗ 파일 없음: ${FILE}`);
  process.exit(1);
}

const BASE = APP_URL.replace(/\/$/, '');
const backup = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const { cards, usage, rollovers } = backup;

console.log(`📦 백업 파일: ${FILE}`);
console.log(`   추출일시: ${backup.exportedAt}`);
console.log(`   카드 ${cards.length}개 / 사용 ${usage.length}건 / 이월 ${rollovers.length}건\n`);

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-token': TOKEN
    },
    body: JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

// 1. 서버의 현재 카드 목록 확인 (seed가 이미 생성했어야 함)
const cardsRes = await fetch(`${BASE}/api/cards`);
const currentCards = (await cardsRes.json()).data || [];
console.log(`🔍 서버 카드 상태: ${currentCards.map(c => c.card_name).join(', ')}`);

// 이름 → 현재 ID 매핑 (seed 후 ID가 바뀔 수 있음)
const nameToNewId = {};
for (const sc of currentCards) {
  nameToNewId[sc.card_name] = sc.id;
}

// 원본 ID → 새 ID 매핑
const oldIdToNewId = {};
for (const oc of cards) {
  const newId = nameToNewId[oc.card_name];
  if (newId) {
    oldIdToNewId[oc.id] = newId;
  } else {
    console.warn(`⚠ 카드 "${oc.card_name}"을 서버에서 찾지 못했습니다. 이 카드 데이터는 건너뜁니다.`);
  }
}

// 2. 사용 기록 복원 (날짜순)
console.log('\n📝 사용 기록 복원 중...');
let usageOk = 0, usageFail = 0;
for (const u of usage) {
  const newCardId = oldIdToNewId[u.card_id];
  if (!newCardId) { usageFail++; continue; }
  try {
    await post('/api/usage', {
      cardId: newCardId,
      year: u.year,
      month: u.month,
      liters: u.liters_used,
      usageDate: u.usage_date,
      notes: u.notes || null
    });
    usageOk++;
    process.stdout.write(`\r   ${usageOk}/${usage.length}건 완료`);
  } catch (e) {
    usageFail++;
    console.error(`\n   ✗ 사용 기록 실패 (id=${u.id}, ${u.year}-${u.month}): ${e.message}`);
  }
}
console.log(`\n✓ 사용 기록: ${usageOk}건 성공 / ${usageFail}건 실패`);

// 3. 이월 기록 복원 (시간순 - 순서가 중요!)
if (rollovers.length > 0) {
  console.log('\n🔄 이월 기록 복원 중...');
  let rolloverOk = 0, rolloverFail = 0;
  for (const r of rollovers) {
    const newCardId = oldIdToNewId[r.card_id];
    if (!newCardId) { rolloverFail++; continue; }
    try {
      await post('/api/rollover', {
        cardId: newCardId,
        fromYear: r.from_year,
        fromMonth: r.from_month,
        toYear: r.to_year,
        toMonth: r.to_month,
        amount: r.amount
      });
      rolloverOk++;
      process.stdout.write(`\r   ${rolloverOk}/${rollovers.length}건 완료`);
    } catch (e) {
      rolloverFail++;
      console.error(`\n   ✗ 이월 실패 (id=${r.id}, ${r.from_year}-${r.from_month}→${r.to_month}): ${e.message}`);
    }
  }
  console.log(`\n✓ 이월 기록: ${rolloverOk}건 성공 / ${rolloverFail}건 실패`);
}

console.log('\n✅ 복원 완료! 앱을 열어서 데이터를 확인하세요.');
