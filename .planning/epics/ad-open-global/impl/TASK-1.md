<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: ad-open-global
task-id: TASK-1
input-docs:
  - .planning/epics/ad-open-global/brief.md
  - .planning/epics/ad-open-global/tasks/TASK-1.md
  - .planning/epics/ad-open-global/context/TASK-1.md
  - .planning/epics/ad-open-global/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 광고 열기 서버(이관 세 표·D1/파일 저장소의 확정 batch·SSV 서명 확인과 키 출처·SSV 처리기와 라우트·보관 지우기)를 만들어 서명이 맞는 콜백만 열기 기록과 날짜·상품·언어별 건수를 늘리게 한다

## 판정 요약

- 만드는 것: 이관 `0011_ad_unlock.sql`(표 셋·색인 둘), D1·파일 `AdUnlockStore` 와 `getAdUnlockStore`(D1 바인딩이 있으면 D1, 없으면 파일), SSV 서명 확인(`parseSsvQuery`·`derToP1363`·`verifySsvCallback`·`createFetchSsvKeySource`), `handleSsvCallback`(400·403·200 `ignored`/`granted`·500 과 확정 뒤 지우기). 화면 파일은 바뀌지 않는다.
- 지금 판정할 것(task V·ADR 원문과 다르게 가거나 원문이 비어 내가 고른 곳):
  1. D1 SQL 자리표시는 ADR 2.3 의 `?1`~`?7` 이 아니라 익명 `?` 로 쓴다(ADR 2.3 원문 위치). 로컬 Node 22.19 의 `node:sqlite` 가 `?NNN` 을 묶지 못해 V2 가 `createD1AdUnlockStore(sqliteD1())` 로 직접 돌 때 터진다(`apps/web/server/omikuji/d1-draw-store.ts` 머리 주석, `integration_test/acceptance/open-to-unlock/support/sqlite.ts` 머리 주석). 문장 셋은 문장마다 바인딩이 따로라 익명 `?` 로도 의미가 같다. D1 실제 환경에서도 같게 돈다.
  2. 파일 저장소는 파일 둘이다. `ad-unlocks.json`(요청 행·열기 행)과 `ad-reward-counts.json`(건수 행만). 판정과 쓰기는 동기 `node:fs` 한 덩어리라 사이에 `await` 가 없고 `exclusive`(`apps/web/lib/db/file.ts:101`)는 쓰지 않는다(그 잠금은 `store.json` 용이다). 한 요청 안에서 쓰기 순서는 요청·열기 파일 먼저, 건수 파일 나중이다(중간에 죽으면 건수가 하나 모자라는 쪽이라 이중 집계가 없다).
  3. batch 를 넷으로 나눈다(지시는 2~3 권장). 이유는 3절 머리에 있다.
  4. `verifier-keys.json` 의 JSON 꼴(`{ "keys": [{ "keyId": 숫자, "pem": "...", "base64": "..." }] }`)은 확인하지 못한 가정이다(TASK-0a (가) 확인 못함). `base64` 가 문자열이면 그것을, 없으면 `pem` 에서 머리·꼬리 줄을 떼어 `spkiBase64` 로 쓴다. 틀리면 운영에서 맞는 콜백이 403 이고 스위치 전 점검(ADR 2.11)이 잡는다.
  5. 키 목록을 받지 못해 서명을 가릴 수 없을 때(캐시도 없음)는 403 이 아니라 500 `store_failed` 다. ADR 2.5 는 이 경우를 적지 않았고 `SsvResponse` 코드 집합에 새 값을 더하지 않으려는 선택이다. 403 이면 맞는 콜백을 위조로 버리고 500 이면 Google 재시도에 맡긴다.
  6. `createTestSsvSigner` 는 고치지 않는다. 쿼리 꼴(`ad_network`·`ad_unit`·`custom_data`·`reward_amount`·`reward_item`·`timestamp`·`transaction_id` 뒤 `&signature=…&key_id=…`)은 AdMob SSV 꼴이고 `parseSsvQuery` 가 그대로 받는다. 파서는 서명된 앞부분에서만 값을 읽고 뒷부분은 `signature`·`key_id` 둘이 이 차례로 올 때만 받는다(서명 뒤에 붙인 값으로 `custom_data` 를 덮지 못하게).
  7. 고정 시험 둘(`apps/web/lib/__tests__/sqliteD1UpTo.test.ts`·`apps/web/server/purchases/__tests__/consent-record.test.ts`)은 `sqliteD1UpTo(4)`·`(5)` 로 고정돼 0011 이 구매 표를 건드리지 않으므로 고치지 않는다.
- 남은 위험: 웹 보상형 SSV 서명 꼴·키 목록 꼴이 AdMob 과 다르면 운영에서 맞는 콜백이 403 이다(시험으로 못 잡음). 이관 번호 0011 이 머지 때 겹칠 수 있다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 웹 보상형 SSV 의 서명 꼴과 `verifier-keys.json` JSON 꼴이 AdMob 과 같은지 확인하지 못했다(TASK-0a (가) 확인 못함) | 스위치를 켜기 전 운영 점검(ADR-0037 2.11, 건수 1 증가로 확인) | 네트워크 권한이 있는 세션에서 Ad Manager 도움말과 키 목록 응답을 보고 다르면 `ssv.ts` 파서와 `createTestSsvSigner` 를 같은 꼴로 맞춘다 |
| 콜백의 `ad_unit` 을 우리 광고 단위와 대조하지 않는다. SSV 키는 모든 게시자가 같은 목록을 쓰므로 다른 게시자 광고 단위의 서명된 콜백에 우리 요청 ID 를 `custom_data` 로 넣어 보내면 서명이 맞아 열리고 건수가 는다(리뷰 지적). ADR-0037 2.5 에 이 단계가 없다 | 사람 판단(ADR 보강 여부) | 넣기로 하면 `handleSsvCallback` 3단계에서 `adUnit` 이 운영 광고 단위와 다를 때 200 `ignored` 로 돌린다. 웹 보상형 콜백의 `ad_unit` 값 꼴(숫자 ID 인지 경로인지)을 먼저 확인해야 해서 이 PR 에서는 넣지 않았다 |
| workerd 프리뷰(`cf:preview`)에서 SSV 라우트를 거친 서명 대상(쿼리 원문)이 바뀌지 않는지 보지 않았다. 연기 테스트 스크립트는 광고 열기 경로를 돌지 않고 스위치도 꺼져 있다 | 스위치를 켜기 전 운영 점검 | 바뀌면 운영에서 맞는 콜백이 모두 403 으로 드러난다 |

