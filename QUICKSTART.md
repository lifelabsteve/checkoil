# CheckOil 빠른 시작 가이드

## 5분 안에 실행하기

### 1단계: 프로젝트 확인

이미 모든 파일이 생성되어 있고 데이터베이스도 초기화되었습니다!

```bash
cd /home/lifelab/codes/checkoil
```

### 2단계: 이메일 설정 (선택사항)

이메일 알림을 사용하려면 `server/.env` 파일을 편집하세요:

```bash
nano server/.env
```

다음 값들을 실제 정보로 변경:
```env
EMAIL_USER=your-email@gmail.com          # 실제 Gmail 주소
EMAIL_PASSWORD=your-app-specific-password # Gmail 앱 비밀번호
NOTIFICATION_EMAILS=lifelab@gmail.com,kookwha@gmail.com  # 알림 받을 이메일
ENABLE_SCHEDULER=true                     # 자동 알림 활성화 (원하면)
```

**Gmail 앱 비밀번호 만들기:**
1. https://myaccount.google.com/security
2. 2단계 인증 활성화
3. "앱 비밀번호" 생성
4. 생성된 16자리 코드를 EMAIL_PASSWORD에 입력

이메일을 설정하지 않아도 앱은 정상 작동합니다 (알림만 비활성화).

### 3단계: 서버 시작

```bash
npm run dev
```

이 명령은 백엔드 서버(5000 포트)와 프론트엔드(5173 포트)를 동시에 실행합니다.

### 4단계: 브라우저에서 열기

http://localhost:5173

---

## 첫 사용 가이드

### 사용 기록 추가하기

1. 원하는 월 카드 클릭 (예: "1월")
2. 카드 선택 (홍석환 또는 전중진)
3. 리터 입력 (기본값: 40L)
4. 날짜 선택 (기본값: 오늘)
5. 메모 입력 (선택사항)
6. "기록 추가" 버튼 클릭

### 사용 내역 보기

사용한 월 카드를 클릭하면 내역 모달이 열립니다.
- ✏️ 아이콘: 수정
- 🗑️ 아이콘: 삭제

### 이월하기

1. "잔량 이월하기" 버튼 클릭
2. 카드 선택
3. 이월량 입력 (자동으로 현재 잔액 표시)
4. "이월 처리" 버튼 클릭

**참고**: 같은 분기 안에서만 이월 가능
- Q1: 1월→2월, 2월→3월
- Q2: 4월→5월, 5월→6월
- Q3: 7월→8월, 8월→9월
- Q4: 10월→11월, 11월→12월

---

## 테스트 데이터 추가

빠르게 테스트하려면 다음을 추가해보세요:

1. **1월에 홍석환 카드 사용**
   - 카드: 홍석환
   - 리터: 35L
   - 날짜: 2026-01-15

2. **1월에 전중진 카드 사용**
   - 카드: 전중진
   - 리터: 30L
   - 날짜: 2026-01-20

3. **1월 잔량을 2월로 이월**
   - 홍석환: 5L 이월 (1월 잔액)
   - 전중진: 10L 이월 (1월 잔액)

이렇게 하면:
- 1월: 파란색 (모두 사용)
- 2월: 할당량이 40L + 이월량으로 증가

---

## 이메일 알림 테스트

터미널에서 다음 명령 실행:

```bash
curl -X POST http://localhost:5000/api/notifications/test \
  -H "Content-Type: application/json" \
  -d '{"day": 20}'
```

또는 브라우저에서:
```
http://localhost:5000/api/notifications/test
```

이메일이 설정되어 있다면 즉시 테스트 알림이 발송됩니다.

---

## 문제 해결

### "Cannot GET /" 에러
- 백엔드는 5000 포트, 프론트엔드는 5173 포트입니다
- http://localhost:5173 으로 접속하세요

### 데이터가 안 보임
```bash
# 데이터베이스 재생성
npm run db:init
npm run db:seed
```

### 포트 충돌
```bash
# 실행 중인 프로세스 종료
lsof -ti:5000 | xargs kill -9
lsof -ti:5173 | xargs kill -9

# 다시 시작
npm run dev
```

### 이메일 안 감
1. `server/.env` 파일 확인
2. Gmail 앱 비밀번호 재생성
3. `ENABLE_SCHEDULER=false`로 설정 (일단 비활성화)
4. 테스트 API로 수동 발송 테스트

---

## 다음 단계

### 실제 데이터 입력
1. 2026년 1월부터 현재까지 실제 사용량 입력
2. 분기별로 이월 처리
3. 매월 20일, 25일 알림 확인

### 자동 알림 활성화
`server/.env`에서:
```env
ENABLE_SCHEDULER=true
```

### 프로덕션 배포
- VPS (DigitalOcean, AWS EC2, Linode)
- 도메인 연결
- HTTPS 설정 (Let's Encrypt)
- PM2로 서버 관리
- 정기 백업 설정

---

## 추가 정보

- 자세한 문서: `README.md`
- 구현 상세: `IMPLEMENTATION_SUMMARY.md`
- API 문서: http://localhost:5000 (서버 실행 중일 때)

---

**즐거운 주유카드 관리 되세요! ⛽**
