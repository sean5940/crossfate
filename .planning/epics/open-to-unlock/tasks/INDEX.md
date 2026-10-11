<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-10-10
last-reviewed: 2026-10-10
status: active
epic-key: open-to-unlock
input-docs:
  - .planning/epics/open-to-unlock/brief.md
related:
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
  - .planning/epics/open-to-unlock/context/TASK-0c.md
  - .planning/epics/payment-launch/tasks/INDEX.md
supersedes: null
superseded-by: null
---

# open-to-unlock — Task Index

## 1. 개요

유료 리포트 두 상품(luck-deep·match-deep)에서 결제가 확인돼도 본문 대신 목차·"열면 환불할 수 없다" 안내 문구·열어보기 버튼을 먼저 보이고, 버튼을 누르면 서버가 열람 시각을 구매 기록에 한 번 남긴 뒤에만 본문을 연다. 환불 스크립트는 문의 접수 시각을 받아 열람 우선·168시간 경계로 판정하고, 배포 때 기존 결제 확인 기록은 배포 시각으로 채우며, 운영자는 미열람 비율과 열람 뒤 환불 수를 대조 스크립트로 잰다. 약관에 열어보기 절을 더하고 운영 첫 실결제 체크리스트에 열어보기 배포·개정 약관·지침 대조·보강안 항목을 더한다. 진입 웨이브(TASK-0a·0b·0c·0d)가 스텁·인수 테스트·CI·테스트 환경을 깔고 머지 게이트 TASK-0m 뒤에 구현 task 여덟 개가 돈다.

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0001·0002·0003 2·6절과 Source 실제 배치), [context/TASK-0b.md](../context/TASK-0b.md)(테스트 계획), [context/TASK-0c.md](../context/TASK-0c.md)(ADR-0003 7절 CI 체크)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync open-to-unlock     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify open-to-unlock   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR 6절 공개 API 를 실제 배치에 스텁으로 두고 타입 기본값을 돌려준다 | blocked | _N/A_ | 6 |
| [TASK-0b](./TASK-0b.md) | 테스트 계획의 자동 TC 36개를 인수 테스트로 쓰고 스텁 대상으로 assertion 실패를 확인한다 | todo | TASK-0a, TASK-0c, TASK-0d | 5 |
| [TASK-0c](./TASK-0c.md) | CI 를 CIC-0001 필수 job 과 CIC-0002 인수 테스트 job 으로 나누고 로컬 게이트도 인수 테스트를 뺀다 | blocked | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 인수 테스트가 함께 쓸 실행 환경 확인과 픽스처·지원 모듈을 QA 경로 안에 둔다 | todo | TASK-0a | 4 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·인수 테스트·CI·테스트 환경)가 main 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0b, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 구매 기록에 열람·환불 처리 중·문의 접수 시각 칸을 더하고 조건부 갱신 한 문장으로 쓰는 저장소를 둔다 | todo | TASK-0m | 6 |
| [TASK-2](./TASK-2.md) | 서버가 구매 기록으로 리포트 표시를 판정하고 열어보기 요청에 열람 시각을 저장한 뒤에만 본문을 돌려준다 | todo | TASK-0m, TASK-1 | 5 |
| [TASK-3](./TASK-3.md) | 리포트 자리 컴포넌트가 열기 전·여는 중·오류·오프라인·연 뒤를 화면 명세대로 바꾸고 요청을 한 번만 보낸다 | todo | TASK-0m, TASK-2 | 5 |
| [TASK-4](./TASK-4.md) | 결과·궁합 페이지와 opengraph 이미지·서버 액션이 getReportView 로만 본문을 다루고 보호 경로 렌더 테스트가 누출 0 을 보고한다 | todo | TASK-0m, TASK-2, TASK-3 | 6 |
| [TASK-5](./TASK-5.md) | 환불 스크립트가 문의 접수 시각을 필수로 받아 열람 우선·168시간 경계로 판정하고 처리 중 표시로 열어보기와 가른다 | todo | TASK-0m, TASK-1, TASK-2 | 6 |
| [TASK-6](./TASK-6.md) | 배포 시각으로 기존 결제 확인 기록을 채우는 스크립트와 7일 미열람 비율·열람 뒤 환불 대조 스크립트를 둔다 | todo | TASK-0m, TASK-1, TASK-5 | 6 |
| [TASK-7](./TASK-7.md) | 약관·환불 정책 페이지의 기존 환불 조항 뒤에 열어보기와 환불 절 세 문장을 더한다 | todo | TASK-0m, TASK-3 | 4 |
| [TASK-8](./TASK-8.md) | 운영 첫 실결제 체크리스트에 열어보기 배포·개정 약관·지침 대조·보강안 네 항목을 더하고 지침 대조 기록 양식을 둔다 | todo | TASK-0m | 5 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁)  ‖  TASK-0c (CI·게이트)
  ↓