## 1. 가정·전제

- A1: 새 화면을 띄우지 않는 서버 task 라 컨테이너 대안 검토와 디자인 명세 표는 없다. 결함 수정 task 도 아니다. `apps/web/app/[locale]`·`apps/web/components`·`test-support/ad-unlock.ts`·인수 시험 경로는 건드리지 않는다.
- A2: 메모리 저장소(`memory-store.ts`)가 `grant` 판정의 기준이다. 순서는 행 없음 → 이미 확정 `duplicate` → 60분 창 지남 `expired_request` → 같은 `transactionId` 를 쓴 다른 요청 `duplicate` → 확정이다. 경계는 모두 「미만」이다(정확히 60분은 유효). D1·파일이 이것과 같은 결과를 낸다. 어긋남을 찾으면 메모리 쪽이 틀린 것인지 먼저 보고 고치면 PR 본문에 적는다.
- A3: 시각은 인자(`now`)로만 받고 신규 코드에서 `new Date()` 를 부르지 않는다. 아이디·`grantId` 는 Web Crypto(`crypto.randomUUID`)로만 만든다(`AGENTS.md` Worker 경로 규칙).
- A4: SQL 은 `d1-store.ts` 에만 둔다. 다른 비시험 파일에는 `.prepare(`·`.batch(`·`.exec(` 낱말이 없어야 한다(V3). 정규식 `.exec(` 도 같은 패턴에 걸리므로 `ssv.ts`·`handlers.ts` 는 `.test(`·`.match(` 만 쓴다.
- A5: 건수 행은 개인을 알아볼 칸이 없다. 건수 파일에 결과 ID·토큰·요청 ID 를 쓰지 않는다(TC-010).
- A6: 이관은 표 추가뿐이라 되돌릴 수 있다. 운영 D1 적용·SSV 주소 등록·스위치는 운영자 몫이다(ADR 2.11). 이 task 는 `sqliteD1()` 이 0011 을 적용하는지까지만 본다.
- A7: 키 출처의 24시간·60초는 시계 `Clock`(`apps/web/server/time.ts`)으로 센다. 시험은 가짜 `fetch`·가짜 시계를 넘긴다. 실제 Google 키 목록·콜백은 시험에서 쓰지 않는다.

## 2. 영향 파일

