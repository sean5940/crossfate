<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-09-27
last-reviewed: 2026-10-09
status: done
epic-key: payment-launch
task-id: TASK-6
deps: [TASK-3, TASK-4, TASK-5, TASK-7]
input-docs:
  - .planning/epics/payment-launch/brief.md
related:
  - AGENTS.md
supersedes: null
superseded-by: null
issue: 28
---

# TASK-6: 운영 준비를 마치고 실제 1,000원 결제부터 취소까지 한 번 통과한다 (사람 게이트)

## 1. 목적

- 연결되는 brief 능력 (Capability): C1~C6 통합
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자는 가맹 승인 뒤 실키로 배포한 운영 사이트에서 결제 흐름이 끝까지 도는 것을 확인하고 결제를 연다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 코드 변경은 원칙적으로 없다. 통합 확인 중 발견한 결함은 해당 task 로 되돌려 고친다.
  - 확인 절차와 결과를 `.planning/epics/payment-launch/measurements/` 에 남긴다.
- 사람 게이트 체크리스트(이 순서대로. 모든 단계가 운영 변경이라 사용자 승인 뒤에 한다):
  1. 선행 task(TASK-3 의 V5 모바일 확인, TASK-4, TASK-5, TASK-7)가 main 에 머지됐는지 확인한다. 대기 중인 선택 task(TASK-11 등)가 머지됐다면 그 이관도 3번 목록에 들어간다.
  2. 개발 서버(`--env dev`)에서 환불 리허설을 한다. 테스트 키로 결제하고 TASK-4 스크립트를 `--execute` 로 돌려 포트원 취소와 `refunded_at` 기록, 리포트 재잠금을 본다. TASK-7 의 대조 스크립트도 개발 서버 D1 에 한 번 돌린다.
  3. 배포 범위를 확인한다. 운영은 2026-10-09 에 0a646b5 + 방문 통계만 올라가 있고, main 에서 배포하면 결제 작업 전체가 나간다. `git log <운영 배포 커밋>..main --oneline` 으로 나갈 커밋을 사용자가 훑는다. 운영 Worker 에 포트원 값 네 개가 없고 `PAYMENT_MODE=dev` 도 없으면 새 코드는 모든 결제를 거절한다(fail-closed). 지금 운영의 개발용 열기(무료 기간)가 배포 즉시 닫히는 것을 알고 정한다.
  4. 운영 Worker 의 `OWNER_SECRET` 이 있는지 확인한다(`npx wrangler secret list`, 값은 출력되지 않는다). 없으면 계약 내용 화면이 막힌다. 등록은 `wrangler secret put OWNER_SECRET`.
  5. KG이니시스 가맹 승인 뒤 실연동 포트원 키 네 개(`PORTONE_API_SECRET`, `PORTONE_WEBHOOK_SECRET`, `PORTONE_STORE_ID`, `PORTONE_CHANNEL_KEY`)를 `wrangler secret put` 으로 등록한다. `PORTONE_CHANNEL_TYPE` 은 넣지 않는다(비우면 LIVE). 어느 `.env` 에도 두지 않는다.
  6. 포트원 콘솔에 실연동 웹훅 URL `https://crossfate.app/api/payment/webhook` 을 등록하고 결제 완료·취소(`Transaction.Paid`, `Transaction.Cancelled`, `Transaction.PartialCancelled`) 이벤트를 켠다. 웹훅 시크릿이 5번의 `PORTONE_WEBHOOK_SECRET` 과 같은지 본다. 웹훅 버전은 결제모듈 V2 의 `2024-04-25`, Content Type 은 `application/json` 이어야 한다. `2024-01-01` 이면 본문에 `type` 이 없어 코드가 모든 웹훅을 200 으로 무시한다(2026-10-10 포트원 문서 대조).
  7. 운영 D1 이관 0003(과 그 사이 새로 생긴 이관)을 AGENTS.md 「배포」 순서로 적용한다. (1) `npx wrangler d1 migrations list crossfate-db --remote` (2) `npx wrangler d1 time-travel info crossfate-db` 로 북마크 기록 (3) `corepack pnpm d1:remote` (4) 원격 `pragma table_info` 로 확인. 이관 0003 은 `payment_id` 부분 unique 이다. 적용 전에 운영 `purchases` 에 중복 결제 아이디가 없는지 조회로 본다.
  8. 약관 적용일(TASK-5 의 `TERMS_EFFECTIVE_DATE`)을 사용자가 확정하고, 배포한 날부터 적용일까지 7일 이상인지 확인한 뒤 `corepack pnpm cf:deploy` 로 배포한다. 7일 공지 기간이 지나기 전에는 5번 키 등록을 미루거나 결제를 열지 않는다.
  9. 아래 V1~V4 를 돌린다.
