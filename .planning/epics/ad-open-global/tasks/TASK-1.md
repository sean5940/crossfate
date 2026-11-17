<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: ad-open-global
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-ad-open-global-002, REQ-ad-open-global-007]
tested-by: [TC-ad-open-global-010]
decided-by: [ADR-0037]
input-docs:
  - .planning/epics/ad-open-global/brief.md
  - .planning/epics/ad-open-global/context/TASK-1.md
  - .planning/epics/ad-open-global/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 광고 열기 서버(이관 세 표·D1/파일 저장소의 확정 batch·SSV 서명 확인과 키 출처·SSV 처리기와 라우트·보관 지우기)를 만들어 서명이 맞는 콜백만 열기 기록과 날짜·상품·언어별 건수를 늘리게 한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-ad-open-global-002(서버가 SSV 콜백을 확인했을 때만 연다), REQ-ad-open-global-007(서버 보상 건수를 식별 값 없이 센다). ADR-0037 2.3·2.5(SSV 처리기와 키 출처)·2.11(이관). 원문 사본은 `context/TASK-1.md`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 광고 모드에서 Google 서버가 서명된 SSV 콜백을 `GET /api/ad-unlock/ssv` 로 보내면 서버가 서명을 확인하고 그 요청의 브라우저에 30일 열기 기록을, 그날·상품·언어 건수에 1 을 더한다. 위조·재전송·늦은 콜백은 아무것도 늘리지 않는다. 화면은 이 task 에서 바뀌지 않는다(TASK-3).

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 이관 `apps/web/migrations/0011_ad_unlock.sql`(ADR 2.3 표 셋과 색인 둘. 번호가 겹치면 머지 때 다시 매긴다).
  - `apps/web/server/ad-unlock/d1-store.ts`(2.3 SQL 이 여기에만, `grant` 는 `db.batch` 한 번과 다시 읽기), `file-store.ts`(판정이 메모리·D1 저장소와 같다. 건수 표는 요청·열기 기록과 다른 파일에 둔다, `context/TASK-1.md` 4절 S4a 주), `store.ts` 의 `getAdUnlockStore`(TASK-0a 스텁을 `store()` 가 고른 D1·파일 구현 위로 바꾼다).
  - `apps/web/server/ad-unlock/ssv.ts`: `parseSsvQuery`·`derToP1363`·`verifySsvCallback`·`createFetchSsvKeySource`(24시간 보관, 모르는 `key_id` 면 60초에 한 번까지 새로 받음).
  - `apps/web/server/ad-unlock/handlers.ts` 의 `handleSsvCallback`(2.5 네 단계, 확정 뒤 만료 열기 행·240일 지난 건수 행 지우기). `apps/web/app/api/ad-unlock/ssv/route.ts` 는 TASK-0a 가 감싸 둔 그대로 처리기만 채운다.
  - 비인수 시험 `apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts` 에 `ad unlock der to p1363` 를 더하고, 서버 판정 시험 `apps/web/server/ad-unlock/__tests__/ssv-grant.test.ts` 를 새로 둔다(V2).
  - 시험 대역 `apps/web/test-support/ad-unlock.ts` 의 `createTestSsvSigner` 는 실제 Google 꼴과 맞추려고 고쳐야 할 때만 고친다(쿼리 꼴은 `context/TASK-0a.md` 4절 S4a 주).
- 명시적 제외 (non-goals): `handleAdRequest`·`handleAdRequestStatus`·메모리 저장소(TASK-0a 가 채웠다. 판정이 어긋나는 결함을 찾으면 고치되 PR 본문에 적는다), 결과·궁합·결제 화면과 `page-state.ts`(TASK-3), 브라우저 흐름·컴포넌트·이벤트(TASK-2), 인수 시험 경로(QA 소유), 운영 D1 이관 적용·SSV 주소 등록·스위치(운영자, ADR 2.11), `ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 이관 0001~0010 과 `sqliteD1()` 의 적용 순서, 기존 `Store`·`PurchaseStore`·`ReactionStore`·`DrawStore` 인터페이스, 구매 표와 포트원 결제 코드(이 task 는 읽지도 쓰지도 않는다), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: TASK-0a 확인 기록(`impl/TASK-0a.md`) (가) Google SSV 꼴, (차) 파일 저장소 디렉터리와 `store()` 꼴. 실제 Google 키 목록·콜백은 시험에서 쓰지 않는다(시험은 `createTestSsvSigner`).

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/ad-open-global/task1-reward-counts.test.ts` 에서 TC-ad-open-global-010 이 `(d1)`·`(file)` 모두 통과하고 건너뜀이 0 이다.
- [ ] V2 [unit]: `corepack pnpm test apps/web/server/ad-unlock` 에서 `ad unlock der to p1363` 과 `ssv-grant.test.ts` 가 통과하고 건너뜀이 0 이다. `ssv-grant.test.ts` 는 `createD1AdUnlockStore(sqliteD1())`·`createFileAdUnlockStore(임시 디렉터리)` 마다 `handleAdRequest` 로 만든 요청에 대해 (가) 틀린 서명 403 `bad_signature` 이고 행 0, (나) 맞는 서명 200 `granted` 이고 열기 행 1·건수 1, (다) 같은 쿼리 재전송·같은 `transaction_id` 다른 요청·61분 뒤 콜백·요청 ID 꼴이 아닌 `custom_data` 가 모두 200 `ignored` 이고 건수 합이 1 그대로, (라) `grant` 가 throw 하면 500 `store_failed` 를 단언한다(TC-ad-open-global-003 의 서버 단계와 같은 판정).
- [ ] V3 [static]: `rg -n "\.(prepare|batch|exec)\(" apps/web/server/ad-unlock --glob '!**/__tests__/**'` 가 `d1-store.ts` 밖에서 0줄이다(SQL 은 D1 구현에만). 이관 파일의 `ad_reward_counts` 표 칸이 `kst_day`·`product`·`locale`·`reward_count` 넷이다(TC-010 (4) 의 `PRAGMA table_info` 가 같은 것을 본다).
- [ ] V4: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `git diff --stat epic/ad-open-global -- 'apps/web/app/[locale]' apps/web/components` 출력이 비어 있다(화면을 건드리지 않는다).

## N. Notes

- stack_references: `~/.ai-config/references/infra/cloudflare-workers.md`
- 이 task 의 인수 TC 가 하나(TC-010)뿐인 까닭: 서명 판정 TC-003 은 상세 본문이 페이지 렌더에만 실리는지까지 보아 화면 task(TASK-3)의 `tested-by` 에 있다. 이 task 는 V2 비인수 시험으로 같은 서버 판정을 먼저 본다(`plan-qa-07`: TC 본문이 뒤 task 의 화면을 단언하면 그 TC 는 뒤 task 에 둔다).
- 남은 위험: 웹 보상형 SSV 의 실제 서명 꼴·키 목록이 AdMob 과 다르면 운영에서 맞는 콜백이 403 이다(ADR Risks). 시험으로는 잡히지 않고 스위치를 켜기 전 운영 점검(ADR 2.11)이 건수 1 증가로 본다.
- 이관 번호 `0011` 이 다른 에픽과 겹치면 머지 때 다시 매긴다(ADR Risks).