TASK-0d (테스트 환경, TASK-0a)
  ↓
TASK-0b (인수 테스트, TASK-0a·0c·0d)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (저장소)  ‖  TASK-8 (실결제 체크리스트)
  ↓
TASK-2 (서버 판정)
  ↓
TASK-3 (컴포넌트)  ‖  TASK-5 (환불, TASK-1·2)
  ↓                     ↓
TASK-4 (페이지 연결)  ‖  TASK-7 (약관)  ‖  TASK-6 (채우기·대조, TASK-1·5)
```

- 크리티컬 패스: TASK-0a → TASK-0d → TASK-0b → TASK-0m → TASK-1 → TASK-2 → TASK-3 → TASK-4.
- 사람 대기: TASK-0a 의 개발 의존성 추가 승인, TASK-0c 머지와 함께 GitHub 필수 체크 이름 변경, TASK-0m 머지, TASK-8 의 다른 에픽 task 본문 변경 승인.

### 커버리지

| 대상 | task V |
|---|---|
| REQ-open-to-unlock-001·002·004·005·007·009 | TASK-2, TASK-3, TASK-4, TASK-1(005) |
| REQ-open-to-unlock-003·006·008 | TASK-3, TASK-4(006) |
| REQ-open-to-unlock-010~013·020 | TASK-5 |
| REQ-open-to-unlock-014·015, NFR-open-to-unlock-01·03 | TASK-1(014), TASK-6 |
| REQ-open-to-unlock-016, UX-open-to-unlock-03 | TASK-7 |
| REQ-open-to-unlock-017~019 | TASK-8 |
| NFR-open-to-unlock-02·04, UX-open-to-unlock-01·02 | TASK-4, TASK-3(UX) |
| AC-open-to-unlock-001·002·008·012·024·026 | TASK-4(TC-001·002·011·016·040·041), TASK-2(TC-003·017) |
| AC-open-to-unlock-003~007·009~011 | TASK-2(TC-004·007·009·010·012), TASK-3(TC-005·006·008·013·014·015), TASK-1(TC-009·010·042) |
| AC-open-to-unlock-013~017·027·028 | TASK-5(TC-018~023·035~038), TASK-1(TC-042) |
| AC-open-to-unlock-018·019·023·025 | TASK-6(TC-024~026·031~034), TASK-1(TC-042) |
| AC-open-to-unlock-020 | TASK-7(TC-027·028) |
| AC-open-to-unlock-021·022·029 | TASK-8(TC-029·030·039) |

테스트 계획의 TC 42개는 모두 어느 task 의 V 에 있다. 자동 TC 36개는 TASK-0b 가 쓰고(`authors`), device_manual TC 여섯(028·029·030·032·034·039)은 TASK-6·7·8 의 V 가 서명 준비를 맡는다.

## N. Notes

- 상류 확인 요청(엔지니어 → PO·사람). 계획은 아래를 권고대로 두고 진행하되 답이 다르면 해당 task 를 blocked 로 둔다.
  1. 접근 규칙: Source 를 읽은 바로는 결과·궁합 페이지가 `findUnlockedPurchase` 만으로 본문을 보이고 `isOwner`(`apps/web/lib/ownership`)는 지우기 버튼·결제자 이름에만 쓰인다. 링크를 가진 구매자 아닌 사람도 본문을 보는 기존 경로가 있는 셈이라 그 사람이 열어보기를 눌러 구매자의 환불 기회를 없앨 수 있다(PRD N절, ADR-0001 리스크 표 둘째 행). PRD N절은 이 경우 CR 이나 질문으로 돌리라고 했다. 계획은 ADR-0001 대로 `ReportAccess.canView` 를 기존 규칙과 같게 두며, 답이 규칙을 바꾸는 쪽이면 TASK-2 의 `report-access.ts` 를 그 CR 로 고친다. 답(2026-10-11 사람): 지금 규칙 그대로 둔다. ADR-0001 2절·리스크 표에 적었다.
  2. 운영 저장소: ADR 은 PostgreSQL·pg-mem·`timestamptz` 를 가정했으나 Source 는 Cloudflare D1(SQLite)이고 시각은 ISO 문자열 칸, 자리표시는 `?`·`?NNN` 이다. 계획은 SQL 을 `$n` 꼴 한 벌로 두고 D1 어댑터가 자리표시를 바꾸며, TASK-1 V3 가 같은 SQL 이 pg-mem 과 SQLite 양쪽에서 같은 결과를 내는지 본다. 그럴 수 없으면 ADR-0001 리스크 표 넷째 행대로 ADR 을 고쳐야 한다. 답(2026-10-11 사람 "SQLite 가 필요하면 바꾸자"): ADR-0001 을 D1·파일 두 구현(`createD1PurchaseStore`·`createFilePurchaseStore`)과 기존 시험 대역 `sqliteD1()` 으로 고쳤다. `SqlClient` 어댑터와 pg-mem 은 쓰지 않는다. TASK-0a·0b·0d·1 을 그에 맞췄다.
  3. 결제 확인 시각: `purchases` 에 `payment_confirmed_at` 칸이 없다(payment-launch TASK-11 은 `consented_at` 을 더했다). 계획은 `paymentConfirmedAt` 을 결제 확인된 행(`settled = 1` 이고 `payment_id` 있음)의 `paid_at` 으로 읽고 무료 기간 기록(`settled = 0`)은 결제 확인 전(`unchanged`, 지금 표시 그대로)으로 본다. ADR-0003 2절은 이 칸이 없으면 TASK-11 머지를 S4a 진입 조건으로 걸라고 했으나 TASK-11 은 이미 done 이고 그 칸을 만들지 않았다. PO 가 이 대응을 받아들이는지 확인이 필요하다. 2026-10-11 ADR-0003 이 결제 확인을 `settled = 1` 과 `paid_at` 으로 고쳐 이 대응을 설계에 반영했다.
  4. 환불 스크립트 종료 코드: 기존 `scripts/ops/refund.mjs` 는 0~4(3 외부 호출 실패, 4 부분 완료)이고 ADR-0002 는 0/1/2 다. TASK-0a 대응표가 대응을 정하고 TASK-5 가 따른다.
  5. device_manual TC 서명 시점(테스트 계획 N절 6): TC-open-to-unlock-032·034 는 첫 실결제 뒤 한 달, 029·030·039 는 첫 실결제 시점이라 S5 출구와 때가 어긋날 수 있다. PO 가 S5 에서 면제(WVR)나 서명 시점을 정한다.
  6. Product `pipeline.yaml` 의 QA 쓰기 범위가 `dart_test.yaml`·`flutter_test_config.dart` 를 담는다(테스트 계획 N절 7). TASK-0d 는 `test/acceptance/**`·`integration_test/acceptance/**` 안에서만 쓴다. 범위 줄은 사람이 고친다.
- TASK-0c 를 둔 이유: 대상 저장소에 CI 가 이미 있어 sdlc-plan 처리 절차 3의 "CI 가 없을 때만" 조건은 아니다. 승인된 ADR-0003 7절이 job 구성(CIC-0001·CIC-0002)과 인수 테스트 제외를 바꾸라고 정했고, 지금 `test` 체크와 `ultra.config.json` 게이트가 인수 테스트까지 돌아 TASK-0b 의 red 가 진입 웨이브를 막으므로(plan-infra-05) 인프라 소유 파일을 고치는 인프라 task 로 둔다.
- TASK-0b 가 TASK-0c·0d 에 의존하는 이유: TASK-0c 가 머지되기 전에 red 인수 테스트를 올리면 지금 필수 `test` 체크와 무인 게이트가 red 가 된다. TASK-0d 는 TASK-0b 가 쓸 공통 픽스처를 둔다.
- 개발 의존성(`jsdom`·`@testing-library/react`·`@testing-library/dom`·`server-only`. pg-mem 은 2026-10-11 뺐다)은 `ultra.config.json` deny 예시 "package.json 의존성 추가" 에 걸려 TASK-0a 에서 사람 승인을 받는다.
- 다른 에픽 파일: TASK-8 은 payment-launch TASK-6.md 본문(박제)에 항목을 더하고 TASK-5 는 payment-launch TASK-4 가 만든 `scripts/ops/refund*.mjs` 를 고친다. 둘 다 ADR-0003 2절이 이 에픽 task 에 맡긴 일이다.
- S4b 워커는 Product 를 읽지 못해 설계 원문을 `context/` 세 파일에 옮겼다. 원문과 다르면 원문이 이긴다.