- 명시적 제외 (non-goals): 부하 시험, 해외 카드.
- 건드리면 회귀 나는 것: 운영 D1 의 기존 결과·궁합·무료 기간 구매 기록.

## 3. 의존성

- 선행 task: TASK-3(이 task 가 쥐고 있는 모바일 확인 V5 까지 끝나 done 이어야 한다), TASK-4, TASK-5, TASK-7
- 외부 자원·결정: PG 가맹 승인과 실키, 운영 배포·운영 D1 반영 승인, 약관 개정 공지 7일이 지난 날짜, 운영 Worker 의 `OWNER_SECRET`.

## 4. 검증 기준

- [x] V1 (integration): 운영 사이트에서 새 결과를 만들고 실제 카드로 인생 흐름 상세 리포트를 1,000원에 결제하면 리포트와 계약 내용 화면이 열린다. `wrangler d1 execute crossfate-db --remote` 로 조회한 그 구매 행이 `settled = 1`, 금액 1000, 결제 아이디를 담는다.
- [x] V2 (integration): 같은 결제를 TASK-4 스크립트(`--execute`)로 취소하면 포트원 콘솔에서 취소 상태가 되고 운영 D1 행의 `refunded_at` 이 채워지며, 그 결과 화면은 다시 잠긴다. 카드사 취소 문자나 앱 알림을 받은 시각을 기록한다. 취소 웹훅이 와도 `refunded_at` 시각이 바뀌지 않는 것도 로그나 조회로 본다.
- [x] V3: 결제 화면에 "결제 수단이 연결되지 않았다"는 개발용 안내가 더는 나오지 않고 모든 화면 푸터에 실제 사업자 정보가 나온다. 운영 Worker 바인딩에 `PAYMENT_MODE` 가 없는 것을 `wrangler secret list` 로 확인한다.
- [x] V4: 확인에 쓴 결과·궁합과 개인정보(테스트 생년월일)를 결과 지우기로 지웠다. 구매 기록만 5년 보존 규칙대로 남는다.
- [x] V5: 체크리스트 2~8번을 실행한 날짜·명령·확인 출력(비밀값 제외)이 `measurements/` 에 기록돼 있고, 포트원 실연동 웹훅 테스트 전송에 운영이 200 으로 답한 것이 콘솔 기록으로 남아 있다.

## N. Notes

- 이 task 는 사람 게이트다. `status: blocked` 로 두어 `task_claim.py ready` 와 claim 대상에서 뺐다(ready 는 `todo` 만 센다). 무인 워커(`ultra-implement`)는 집지 않는다. 사람이 선행 task 가 모두 끝난 것을 확인한 뒤 `python3 ~/.ai-config/scripts/task_claim.py set payment-launch TASK-6 todo` 로 풀거나, 그냥 직접 진행하고 끝나면 done 으로 바꾼다.
- 실결제는 사람이 카드로 해야 하는 단계라 기계 반복 검증 예외다. 대신 절차와 관측값을 `measurements/` 에 남긴다.
- 운영 배포·운영 D1 반영·실키 등록은 모두 사용자 승인 뒤에 한다(AGENTS.md 「배포」).
- 2026-10-10 진행 기록: 사용자가 운영 Worker 에 포트원 LIVE 비밀 4개(`PORTONE_STORE_ID`·`PORTONE_CHANNEL_KEY`·`PORTONE_API_SECRET`·`PORTONE_WEBHOOK_SECRET`)를 넣었다(`CHANNEL_TYPE` 은 넣지 않음, Worker 버전 `f4df6d70`). 포트원 콘솔 웹훅은 결제모듈 V2 `2024-04-25` 로 설정했다고 확인했다. 운영 코드는 아직 결제 이전 배포본이라 웹훅 주소는 404 다. 체크리스트 5·6번의 나머지(배포 뒤 웹훅 테스트 전송 200)는 결제 코드 배포 뒤에 한다.
- 2026-10-11 완료: 체크리스트 1~9번을 마쳤다. 운영 D1 이관 0003·0004 적용, main `ed824ad` 운영 배포(버전 `026f76f2`), 실카드 결제와 콘솔 취소, 확인용 결과 지우기까지 했다. 날짜·명령·출력과 V1~V5 판정은 `measurements/2026-10-11-task6-prod-gate.md`. V2 는 task 문구의 환불 스크립트가 아니라 포트원 콘솔 취소와 취소 웹훅으로 확인했다. 운영 LIVE API 비밀이 작업 기기에 없어서다. 스크립트는 개발 서버 리허설에서 통과했다. 약관 적용일(2026-10-23) 전에 결제를 연 것은 사용자 결정이다.