실재 확인: 수정 파일은 Read 로 열어 봤고 신규 파일의 부모 디렉터리(`apps/web/migrations/`, `apps/web/server/ad-unlock/__tests__/`)는 있다. 입력 사본에 trace·seed 가 없어 출처에 `trace`·`seed` 는 없다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/migrations/0011_ad_unlock.sql` | 신규 | ADR 2.3 표 셋(`ad_unlock_requests`·`ad_unlocks`·`ad_reward_counts`)과 색인 둘. 마지막 번호가 `0010_omikuji_draws.sql` 이다 | read |
| `apps/web/server/ad-unlock/d1-store.ts` | 수정 | 스텁(throw)을 `createD1AdUnlockStore` 실제 구현으로. 2.3 SQL 은 여기에만, `grant` 는 `db.batch` 한 번과 다시 읽기 | read |
| `apps/web/server/ad-unlock/file-store.ts` | 수정 | 스텁을 `createFileAdUnlockStore` 실제 구현으로(파일 둘, 동기 `node:fs`) | read |
| `apps/web/server/ad-unlock/store.ts` | 수정 | `getAdUnlockStore` 를 메모리 싱글턴에서 `d1Binding()`·`DATA_DIR` 로 고르는 꼴로(`getDrawStore` 와 같다). 메모리 저장소 import 를 걷어 낸다 | read |
| `apps/web/server/ad-unlock/ssv.ts` | 수정 | `parseSsvQuery`·`derToP1363`·`verifySsvCallback`·`createFetchSsvKeySource` 스텁을 실제로 | read |
| `apps/web/server/ad-unlock/handlers.ts` | 수정 | `handleSsvCallback` 스텁을 2.5 네 단계와 보관 지우기로. 기본 키 출처는 모듈 단일 인스턴스 | read |
| `apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts` | 수정 | `ad unlock der to p1363` 를 더한다(V2) | read |
| `apps/web/server/ad-unlock/__tests__/ad-unlock-store.test.ts` | 신규 | 메모리·D1·파일이 같은 입력에 같은 결과를 내는지 보는 공용 판정 시험과 이관 시험 | read |
| `apps/web/server/ad-unlock/__tests__/get-ad-unlock-store.test.ts` | 신규 | `getAdUnlockStore` 가 D1 바인딩 유무로 구현을 고르는지 | read |
| `apps/web/server/ad-unlock/__tests__/ssv.test.ts` | 신규 | `parseSsvQuery`·`verifySsvCallback`·`createFetchSsvKeySource` 단위 시험 | read |
| `apps/web/server/ad-unlock/__tests__/ssv-grant.test.ts` | 신규 | V2 서버 판정 시험(D1·파일, `handleAdRequest` 로 만든 요청에 `handleSsvCallback`) | read |
| `apps/web/lib/__tests__/sqliteD1UpTo.test.ts` | 확인만(수정 없음) | `sqliteD1UpTo(4)`·`(5)` 로 고정돼 0011 과 무관. 새 번호 기준에 맞는지 확인했다 | read |
| `apps/web/server/purchases/__tests__/consent-record.test.ts` | 확인만(수정 없음) | 같은 이유로 `sqliteD1UpTo(4)`·`(5)` 고정 | read |

**손대지 말 것**: `apps/web/server/ad-unlock/memory-store.ts`·`mode.ts`·`slot.ts`·`token.ts`·`page-state.ts`(TASK-0a·3), `handleAdRequest`·`handleAdRequestStatus`(판정 어긋남을 찾으면 고치되 PR 본문에 적는다), `apps/web/app/api/ad-unlock/ssv/route.ts`(처리기만 채우므로 그대로), `apps/web/test-support/ad-unlock.ts`(판정 6), `apps/web/lib/__tests__/sqliteD1.ts`(0011 을 이름순으로 자동 적용), 기존 이관 0001~0010, 구매 표·포트원 결제 코드, `apps/web/app/[locale]`·`apps/web/components`, `integration_test/acceptance/ad-open-global/`(QA 소유, 읽기만), `ultra.config.json`.

## 3. Commit 로드맵

넷으로 나눈 이유: 지시한 두 덩어리(저장소 전부 / SSV 전부)는 각각 파일 5개 또는 200줄을 넘는다(D1 구현과 파일 구현이 각 100줄 안팎이고 `ssv.ts` 가 170줄 안팎이다). 책임 경계로 자르면 이관·D1 / 파일·고르기 / 서명 확인 / 처리기 넷이다. 앞 둘은 서로 의존하지 않고 SSV 서명 확인은 저장소 없이 시험된다. V1(인수 TC-010)은 넷이 다 있어야 통과하므로 batch 4 에서 본다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 이관 0011 과 D1 저장소 | `apps/web/migrations/0011_ad_unlock.sql`, `apps/web/server/ad-unlock/d1-store.ts`, `apps/web/server/ad-unlock/__tests__/ad-unlock-store.test.ts`(신규, 공용 판정 시험을 메모리·D1 로 돌린다) | 결함 종류: 경계값(60분)·판정 순서(`grant` 다섯 결과)·null 빈값(`granted_at` 미확정). 시험 `ad-unlock-store.test.ts`. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/ad-open-global --only apps/web/server/ad-unlock/__tests__/ad-unlock-store.test.ts` |
| 2 | 파일 저장소와 `getAdUnlockStore` | `apps/web/server/ad-unlock/file-store.ts`, `apps/web/server/ad-unlock/store.ts`, `apps/web/server/ad-unlock/__tests__/ad-unlock-store.test.ts`(수정, 파일을 세 번째 구현으로 더하고 건수 파일 분리 단언), `apps/web/server/ad-unlock/__tests__/get-ad-unlock-store.test.ts`(신규) | 결함 종류: 판정 순서·null 빈값(파일 없음·깨짐). 시험 위 두 파일. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/ad-open-global --only apps/web/server/ad-unlock/__tests__/ad-unlock-store.test.ts --only apps/web/server/ad-unlock/__tests__/get-ad-unlock-store.test.ts` |
| 3 | SSV 서명 확인과 키 출처 | `apps/web/server/ad-unlock/ssv.ts`, `apps/web/server/ad-unlock/__tests__/ssv.test.ts`(신규), `apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts`(수정, `ad unlock der to p1363`) | 결함 종류: 단위 변환(DER → P1363)·경계값(24시간·60초·DER 길이)·null 빈값(칸 빠진 쿼리). 시험 `ssv.test.ts`·`ad-unlock.test.ts`. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/ad-open-global --only apps/web/server/ad-unlock/__tests__/ssv.test.ts --only apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts` |
| 4 | SSV 처리기와 보관 지우기 | `apps/web/server/ad-unlock/handlers.ts`, `apps/web/server/ad-unlock/__tests__/ssv-grant.test.ts`(신규) | 결함 종류: 판정 순서(400 → 403 → ignored → grant)·경계값(240일)·null 빈값. 시험 `ssv-grant.test.ts`. 중간 확인은 `--only apps/web/server/ad-unlock/__tests__/ssv-grant.test.ts` 를 붙인 같은 래퍼. 마감은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/ad-open-global`(`--only` 없이) 와 인수 시험 `corepack pnpm test integration_test/acceptance/ad-open-global/task1-reward-counts.test.ts`(래퍼는 인수 경로를 제외하므로 따로 돌린다) |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 4 | integration | `task1-reward-counts.test.ts` 를 그대로 돌려(고치지 않음) `(d1)`·`(file)` 두 건이 통과하고 skip 0. d1 은 `createRecordingD1` 위 `createD1AdUnlockStore`, 파일은 임시 디렉터리 위 `createFileAdUnlockStore`. 열기는 `handleAdRequest` → `handleSsvCallback`(서명 쿼리)로 실제 처리기를 거친다. 건수 (1)(2)(3)과 `PRAGMA table_info` 칸 차례, 건수 파일에 식별 값 없음을 본다 | V1 [integration]: `corepack pnpm test integration_test/acceptance/ad-open-global/task1-reward-counts.test.ts` 에서 TC-ad-open-global-010 이 `(d1)`·`(file)` 모두 통과하고 건너뜀이 0 이다. |
| V2 | 1, 2, 3, 4 | unit | `corepack pnpm test apps/web/server/ad-unlock` 가 skip 0 으로 통과. `ad unlock der to p1363`(batch 3)와 `ssv-grant.test.ts`(batch 4, 시나리오 (가)~(라) 와 추가 단언은 N절)가 핵심이고 batch 1·2 의 `ad-unlock-store.test.ts` 가 같은 `grant` 판정을 저장소 층에서 먼저 받친다. (가) 는 `grant` 호출 0 도 센다 | V2 [unit]: `corepack pnpm test apps/web/server/ad-unlock` 에서 `ad unlock der to p1363` 과 `ssv-grant.test.ts` 가 통과하고 건너뜀이 0 이다. `ssv-grant.test.ts` 는 `createD1AdUnlockStore(sqliteD1())`·`createFileAdUnlockStore(임시 디렉터리)` 마다 `handleAdRequest` 로 만든 요청에 대해 (가) 틀린 서명 403 `bad_signature` 이고 행 0, (나) 맞는 서명 200 `granted` 이고 열기 행 1·건수 1, (다) 같은 쿼리 재전송·같은 `transaction_id` 다른 요청·61분 뒤 콜백·요청 ID 꼴이 아닌 `custom_data` 가 모두 200 `ignored` 이고 건수 합이 1 그대로, (라) `grant` 가 throw 하면 500 `store_failed` 를 단언한다(TC-ad-open-global-003 의 서버 단계와 같은 판정). |
| V3 | 4 | static | `rg -n "\.(prepare\|batch\|exec)\(" apps/web/server/ad-unlock --glob '!**/__tests__/**'` 출력이 `d1-store.ts` 줄뿐이다(batch 마다 한 번, 마감 때 최종). 신규 파일 `ssv.ts`·`file-store.ts`·`handlers.ts` 에 `.exec(` 정규식 호출이 없는지가 걸린다 | V3 [static]: `rg -n "\.(prepare\|batch\|exec)\(" apps/web/server/ad-unlock --glob '!**/__tests__/**'` 가 `d1-store.ts` 밖에서 0줄이다(SQL 은 D1 구현에만). 이관 파일의 `ad_reward_counts` 표 칸이 `kst_day`·`product`·`locale`·`reward_count` 넷이다(TC-010 (4) 의 `PRAGMA table_info` 가 같은 것을 본다). |
| V3 | 1 | unit | 이관 칸 쪽: `ad-unlock-store.test.ts` 에서 `sqliteD1UpTo(10)` 에는 세 표가 없고 `sqliteD1()` 에는 있으며 `ad_reward_counts` 칸이 `AD_REWARD_COUNT_COLUMNS` 와 차례까지 같다(`tableColumns`, `d1-draw-store.test.ts:119` 꼴). 표 셋 칸 목록이 ADR 2.3 과 같다 | V3 중 「이관 파일의 `ad_reward_counts` 표 칸이 `kst_day`·`product`·`locale`·`reward_count` 넷이다」. |
| V4 | 4 | static | 마감 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/ad-open-global`(`--only` 없이)이 install·test(인수 제외)·typecheck·lint·build 다섯 명령 green. `git diff --stat epic/ad-open-global -- 'apps/web/app/[locale]' apps/web/components` 출력이 비어 있다 | V4: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `git diff --stat epic/ad-open-global -- 'apps/web/app/[locale]' apps/web/components` 출력이 비어 있다(화면을 건드리지 않는다). |

## 5. 리스크·트레이드오프

- 리스크 1: 세 구현의 `grant` 판정이 갈린다. 대응: `ad-unlock-store.test.ts` 가 같은 입력 열을 메모리·D1·파일에 흘려 결과·행·건수를 `toEqual` 로 견준다(메모리가 기준, A2). 경계(정확히 60분 유효·60분 1ms 만료·`expiresAt == now` 없음·purge `<`)를 각각 한 쌍으로 본다.
- 리스크 2: D1 `update or ignore` 가 `transaction_id` 유일 제약으로 무시된 경우와 이미 확정·창 지남을 다시 읽기로 가려야 한다. 대응: 다시 읽기 분기를 `grant_id` 가 이번 값 → `granted`, `granted_at` 있음 → `duplicate`, `created_at` 이 창 밖 → `expired_request`, 그 밖(미확정·창 안) → `duplicate` 순서로 둔다. 마지막 분기가 `transaction_id` 충돌이다. 시험이 이 분기를 따로 만든다(같은 `transaction_id` 로 두 번째 요청 → 행 `granted_at` 이 null 로 남고 건수 1).
- 리스크 3: 비시험 코드의 `.exec(`·`.prepare(` 가 V3 를 깬다. 대응: A4. batch 마다 `rg` 한 줄로 확인한다.
- 리스크 4: `store.ts` 가 `@/lib/db`(→ `@opennextjs/cloudflare`)를 값으로 import 한다. 앞 에픽 `draw-store.ts` 와 같은 꼴이고 `handlers.ts` 가 이미 `@/lib/db` 를 불러온다. 클라이언트는 `store.ts` 를 타입으로만 import 한다(`components/ad-unlock/unlock-client.ts`)라 번들에 들지 않는다. `memory-store.ts` 와 `store.ts` 가 서로 import 하는 순환은 상수를 함수 본문에서만 읽어 지킨다. `d1-store.ts`·`file-store.ts` 도 같다.
- 리스크 5: `getAdUnlockStore` 가 이제 파일 저장소(`.data/`)로 갈 수 있다. 기본 인자로 부르는 곳은 처리기 기본 deps 와 `seedAdUnlockForTest` 뿐이고 시험은 모두 `store` 를 넘긴다(Grep 확인: `seedAdUnlockForTest` 호출 1곳, 저장소를 넘김). `.data/ad-*.json` 은 `.data/` 규칙대로 커밋하지 않는다.
- 리스크 6: `request.url` 은 런타임이 정규화한 주소라 서명 대상이 바뀌면(예: `'` 가 `%27`) 맞는 서명이 틀리게 나온다. 대응: 첫 `?` 뒤를 글자 그대로 자르고 `URL.searchParams` 로 다시 만들지 않는다. AdMob 값은 16진·숫자·`/` 뿐이다(운영 점검이 본다).
- 리스크 7: 모든 콜백에서 키 목록 `fetch` 가 불리면 요청이 쏠린다. 대응: 기본 키 출처를 모듈 단일 인스턴스로 두어 24시간 캐시를 공유하고 모르는 `key_id` 는 60초에 한 번만 새로 받으며 동시 호출은 진행 중인 요청 하나를 같이 기다린다.
- 공용 심볼 fan-in: 수정하는 export 는 `getAdUnlockStore`(호출처 Grep: `handlers.ts` 2곳, `test-support/ad-unlock.ts` 1곳과 시험 파일, 5곳 이하라 batch 분할·호환 전략 불필요. 시그니처는 그대로). 나머지는 스텁을 채우는 것이라 시그니처가 같다. graphify skip 사유: 이 worktree 에서 graphify MCP 를 쓰지 않도록 지시받았고(hook 차단) 변경이 기존 export 시그니처를 바꾸지 않는다. 대조군은 Grep 으로 같은 심볼을 찾아 호출처가 0 이 아님을 확인했다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3(이관 칸) 충족 · unit apps/web/server/ad-unlock/__tests__/ad-unlock-store.test.ts (`GATE_PARTIAL_RESULT=green`, 35건 통과 skip 0). `sqliteD1UpTo(10)` 에 표 셋 없음, `sqliteD1()` 의 `ad_reward_counts` 칸이 `AD_REWARD_COUNT_COLUMNS` 와 차례까지 같음. V2 는 batch 1 몫인 저장소 층 판정(`grant` 다섯 결과)을 같은 파일이 먼저 받침, V2 전체 충족은 batch 4. V1·V4 는 batch 4 몫. 전체 게이트 `GATE_VERIFY_RESULT=green checks=5`. V3 정적 확인: `.prepare(`·`.batch(`·`.exec(` 가 비시험 파일에서 `d1-store.ts` 에만 있음 | skip: 이 batch 는 스텁 `createD1AdUnlockStore` 의 본문을 채울 뿐 export 시그니처가 같고 호출처가 없다(`getAdUnlockStore` 는 아직 메모리 저장소를 냄). 이 worktree 에서 graphify MCP 를 쓰지 않도록 지시받음 | 판별자: `grant` 의 `julianday(created_at) >= julianday(?)` 를 `>` 로 바꿈. 결과: 「요청한 지 정확히 60분이면 확정되고 건수가 하나 는다」(D1)가 `duplicate` 를 받아 red(1건). 되돌린 뒤 green | 테스트: apps/web/server/ad-unlock/__tests__/ad-unlock-store.test.ts ← V2·V3 — 케이스 19개(메모리·D1 반복으로 35건 실행) / 경계값 7·단위 변환 1·판정 순서 6·null 빈값 5·화면 동작 0<br>테스트 이름: 제목 19개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 19개 = 케이스 19개, 모두 V·결함 종류 대응 (이관 시험 둘은 null·빈값 칸에 센다)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2(저장소 층 판정) 충족 · unit apps/web/server/ad-unlock/__tests__/ad-unlock-store.test.ts·get-ad-unlock-store.test.ts (`GATE_PARTIAL_RESULT=green`, 두 파일). 파일이 메모리·D1 과 같은 `grant` 다섯 결과·행·건수를 냄. V2 전체 충족은 batch 4. V1 은 batch 4 몫이라 지금 `corepack pnpm test integration_test/acceptance/ad-open-global/task1-reward-counts.test.ts` 는 `(d1)`·`(file)` 모두 red(「(1) 뒤 건수 행」이 빈 배열, `handleSsvCallback` 스텁이 열기 기록·건수를 안 늘림). 파일 쪽은 건수 파일이 DAY1 글이 든 파일 하나로 갈리게 쓰므로 (4) 단언 구조는 맞췄다. 전체 게이트 `GATE_VERIFY_RESULT=green checks=5`. V3 정적: 비시험 파일의 `.prepare(`·`.batch(`·`.exec(` 는 `d1-store.ts` 에만 있음(`file-store.ts`·`store.ts` 에 없음) | skip: `getAdUnlockStore` 시그니처 불변이고 내부 구현 선택만 바꿈. Grep 호출처 3곳(`handlers.ts` 2곳·`test-support/ad-unlock.ts` 1곳, 시험은 모두 `store` 를 넘김). 이 worktree 에서 graphify MCP 를 쓰지 않도록 지시받음 | 판별자: 파일 `grant` 의 창 비교 `<` 를 `<=` 로 바꿈. 결과: 「요청한 지 정확히 60분이면 확정되고 건수가 하나 는다」(파일)가 `expired_request` 를 받아 red(1건). 되돌린 뒤 green | 테스트: apps/web/server/ad-unlock/__tests__/ad-unlock-store.test.ts ← V2 — 새 제목 6개(파일 구성 6) + 기존 시나리오 19개와 비교 시험 1개를 파일에도 반복 실행 / 경계값 0(기존 경계 시나리오를 파일이 반복해 받음)·단위 변환 1(재개 읽기의 문자열 → Date 복원)·판정 순서 1(동시 확정은 하나만 granted)·null 빈값 2(파일 없음·JSON 깨짐)·화면 동작 0. 나머지 둘은 건수 파일 분리·임시 파일 없음(저장 형태, V2 저장소 층 판정)<br>테스트: apps/web/server/ad-unlock/__tests__/get-ad-unlock-store.test.ts ← V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(D1 바인딩 null 이면 파일)·화면 동작 0. 나머지 둘은 D1 선택·인스턴스 재사용(구현 선택 분기)<br>테스트 이름: 새로 더한 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V2 저장소 층과 대응. 「저장소를 다시 열어도 ...」 는 문자열로 저장한 시각이 Date 로 복원되는지를 지키므로 남김<br>모킹: `@/lib/db` ← getAdUnlockStore 의 D1 선택, `@/lib/db/file` ← 파일 디렉터리 선택(서로 다른 관측점이고 2개라 상한 안)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2(서명 확인 층) 충족 · unit apps/web/server/ad-unlock/__tests__/ssv.test.ts·ad-unlock.test.ts (`GATE_PARTIAL_RESULT=green`, 두 파일). `ad unlock der to p1363` 통과(node:crypto DER 서명 200개를 변환해 `ieee-p1363` 확인). V2 전체 충족은 batch 4(`ssv-grant.test.ts`). V1·V4 는 batch 4 몫. 전체 게이트 `GATE_VERIFY_RESULT=green checks=5`(첫 회차는 typecheck 가 `Uint8Array<ArrayBufferLike>` 를 `BufferSource` 로 못 받아 red 였고 `base64ToBytes`·`derToP1363` 반환 형을 `Uint8Array<ArrayBuffer>` 로 좁혀 green). V3 정적: `.prepare(`·`.batch(`·`.exec(` 가 비시험 파일에서 `d1-store.ts` 에만 있음(처음엔 `ssv.ts` 머리 주석에 쓴 `.exec(` 낱말이 걸려 주석을 고침) | skip: `ssv.ts` 의 export 는 스텁 시그니처 그대로이고 `derToP1363` 반환 형만 `Uint8Array<ArrayBuffer>` 로 좁혀 호환된다. 호출처는 `handlers.ts` 의 `createFetchSsvKeySource` import 1곳과 시험뿐이다(Grep). 이 worktree 에서 graphify MCP 를 쓰지 않도록 지시받음 | 판별자: 키 캐시 만료 비교 `nowMs - cache.fetchedAtMs < KEY_CACHE_MS` 를 `<=` 로 바꿈. 결과: 「받은 지 정확히 24시간이 되면 다시 받는다」가 받기 1회로 red(1건). 되돌린 뒤 green | 테스트: apps/web/server/ad-unlock/__tests__/ssv.test.ts ← V2 — 케이스 26개 / 경계값 4(24시간 앞뒤·60초 앞뒤)·단위 변환 2(쿼리 값 풀기·키 ID 글·pem/base64)·판정 순서 9·null 빈값 11·화면 동작 0<br>테스트: apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts ← V2 — 새 케이스 13개(`ad unlock der to p1363` 포함) / 경계값 3·단위 변환 8·판정 순서 0·null 빈값 2·화면 동작 0<br>테스트 이름: 새로 더한 제목 39개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 39개 = 케이스 39개, 모두 V2 서명 확인 층과 대응. 쿼리 꼴 거절 6개와 DER 꼴 거절 10개는 서로 다른 분기라 `it.each` 로 둠<br>주석 문체: 직역·의인화·자리 0건 (ssv.ts 머리 주석의 「덮지 못한다」는 「바꿀 수 없다」로 고침) |
| 4 | V1 충족 · integration `corepack pnpm test integration_test/acceptance/ad-open-global/task1-reward-counts.test.ts`(맨 명령, 인수 시험 파일은 고치지 않음): 2건 통과(`(d1)`·`(file)`), 실패 0, 건너뜀 0. V2 충족 · unit `corepack pnpm test apps/web/server/ad-unlock`: 5파일 184건 통과, 건너뜀 0(`ad unlock der to p1363`·`ssv-grant.test.ts` 27건 포함). `ssv-grant.test.ts` 는 D1·파일마다 (가) 403 `bad_signature`·행 0·확정 호출 0, (나) 200 `granted`·열기 행 1·건수 1, (다) 재전송·같은 `transaction_id`·61분 뒤·요청 ID 꼴 아님이 모두 200 `ignored` 이고 건수 합 1 그대로, (라) `grant` throw 500 `store_failed`(D1 은 `batch` throw 도)를 단언. V3 충족 · static: `.prepare(`·`.batch(`·`.exec(` 가 `d1-store.ts` 밖의 비시험 파일에서 0줄(Grep 으로 확인, 결과 파일은 `d1-store.ts` 하나). 이관 칸 쪽은 batch 1 의 `ad-unlock-store.test.ts` 와 인수 (4) `PRAGMA table_info` 가 본다. V4 충족 · static: 마감 래퍼 `--only` 없이 `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build), `git diff --stat origin/epic/ad-open-global -- 'apps/web/app/[locale]' apps/web/components` 출력 없음. 대기 V 없음(device 행 없음) | skip: `handleSsvCallback` 은 시그니처가 스텁과 같고(`Partial<AdUnlockDeps>` 를 받아 `{ body, status }` 를 냄) 호출처는 `apps/web/app/api/ad-unlock/ssv/route.ts` 1곳과 시험·인수 시험뿐이다(Grep). 새 export 는 없다. 이 worktree 에서 graphify MCP 를 쓰지 않도록 지시받음 | 판별자: 건수 보관 기준 `AD_REWARD_COUNT_RETENTION_DAYS * MS_PER_DAY` 를 `(AD_REWARD_COUNT_RETENTION_DAYS - 1) * MS_PER_DAY` 로 바꿈. 결과: 「확정하면 만료된 열기 행과 241일 된 건수 행을 지우고 240일 된 건수 행은 남긴다」가 D1·파일 둘 다 red(2건, 240일 된 행이 지워짐). 되돌린 뒤 green | 테스트: apps/web/server/ad-unlock/__tests__/ssv-grant.test.ts ← V2 — 케이스 14개(D1·파일 반복으로 27건 실행) / 경계값 2(61분·240일)·단위 변환 0·판정 순서 9·null 빈값 3(요청 ID 꼴 아님·처음 보는 ID·빈 `transaction_id`)·화면 동작 0<br>테스트 이름: 제목 14개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 14개 = 케이스 14개, 모두 V2 (가)~(라)와 추가 단언(400·키 목록 실패·지우기)에 대응<br>주석 문체: 직역·의인화·자리 0건 |

리뷰 반영(PR 전 자가 리뷰): 차단 0. 권고 「500 두 갈래가 로그 없이 끝난다」를 받아 `handleSsvCallback` 의 키 목록 실패와 확정 실패에 서로 다른 `console.error` 한 줄을 더했다. `d1-store.ts` 머리 주석의 낡은 Node 판 번호를 고쳤다. 권고 「`ad_unit` 대조 없음」은 ADR 에 없는 단계라 미결 사안 표로 옮겼다. 고친 뒤 래퍼 `GATE_VERIFY_RESULT=green` 과 V1·V2 재실행 결과는 PR 확인 기록에 적는다.

## N. Notes

- stack_references: `~/.ai-config/references/infra/cloudflare-workers.md`

선례(읽기만): `apps/web/server/omikuji/` 의 `draw-store.ts`·`d1-draw-store.ts`·`file-draw-store.ts`. `sqliteD1()` 의 `batch` 는 문장을 차례로 돌린다.

### D1 저장소 (`d1-store.ts`) 판정

- 자리표시는 익명 `?` 다(판정 1). 문장마다 바인딩 순서는 아래 괄호와 같다.
- `createRequest`: `insert into ad_unlock_requests (request_id, browser_token, product, subject_id, locale, created_at) values (?, ?, ?, ?, ?, ?)`. 날짜는 `toISOString()`.
- `grant` 는 `db.batch` 한 번과 다시 읽기 한 번이다.
  1. `update or ignore ad_unlock_requests set granted_at = ?, grant_id = ?, transaction_id = ? where request_id = ? and granted_at is null and julianday(created_at) >= julianday(?)` (nowIso, grantId, transactionId, requestId, windowStartIso). windowStart 는 `now − AD_REQUEST_GRANT_WINDOW_MINUTES`. 같은 문자열이면 `julianday` 도 같아 정확히 60분은 유효다.
  2. `insert into ad_unlocks (browser_token, product, subject_id, unlocked_at, expires_at) select browser_token, product, subject_id, ?, ? from ad_unlock_requests where grant_id = ? on conflict (browser_token, product, subject_id) do update set unlocked_at = excluded.unlocked_at, expires_at = excluded.expires_at` (nowIso, `unlockExpiresAt(now)` ISO, grantId).
  3. `insert into ad_reward_counts (kst_day, product, locale, reward_count) select ?, product, locale, 1 from ad_unlock_requests where grant_id = ? on conflict (kst_day, product, locale) do update set reward_count = reward_count + 1` (`kstDateKey(now)`, grantId).
  4. 다시 읽기: `select granted_at, grant_id, created_at from ad_unlock_requests where request_id = ?`. 판정 순서는 리스크 2 와 같다. 1이 `transaction_id` 유일 제약으로 무시되면 `grant_id` 는 이번 값이 아니고 `granted_at` 은 null 이며 창 안이므로 마지막 분기 `duplicate` 로 떨어진다. `meta.changes` 에 기대지 않는다.
  - 2·3 은 1이 이번 `grant_id` 를 쓴 행에서만 고르므로(WHERE 있음) 재전송·위조·늦은 콜백이 열기 기록과 건수를 늘릴 길이 없다. 같은 콜백 두 번은 `grantId` 가 매번 달라 두 번 세지 않는다.
- `requestStatus`: `select browser_token, granted_at, created_at from ad_unlock_requests where request_id = ?`. 행 없음·토큰 다름 `not_found`, `granted_at` 있음 `granted`, 아니면 `created_at` 이 창 시작보다 앞이면 `expired`, 그 밖 `pending`(메모리와 같다).
- `findActiveUnlock`: `expires_at > ?`. purge 셋은 `delete … where created_at < ?` / `expires_at < ?` / `kst_day < ?` 이고 `res.meta.changes` 를 낸다. 날짜 칸은 모두 같은 길이 UTC ISO 라 글자 비교가 시각 비교와 같다(`d1-draw-store.ts` 주석).
- 목록: `listRequestRows` 는 `order by rowid`, `listUnlockRows` 는 `order by rowid`, `listRewardCounts` 는 `order by kst_day, product, locale`. 행→객체 변환에서 `reward_count` 를 `count` 로 바꾼다(객체 키 넷뿐).
- 이관 `0011_ad_unlock.sql` 은 ADR 2.3 SQL 을 칸 차례까지 그대로 옮긴다. `ad_reward_counts` 칸 차례는 `kst_day`·`product`·`locale`·`reward_count`(TC-010 (4) 가 차례까지 본다).

### 파일 저장소 (`file-store.ts`) 판정 — TC-010 S4a 주

- 디렉터리는 `createFileAdUnlockStore(dir)` 의 인자이고 운영 선택은 `DATA_DIR`(`apps/web/lib/db/file.ts:23`, `<cwd>/.data`)다. 파일 이름은 상수로 내보낸다: `AD_UNLOCK_FILE_NAME = "ad-unlocks.json"`(`{ requests, unlocks }`), `AD_REWARD_COUNT_FILE_NAME = "ad-reward-counts.json"`(`{ counts }`). `store.json`·`omikuji-draws.json` 은 건드리지 않는다.
- 인수 시험의 건수 파일 판별은 `2026-12-02`(DAY1) 글이 든 파일이다. 요청·열기 파일의 시각은 모두 UTC ISO(`2026-12-01T15:00:00.000Z`, 만료 `2026-12-31T15:00:00.000Z`)라 이 글이 나오지 않고 건수 파일만 걸린다. 그래서 건수 칸(`kstDay`·`product`·`locale`·`count`)만 건수 파일에 두고 합성 키 없이 객체 배열로 쓴다. 한 파일에 세 표를 두면 이 단언이 red 다.
- 동시성: 읽기·판정·쓰기를 `readFileSync`·`writeFileSync`·`renameSync` 한 덩어리로 끝내고 메서드 본문 안에 `await` 를 두지 않는다. 같은 프로세스의 두 `grant` 가 끼지 못한다(`Promise.all` 로 같은 요청을 두 번 확정하는 시험이 `granted` 하나·`duplicate` 하나를 본다). 임시 파일에 쓰고 `rename`. 파일이 없거나 JSON 이 깨졌으면 빈 기록으로 시작한다(`file-draw-store.ts` 와 같다). 여러 프로세스가 같은 파일을 쓰는 경우는 로컬 개발 전용이라 다루지 않는다(`lib/db/file.ts` 머리 주석과 같다).
- 메모리 저장소를 감싸는 안은 버렸다. 메모리 메서드는 `async` 라 `await` 에서 양보해 읽기와 쓰기 사이에 다른 요청이 끼어든다.
- 쓰기 순서(요청·열기 파일 먼저, 건수 파일 나중)는 판정 2 와 같다. purge·list·경계는 메모리 저장소와 같고 시험이 같은 입력으로 견준다.

### `getAdUnlockStore` (`store.ts`)

`getDrawStore` 와 같은 꼴: 모듈 `cached` 에 `const db = d1Binding(); cached = db ? createD1AdUnlockStore(db) : createFileAdUnlockStore(DATA_DIR)`. 시험(`get-ad-unlock-store.test.ts`)은 `vi.resetModules()` 뒤 `vi.mock("@/lib/db", …)` 로 `d1Binding` 을 sqlite DB 또는 null 로, `vi.mock("@/lib/db/file", …)` 로 `DATA_DIR` 을 임시 디렉터리로 바꿔 D1 이 선택될 때 `prepare` 가 불리고 null 이면 임시 디렉터리에 파일이 생기며 같은 인스턴스를 재사용하는지 본다(`.data/` 를 건드리지 않게).

### SSV (`ssv.ts`) 판정

- `parseSsvQuery(rawQuery)`: `rawQuery` 는 `?` 없는 원문이다. 첫 `&signature=` 를 찾지 못하면 null. 앞부분이 `signedContent`. 뒷부분은 `signature=<값>&key_id=<값>` 정확히 이 두 칸이 이 차례일 때만 받고 아니면 null(칸 추가·중복·차례 바뀜). 서명은 웹 안전 base64(`-`→`+`, `_`→`/`, 패딩 보충)를 `atob` 로 풀어 `Uint8Array`. 풀기 실패·빈 값이면 null. `callback` 은 `signedContent` 를 `URLSearchParams` 로 읽은 `custom_data`·`transaction_id`·`ad_unit`(없으면 null)과 뒷부분의 `key_id`.
- `derToP1363(der)`: `0x30` 길이(짧은 형식만, 서명은 72바이트 이하라 긴 형식은 거절) `0x02 r` `0x02 s`. 각 정수의 앞 `0x00` 을 떼고 32바이트로 왼쪽을 0 으로 채워 `r‖s` 64바이트. 태그·길이 불일치·뒤에 남은 바이트·정수 길이 0 또는 32 초과·음수 꼴이면 throw.
- `verifySsvCallback(rawQuery, keys)`: 파싱 null 이면 null. `keys.keys()` 에서 `keyId` 가 같은 키를 찾고 없으면 `keys.keys({ refresh: true })` 로 한 번 더 찾는다. `crypto.subtle.importKey("spki", …, { name: "ECDSA", namedCurve: "P-256" })` 와 `crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, derToP1363(signature), utf8(signedContent))`. `derToP1363` 던짐·`importKey` 던짐은 null 로 받는다. 키 목록을 받는 쪽 throw 는 그대로 올린다(핸들러가 500 으로 받는다, 판정 5).
- `createFetchSsvKeySource({ fetchImpl, clock })`: 모듈 밖에서 부를 때마다 새 인스턴스다(상태는 클로저). 캐시가 24시간 미만이면 그대로 낸다. `refresh: true` 는 마지막 시도 후 60초가 안 지났고 캐시(낡은 것 포함)가 있으면 캐시를 낸다. 그 밖은 `fetchImpl(SSV_VERIFIER_KEYS_URL)` 한 번(진행 중이면 같이 기다린다). 실패(`!ok`·JSON 꼴 틀림·빈 목록)면 낡은 캐시가 있으면 로그 한 줄 뒤 그것을, 없으면 던진다. 시도 시각은 성공·실패 모두 적어 60초 제한이 실패 뒤에도 걸린다.

### SSV 처리기 (`handlers.ts` `handleSsvCallback`) 판정

1. 쿼리 원문 = `request.url` 에서 첫 `?` 뒤(`#` 앞)를 글자 그대로. `parseSsvQuery` 가 null 이면 400 `invalid_input`(저장소·키 출처를 만들지도 않는다).
2. `verifySsvCallback(rawQuery, deps.keys ?? 모듈 기본 키 출처)`. null 이면 403 `bad_signature` 이고 저장소를 부르지 않는다(시험은 호출 0 을 센다). 키 출처 throw 는 500 `store_failed`.
3. `customData` 가 `HEX32_PATTERN` 에 안 맞거나 `transactionId` 가 null·빈 글이면 200 `ignored`.
4. `grant({ requestId: customData, transactionId, grantId: (deps.newGrantId ?? crypto.randomUUID)(), now: clock.now() })`. `granted` → 지우기 뒤 200 `granted`. 나머지 셋 → 200 `ignored`. throw → 500 `store_failed`(응답 코드는 `SsvResponse` 그대로).
- 지우기: `granted` 일 때만 `purgeUnlocksExpiredBefore(now)` 와 `purgeCountsBefore(kstDateKey(now − 240일))`(`AD_REWARD_COUNT_RETENTION_DAYS`, 값은 `<` 라 240일 된 행은 남고 241일은 지워진다)를 각각 따로 `try`로 부른다. 실패는 `console.warn("ad-unlock: …를 지우지 못했습니다", error)` 한 줄만 남기고 응답은 그대로 200 `granted` 다(`handleAdRequest` 의 요청 행 지우기와 같은 꼴, `handlers.ts:141-148`).
- 기본 키 출처는 `let defaultKeys: SsvKeySource | null` 모듈 변수에 `??=` 로 한 번 만든다(24시간 캐시를 요청 사이에 공유). `deps.keys` 가 있으면 쓰지 않는다. 저장소는 판정 뒤 `deps.store ?? getAdUnlockStore()` 로 늦게 만든다.

