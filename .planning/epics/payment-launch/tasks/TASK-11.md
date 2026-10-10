<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-09
last-reviewed: 2026-10-09
status: done
epic-key: payment-launch
task-id: TASK-11
deps: [TASK-7]
input-docs:
  - .planning/epics/payment-launch/brief.md
related:
  - apps/web/lib/db/types.ts
  - apps/web/app/actions.ts
supersedes: null
superseded-by: null
issue: 33
---

# TASK-11: 결제 확인 칸을 체크한 시각을 구매 행에 남겨 청약철회 동의 증빙으로 쓴다 (우선순위 낮음)

## 1. 목적

- 연결되는 brief 능력 (Capability): C2, C3 보완(분쟁 증빙. brief 에는 없던 선택 항목이라 사용자가 판단해 넣는 항목이다)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자는 분쟁이 생겼을 때 구매 행의 `consented_at` 으로 이용자가 청약철회 제한을 확인하고 동의한 시각을 보인다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/migrations/0004_purchase_consent.sql` 새 파일. `purchases` 에 `consented_at text` 열을 더한다(null 허용. 기존 행은 null). 적용된 이관 파일은 고치지 않는다.
  - `apps/web/lib/db/types.ts` 의 `Purchase`·`recordPurchase` 인자, `file.ts`·`d1.ts` 두 구현이 함께 지킨다.
  - `apps/web/app/actions.ts` 의 `unlockReport`(서버에서 `needConsent` 를 통과한 시각)와 `lib/purchase.ts`·`lib/payment/settle.ts`·`confirm.ts` 의 기록 경로. 웹훅만으로 기록되는 결제(브라우저가 확인 전에 닫힘)는 동의 시각이 없으므로 null 로 남는다.
  - 처리방침에 이 시각을 보존한다는 문장은 이 task 에서 쓰지 않는다. PR 본문에 "처리방침 보완 필요"로 남기고 사용자가 TASK-5 의 문구에 더할지 정한다.
- 명시적 제외 (non-goals): 클라이언트가 보낸 시각을 믿는 구현(서버 시각만 쓴다), 운영 D1 에 대한 이관 실행(TASK-6), IP·기기 정보 저장.
- 건드리면 회귀 나는 것: 파일·D1 저장소 계약 테스트, 같은 결제 아이디의 중복 기록 방지, 기존 행(`consented_at` null)의 열람.

## 3. 의존성

- 선행 task: TASK-7(`types.ts`·`settle.ts`·저장소 두 구현을 앞선 task 들이 이미 고친다. 순서만 강제한다)
- 외부 자원·결정: 운영 D1 에 0004 를 반영하는 일은 사람 승인 뒤에 TASK-6 이 한다.

## 4. 검증 기준

- [ ] V1: 이관 0004 를 적용한 `sqliteD1` 시험 도구 DB 에서 `pragma table_info(purchases)` 에 `consented_at` 이 있고, 0001~0004 를 처음부터 순서대로 적용해도 오류가 없다. 파일 저장소는 같은 열을 `consentedAt` 으로 돌려준다.
- [ ] V2: `unlockReport` 경로 단위 테스트에서 확인 칸을 체크하고 결제를 기록하면 `consentedAt` 이 서버 시각(주입한 시계)으로 채워지고, 체크하지 않으면 `needConsent` 로 거절되며 구매 행이 생기지 않는다.
- [ ] V3: 웹훅만으로 기록된 구매(브라우저 확인 없음)는 `consentedAt` 이 null 이고 열람은 그대로 된다. 같은 결제가 브라우저 확인으로 먼저 기록돼 있으면 웹훅이 `consentedAt` 을 지우지 않는다.

## N. Notes

- 우선순위가 낮다. 열을 더하면 운영 이관이 하나 늘고 TASK-6 의 이관 목록이 길어진다. 결제를 켜기 전에 끝나지 않으면 건너뛰고 나중에 따로 한다.
- 근거: 전자상거래법 제17조 제2항(청약철회 제한 사유의 사전 고지와 동의). 분쟁 때 "동의했다"를 보이는 증빙이 지금은 화면 문구뿐이다.
