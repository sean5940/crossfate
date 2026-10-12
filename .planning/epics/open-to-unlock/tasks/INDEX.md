<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-10-10
last-reviewed: 2026-10-12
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

유료 리포트 두 상품(luck-deep·match-deep)에서 결제가 확인돼도 본문 대신 목차·"열면 환불할 수 없다" 안내 문구·열어보기 버튼을 먼저 보이고, 버튼을 누르면 서버가 열람 시각을 구매 기록에 한 번 남긴 뒤에만 본문을 연다. 환불 스크립트는 문의 접수 시각을 받아 열람 우선·168시간 경계로 판정한다. 운영 첫 실결제가 이 에픽보다 먼저 열려(2026-10-11) 배포는 이 에픽의 체크리스트를 따라 마이그레이션 → 약관 절만 담은 배포 → 지침 대조·보강안 확인 → 배포 시각 D 로 기존 결제 확인 기록 채우기 → 곧바로 열어보기 코드 배포 순서로 하고, 운영자는 D 뒤에 결제가 확인된 기록만으로 미열람 비율과 열람 뒤 환불 수를 잰다. 진입 웨이브(TASK-0a·0b·0c·0d)가 스텁·인수 테스트·CI·테스트 환경을 깔고 머지 게이트 TASK-0m 뒤에 구현 task 여덟 개가 돈다.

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
| [TASK-0a](./TASK-0a.md) | ADR 6절 공개 API 를 실제 배치에 스텁으로 두고 타입 기본값을 돌려준다 | todo | _N/A_ | 6 |
| [TASK-0b](./TASK-0b.md) | 테스트 계획의 자동 TC 37개를 인수 테스트로 쓰고 스텁 대상으로 assertion 실패를 확인한다 | todo | TASK-0a, TASK-0c, TASK-0d | 5 |
| [TASK-0c](./TASK-0c.md) | CI 를 CIC-0001 필수 job 과 CIC-0002 인수 테스트 job 으로 나누고 로컬 게이트와 명령이 같은지 확인한다 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 인수 테스트가 함께 쓸 실행 환경 확인과 픽스처·지원 모듈을 QA 경로 안에 둔다 | todo | TASK-0a | 4 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·인수 테스트·CI·테스트 환경)가 main 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0b, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 구매 기록에 열람·환불 처리 중·문의 접수 시각 칸을 더하고 조건부 갱신 한 문장으로 쓰는 저장소를 둔다 | todo | TASK-0m | 6 |
| [TASK-2](./TASK-2.md) | 서버가 구매 기록으로 리포트 표시를 판정하고 열어보기 요청에 열람 시각을 저장한 뒤에만 본문을 돌려준다 | todo | TASK-0m, TASK-1, TASK-7 | 5 |
| [TASK-3](./TASK-3.md) | 리포트 자리 컴포넌트가 열기 전·여는 중·오류·오프라인·연 뒤를 화면 명세대로 바꾸고 요청을 한 번만 보낸다 | todo | TASK-0m, TASK-2 | 5 |
| [TASK-4](./TASK-4.md) | 결과·궁합 페이지와 opengraph 이미지·서버 액션이 getReportView 로만 본문을 다루고 보호 경로 렌더 테스트가 누출 0 을 보고한다 | todo | TASK-0m, TASK-2, TASK-3 | 6 |
| [TASK-5](./TASK-5.md) | 환불 스크립트가 문의 접수 시각을 필수로 받아 열람 우선·168시간 경계로 판정하고 처리 중 표시로 열어보기와 가른다 | todo | TASK-0m, TASK-1, TASK-2 | 6 |
| [TASK-6](./TASK-6.md) | 배포 시각 D 로 기존 결제 확인 기록을 채우는 스크립트와 D 뒤 결제만 세는 미열람 비율·열람 뒤 환불 대조 스크립트를 둔다 | todo | TASK-0m, TASK-1, TASK-5 | 6 |
| [TASK-7](./TASK-7.md) | 약관·환불 정책 페이지의 기존 환불 조항 뒤에 열어보기와 환불 절 세 문장을 더하고 열어보기 코드보다 먼저 따로 배포할 수 있게 한다 | todo | TASK-0m | 5 |
| [TASK-8](./TASK-8.md) | 이 에픽의 열어보기 배포 체크리스트(배포 순서와 네 항목)와 지침 대조 기록 양식을 둔다 | todo | TASK-0m | 6 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁)  ‖  TASK-0c (CI)
  ↓
TASK-0d (테스트 환경, TASK-0a)
  ↓