### 시험 설계 요약

- `ad-unlock-store.test.ts`(batch 1·2): `describe.each(["memory","d1","file"])` 가 같은 시나리오를 돌린다(`file` 은 batch 2 에서 더한다). 시나리오: `grant` 다섯 결과, 정확히 60분 `granted`·60분 + 1ms `expired_request`, 같은 `transactionId` 다른 요청 `duplicate`(행 `grantedAt` null·건수 불변), 재확정은 열기 행 upsert 라 행 수 불변·`expiresAt` 갱신, `requestStatus` 네 값과 토큰 다름, `findActiveUnlock` `expiresAt == now` 는 null, purge 셋 `<` 경계 한 쌍씩, 건수 행 키 넷뿐. D1 전용: 0010 까지에는 표 없음·0011 에 표 셋과 칸 차례, `check`·유일 제약이 잘못된 값을 거절. 파일 전용(batch 2): 건수 파일에 요청 ID·토큰·결과 ID 글이 없고 요청 파일에 건수 칸이 없음, 없는/깨진 파일에서 시작, `Promise.all` 동시 확정, `.tmp` 파일이 남지 않음.
- `ssv.test.ts`(batch 3): `createTestSsvSigner` 쿼리를 `parseSsvQuery` 가 받는다(필드, `signedContent` 가 `&signature=` 앞까지). 칸 빠짐·뒷부분 칸 추가·서명 base64 깨짐은 null. `verifySsvCallback`: 맞는 서명 통과, 바꾼 `custom_data`·`badSignatureQuery`·DER 깨진 서명은 null, 모르는 `key_id` 는 `refresh` 가 한 번만 불림(새 키가 오면 통과), 서명 뒤에 붙인 `custom_data` 는 반영 안 됨. 키 출처: 가짜 `fetch`·시계로 24시간·60초 경계, 동시 호출 한 번, 실패 시 낡은 캐시, 캐시 없이 실패 throw, `keyId` 숫자→글, `base64`/`pem` 둘.
- `ad unlock der to p1363`(batch 3): `node:crypto` DER 서명 수십 개를 변환해 `ieee-p1363` 확인이 통과(앞 `0x00`·짧은 r·s 가 섞이도록 반복), 고정 바이트열 기대값, 잘못된 꼴 열 가지 throw.
- `ssv-grant.test.ts`(batch 4): 위 V2 (가)~(라) 에 더해 400(서명 칸 없음)·`transaction_id` 없음 `ignored`·지우기 실패에도 200 `granted` 와 `console.warn` 한 줄·확정 뒤 만료 열기 행과 241일 된 건수 행이 사라지고 240일 된 행은 남음. (라)는 `grant` 를 던지게 한 저장소 래퍼와 `batch` 를 던지게 한 D1 래퍼 둘 다 500 이다. 시계·시각은 `{ now: () => … }` 고정이고 서명 키는 `createTestSsvSigner()`, 구매 저장소는 메모리다.
- `en` 로케일은 쓰지 않는다(`isLocaleEnabled` 가 `ENABLED_LOCALES` 에 기대므로 처리기 시험은 ko 만). `en` 건수 행은 저장소 시험이 직접 만든다.

### 그 밖

- `createRequest` 의 요청 ID 중복은 D1 만 기본 키로 던진다. 32자 hex 무작위라 시험하지 않는다.
- `gate_verify.sh --only` 는 `partial_gate` 로 고른 시험 파일만 돌리고 CIC-0001 의 test 명령은 인수 경로를 제외하므로 V1 은 따로 돌린다.
- `python3 ~/.ai-config/scripts/verify_gate_mapping.py ad-open-global TASK-1` 는 `GATE_MAPPING=red`(V1~V3 를 「task 에 없는 V 번호」 로 센다)다. task 파일의 V 줄이 `V1 [integration]:` 꼴이라 스크립트의 `V_ITEM_RE`(`V1:` 꼴만 읽음)가 V4 만 읽는 스크립트 한계이고 4절 표 자체의 오류가 아니다. 4절은 V1~V4 를 손으로 대조했다(게이트 값 `integration`·`unit`·`static`, 문구 원문 그대로).
