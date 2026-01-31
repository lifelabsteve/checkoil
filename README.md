# CheckOil - 주유카드 관리 웹앱

2개의 주유카드(홍석환, 전중진)의 월별 사용 현황을 추적하고 관리하는 모바일 반응형 웹앱입니다.

## 기술 스택

- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **Database**: SQLite
- **Notifications**: Nodemailer + node-cron
- **Styling**: CSS (Mobile-first)

## 주요 기능

### 1. 12개월 그리드 뷰
- 한 눈에 연간 사용 현황 파악
- 색상 코딩:
  - 🟢 초록색: 미사용 (클릭하여 기록)
  - 🟡 노란색: 일부 사용
  - 🔵 파란색: 모두 사용

### 2. 사용 기록 관리
- 월별 주유 사용량 기록
- 카드별 잔액 실시간 확인
- 사용 내역 조회/수정/삭제

### 3. 분기별 이월 시스템
- Q1: 1-3월, Q2: 4-6월, Q3: 7-9월, Q4: 10-12월
- 같은 분기 내에서만 다음 달로 이월 가능
- 자동 검증 및 잔액 업데이트

### 4. 자동 이메일 알림
- 매월 20일, 25일 09:00 KST 자동 발송
- 남은 연료량이 있는 경우에만 알림
- 분기 내 사용 독려

## 설치 및 실행

### 1. 프로젝트 클론 및 의존성 설치

```bash
cd /home/lifelab/codes/checkoil
npm run install:all
```

### 2. 데이터베이스 초기화

```bash
npm run db:init
npm run db:seed
```

### 3. 환경 변수 설정

```bash
cp server/.env.example server/.env
```

`server/.env` 파일을 편집하여 이메일 설정을 입력하세요:

```env
# Gmail 설정 예시
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password
NOTIFICATION_EMAILS=lifelab@gmail.com,kookwha@gmail.com
```

**Gmail 앱 비밀번호 생성 방법:**
1. Google 계정 설정 → 보안
2. 2단계 인증 활성화
3. 앱 비밀번호 생성
4. 생성된 16자리 비밀번호를 EMAIL_PASSWORD에 입력

### 4. 개발 서버 실행

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## 프로젝트 구조

```
checkoil/
├── client/                 # React 프론트엔드
│   ├── src/
│   │   ├── components/     # React 컴포넌트
│   │   ├── services/       # API 클라이언트
│   │   ├── utils/          # 유틸리티 함수
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── server/                 # Node.js 백엔드
│   ├── src/
│   │   ├── config/         # 설정 (DB, Email, Scheduler)
│   │   ├── controllers/    # 요청 핸들러
│   │   ├── services/       # 비즈니스 로직
│   │   ├── routes/         # API 라우트
│   │   ├── models/         # DB 스키마
│   │   └── server.js
│   └── scripts/            # DB 초기화 스크립트
│
├── database/               # SQLite DB 파일
└── package.json
```

## API 엔드포인트

### Cards
- `GET /api/cards` - 카드 정보 + 현재 잔액

### Usage
- `GET /api/usage/:year` - 연간 사용 기록
- `GET /api/usage/:year/:month` - 월별 사용 기록
- `POST /api/usage` - 사용 기록 추가
- `PUT /api/usage/:id` - 사용 기록 수정
- `DELETE /api/usage/:id` - 사용 기록 삭제

### Summary
- `GET /api/summary/:year` - 연간 요약
- `GET /api/summary/:year/:month` - 월별 요약

### Rollover
- `POST /api/rollover` - 이월 처리
- `GET /api/rollover/:cardId/:year/:month` - 이월 내역

### Notifications
- `POST /api/notifications/test` - 테스트 알림 발송
- `GET /api/notifications/logs` - 알림 발송 이력

## 비즈니스 규칙

### 월별 할당량
- 기본 할당: 40L/월
- 이월량 추가 가능
- 총 할당량 = 기본 40L + 이월량

### 이월 제약
- 같은 분기 내에서만 가능
- 다음 달로만 이월 (순차적)
- 12월 → 1월 이월 불가 (다른 분기)

### 사용 기록
- 한 달에 여러 번 기록 가능
- 소수점 단위 입력 가능 (35.5L 등)
- 잔액 초과 시 입력 거부

## 알림 시스템

### 스케줄
- 매월 20일 09:00 KST
- 매월 25일 09:00 KST

### 발송 조건
- 현재 월에 잔액이 있는 카드가 1개 이상
- 이메일 수신자가 설정되어 있을 때

### 테스트 알림

```bash
curl -X POST http://localhost:5000/api/notifications/test \
  -H "Content-Type: application/json" \
  -d '{"day": 20}'
```

## 개발 명령어

```bash
# 전체 의존성 설치
npm run install:all

# 개발 서버 (client + server 동시 실행)
npm run dev

# 서버만 실행
npm run server:dev

# 클라이언트만 실행
npm run client:dev

# 데이터베이스 초기화
npm run db:init

# 초기 데이터 시드
npm run db:seed

# 프로덕션 서버 실행
npm start
```

## 테스트 체크리스트

### 기능 테스트
- [ ] 주유 사용 기록 추가 (양쪽 카드)
- [ ] 한 달에 여러 번 사용 기록
- [ ] 잔액 초과 시도 (거부 확인)
- [ ] 같은 분기 내 이월 (성공)
- [ ] 다른 분기로 이월 시도 (거부 확인)
- [ ] 사용 내역 조회/수정/삭제
- [ ] 연도 변경 기능
- [ ] 이메일 알림 테스트

### 반응형 테스트
- [ ] Mobile (375px)
- [ ] Tablet (768px)
- [ ] Desktop (1024px+)

## 문제 해결

### 데이터베이스 초기화 실패
```bash
rm -rf database/fuel_cards.db
npm run db:init
npm run db:seed
```

### 이메일 발송 실패
1. Gmail 2단계 인증 확인
2. 앱 비밀번호 재생성
3. 환경 변수 확인

### 포트 충돌
`.env` 파일에서 포트 변경:
```env
PORT=5001
```

## 라이선스

MIT

## 작성자

Claude Code Implementation