TASK-0b (인수 테스트, TASK-0a·0c·0d)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (저장소)  ‖  TASK-7 (약관 절, 먼저 배포)  ‖  TASK-8 (배포 체크리스트)
  ↓
TASK-2 (서버 판정, TASK-1·7)
  ↓
TASK-3 (컴포넌트)  ‖  TASK-5 (환불, TASK-1·2)
  ↓                     ↓
TASK-4 (페이지 연결)  ‖  TASK-6 (채우기·대조, TASK-1·5)
```

- 크리티컬 패스: TASK-0a → TASK-0d → TASK-0b → TASK-0m → TASK-1 → TASK-2 → TASK-3 → TASK-4. TASK-7 은 TASK-1 과 나란히 돌아 TASK-2 앞에 머지된다.
- TASK-7 이 TASK-2 의 선행인 까닭: ADR-0003 2절 배포 순서 2(약관 절만 담은 운영 배포)가 결과·궁합 페이지와 열어보기 route handler 를 바꾸지 않은 커밋을 요구한다. TASK-7 이 TASK-2·TASK-4 보다 먼저 머지되면 그 커밋이 main 에 생긴다.
- 사람 대기: TASK-0a 의 개발 의존성 추가 승인과 lockfile 커밋, TASK-0c 머지와 함께 GitHub 필수 체크 이름 변경, TASK-0m 머지, 구현 task 가 모두 머지된 뒤 TASK-8 체크리스트를 따른 운영 배포 다섯 단계(마이그레이션 `d1:remote`, 약관 절 배포, 지침 대조·보강안 확인, D 를 정해 채우기, 열어보기 코드 배포. 모두 `ultra.config.json` deny 예시인 wrangler 원격 명령이라 사람 몫).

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
| AC-open-to-unlock-013~017·027·028 | TASK-5(TC-018~023·035~038·043), TASK-1(TC-042) |
| AC-open-to-unlock-018·019·023·025 | TASK-6(TC-024~026·031~034), TASK-1(TC-042) |
| AC-open-to-unlock-020 | TASK-7(TC-027·028) |
| AC-open-to-unlock-021·022·029 | TASK-8(TC-029·030·039) |

테스트 계획의 TC 43개(001~043)는 모두 어느 task 의 V 에 있다. 자동 TC 37개는 TASK-0b 가 쓰고(`authors`), device_manual TC 여섯(028·029·030·032·034·039)은 TASK-6·7·8 의 V 가 서명 준비를 맡는다.

## N. Notes

- 2026-10-12 재계획(S4a 재실행 반복 1, 직전 findings 없음): 2026-10-11 승인된 계획 뒤 상류가 바뀌었다. PRD 가 기준점을 운영 첫 실결제에서 열어보기 단계 운영 배포로 옮겼고(PRD N절 2026-10-11 결정), ADR-0003 이 배포 순서·이 에픽의 배포 체크리스트·대조 도구의 `--deployed-at` 을, ADR-0001·0002 가 SQL 꼴(`julianday`·`settled = 1`)을, 테스트 계획이 TC-open-to-unlock-043 과 여러 TC 관측을 바꿨다. 고친 것: context 세 파일을 새 원문으로 바꿈, TASK-8 을 payment-launch TASK-6 편집에서 이 에픽 체크리스트·지침 대조 양식으로 다시 씀, TASK-7 을 TASK-3 뒤에서 TASK-0m 바로 뒤로 옮기고 TASK-2 가 TASK-7 을 기다리게 함, TASK-6 을 새 대조 시그니처로, TASK-1 을 새 SQL 과 TC-042 관측으로, TASK-5 에 TC-043 을, TASK-0b 를 37개로, TASK-0c 에서 이미 main 에 든 `ultra.config.json` 변경을 뺌. 이전 판에서 blocked 였던 TASK-0a·0c 는 todo 로 다시 시작하고 그 사유를 각 task 3절·N절에 남겼다.
- 상류 확인 요청(엔지니어 → PO·사람). 계획은 아래를 권고대로 두고 진행하되 답이 다르면 해당 task 를 blocked 로 둔다.
  1. 배포 체크리스트와 지침 대조 기록의 경로(ADR-0003 N절 가정): `.planning/epics/open-to-unlock/deploy-checklist.md` 와 `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` 로 정했다(`context/TASK-0a.md` 4절). 이 경로가 Product `pipeline.yaml` 의 엔지니어 소스 쓰기 범위 밖이면 TASK-8 이 S4b 검증에서 막힌다. 사람이 범위 줄을 더하거나 두 파일을 직접 커밋한다.
  2. ADR 이 TASK-0a 에 맡긴 값(ADR-0001 N절의 `unlockReport` 입력 꼴·결제 확인 모듈, ADR-0002 N절의 환불 스크립트 진입점, ADR-0003 N절의 환불 정책 slug·상품 칸 이름): S4b 는 Product 를 쓰지 못해 TASK-0a PR 대응표와 `context/` 에 남긴다. 계획 세션이 확인한 값(`locale`·`productId`·`targetId`·`consent`, `@/lib/purchase` 의 `paymentAdapter`, `scripts/ops/refund.mjs`, `product_id`)은 `context/TASK-0a.md` 4절에 있다. ADR N절에 옮겨 적는 일은 PO·사람 몫이다.
  3. 환불된 구매의 기존 렌더(ADR-0001 N절 마지막 줄): `isUnlocked`·`findUnlockedPurchase` 가 `refundedAt` 이 있으면 잠근다(`apps/web/lib/__tests__/purchase.test.ts`). 환불된 구매에 본문이 나가지 않는 것으로 읽혀 PO 에게 알릴 결함은 없다. TASK-0a 가 PR 대응표에서 다시 확인한다.
  4. 환불 스크립트 종료 코드: 기존 `scripts/ops/refund.mjs` 는 0~4(3 외부 호출 실패, 4 부분 완료)이고 ADR-0002 는 0/1/2 다. TASK-0a 대응표가 대응을 정하고 TASK-5 가 따른다.
  5. device_manual TC 서명 시점(테스트 계획 N절 6): TC-open-to-unlock-028·029·030 은 열어보기 단계 운영 배포 뒤, 032·034 는 그 뒤 한 달, 039 는 지침 대조 기록 확정 뒤라 S5 출구와 때가 어긋날 수 있다. PO 가 S5 에서 면제(WVR)나 서명 시점을 정한다.
  6. Product `pipeline.yaml` 의 QA 쓰기 범위가 `dart_test.yaml`·`flutter_test_config.dart` 를 담는다(테스트 계획 N절 7). TASK-0d 는 `test/acceptance/**`·`integration_test/acceptance/**` 안에서만 쓴다. 범위 줄은 사람이 고친다.
- 닫힌 확인(2026-10-11): 접근 규칙은 지금처럼 둔다(ADR-0001 2절). 운영 저장소는 D1·파일 두 구현과 `sqliteD1()` 이고 pg-mem 을 쓰지 않는다. 결제 확인은 `settled = 1` 과 `paid_at` 이다(ADR-0003 2절).
- 운영 위험(PRD N절, task 없음): 배포 전 실구매는 열기 전 안내와 목차 없이 본문을 받았고 배포 순서 4 가 열람 시각을 D 로 채워 그 뒤 문의는 "열람함" 으로 거절된다(Q-open-to-unlock-18 답). 이 구매자에 대한 청약철회 제한이 고지 요건을 갖추는지는 지침 대조(TASK-8 양식)에서 운영자가 함께 본다.
- TASK-0c 를 둔 이유: 대상 저장소에 CI 가 이미 있어 sdlc-plan 처리 절차 3의 "CI 가 없을 때만" 조건은 아니다. 승인된 ADR-0003 7절이 job 구성(CIC-0001·CIC-0002)과 인수 테스트 제외를 바꾸라고 정했고, 지금 CI `test` 체크가 인수 테스트까지 돌아 TASK-0b 의 red 가 진입 웨이브를 막으므로(plan-infra-05) 인프라 task 로 둔다. `ultra.config.json` 게이트는 이미 ADR 명령과 같아 V2 가 같음만 본다.
- TASK-0b 가 TASK-0c·0d 에 의존하는 이유: TASK-0c 가 머지되기 전에 red 인수 테스트를 올리면 지금 필수 `test` 체크가 red 가 된다. TASK-0d 는 TASK-0b 가 쓸 공통 픽스처를 둔다.
- 개발 의존성(`jsdom`·`@testing-library/react`·`@testing-library/dom`·`server-only`)은 `ultra.config.json` deny 예시 "package.json 의존성 추가" 에 걸려 TASK-0a 에서 사람 승인을 받는다.
- 다른 에픽 파일: TASK-5 는 payment-launch TASK-4 가 만든 `scripts/ops/refund*.mjs` 를 고친다(ADR-0003 2절이 이 에픽 task 에 맡긴 일). payment-launch TASK-6 체크리스트는 고치지 않는다(ADR-0003 2절).
- S4b 워커는 Product 를 읽지 못해 설계 원문을 `context/` 세 파일에 옮겼다. 원문과 다르면 원문이 이긴다.
