<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-06
last-reviewed: 2026-11-06
status: draft
epic-key: global-launch
task-id: TASK-0e
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/tasks/TASK-0e.md
  - .planning/epics/global-launch/context/TASK-0e.md
related:
  - .planning/epics/global-launch/impl/TASK-0f.md
supersedes: null
superseded-by: null
---

# Impl: TASK-0e 인수 시험을 S3 재실행 판 테스트 계획에 맞추고 TC-052·053·054 를 쓴다

## 판정 요약

QA 소유 경로(`integration_test/acceptance/global-launch/`·`test/acceptance/global-launch/`)만 바꾸는 시험 작성 task 다. base 는 `origin/epic/global-launch` `dbe7601b`(TASK-0f 스텁 머지)다.

- 만드는 것: TC-007 을 계획 원문대로 다시 쓰고 TC-052·053·054 를 새 파일로 쓴다. TC-029 환불 문장 기대값을 새 문장으로 바꾸고 공통 머리 단언에서 그 칸을 뺀다. 판매 스위치 칸 `globalLaunch` 를 `salesOpen` 으로 바꾼다(`entryResponseForTest`·`entryRedirectLocation` 은 그대로). 파일 머리 단언 `isLocaleEnabled('en')` 을 걷는다. TC-026·035·041 에 관측을 보강한다. 영어를 켜는 도우미가 `ENABLED_LOCALES: 'ko,en'` 과 `GLOBAL_LAUNCH: 'on'` 을 함께 둔다.
- 지금 판정할 것: V3 를 글자 그대로는 못 지킨다. `rg -n "globalLaunch"` 가 영어판 스위치 대체 도우미 `globalLaunchOnConfig` 의 선언 한 줄을 낸다. 폴더 밖 9파일이 이 이름을 써서 지우면 V4 를 어긴다. 판매 스위치 칸 이름 바꾸기는 끝났으므로 이 한 줄을 예외로 둘지 사람이 정한다(N절).
- 남은 위험: 인수 시험 경로는 typecheck·lint 범위 밖이라 타입 누락을 게이트가 못 잡는다. 시험 실행 결과(JSON)로만 본다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| V3 한 줄 예외(`support/switch.ts` 의 `globalLaunchOnConfig` 선언) | 사람 | 예외로 받을지, 폴더 밖 9파일까지 이름을 바꾸는 후속을 둘지 정한다 |

## 1. 가정·전제

- base 인수 시험(`corepack pnpm test test/acceptance integration_test/acceptance`)은 821건 중 820건 통과, 실패 1건은 `TC-epic-20261102-040`(GA4 처리방침 골든)이다. 이 task 와 무관한 base red 다.
- TASK-0f 스텁: `isGlobalSalesOpen`(false)·`assertGlobalLaunchConfig`(던지지 않음)·`GlobalLaunchConfigError`·`isLocaleEnabled(locale, env?)`(env 무시)·`EXIMBAY_OPEN_PREREQUISITES`(빈 배열)·`eximbayOpenedAtOf`(null)·`ninetyDayWindowOf`(`{ firstDay: '', days: 0 }`)·`countConfirmedByChannel(db, ch, window?)`(window 무시, `paidAt: ''`)·`paidEntryOpenForLocale`(false)·`SaleUnavailableReason` 에 `locale_closed`. 이 스텁 위에서 새 TC 는 예외 없이 assertion 으로 red 다.
- 구현 코드는 읽지 않는다. 시그니처는 TASK-0f 구현 문서와 diff 의 선언부만 본다.

## 2. 영향 파일

- `integration_test/acceptance/global-launch/support/switch.ts`: mock·stub 이 `ENABLED_LOCALES: 'ko,en'` 을 함께 둔다.
- `integration_test/acceptance/global-launch/support/keys.ts`: `SPEC_EN.legal.refundSameCurrency` 새 문장, `expectLegalSpecMatches` 가 그 칸을 뺀다.
- `integration_test/acceptance/global-launch/*.test.ts`·`test/acceptance/global-launch/*.test.tsx`: `expectHeads`·`assertCounterHeads` 호출에서 `isLocaleEnabled` 를 뺀다. 머리 주석도 맞춘다.
- `legal-en.test.ts`(TC-029 단언 추가)·`launch-checklist.test.ts`(TC-007 다시 씀)·`entry-routing.test.ts`(TC-026·035·041 보강)·`eximbay-settle.test.ts`·`checkout-price.test.ts`(`salesOpen`).
- 새 파일: `sales-closed.test.ts`(TC-052)·`switch-config.test.ts`(TC-053)·`ninety-day-window.test.ts`(TC-054).

## 3. Commit 로드맵

1. batch 1: 지원 모듈과 기존 시험 정리(스위치 도우미, 머리 단언 걷기, `salesOpen`, TC-029, TC-026·035·041 보강)
2. batch 2: TC-007 다시 쓰기와 새 TC 셋

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | `corepack pnpm test integration_test/acceptance/global-launch` JSON 리포트에서 다섯 TC 실패가 모두 AssertionError, skip 0 |
| V2 | base·이 PR 의 CIC-0002 명령 JSON 리포트를 testcase 이름으로 견줌 |
| V3 | `rg` 두 줄 |
| V4 | `git diff --name-only origin/epic/global-launch...HEAD` |

## 5. 리스크·트레이드오프

- `preflight.ts` 의 `isLocaleEnabled` 선택 칸은 남긴다. `env.test.ts` 의 env 시험이 그 동작을 보고 있어 지우면 env 시험이 깨진다. 파일들이 넘기지 않으면 머리 단언이 걷힌다.

## 6. 자가검증 기록

(batch 마다 채운다)

### batch 1

| 칸 | 기록 |
|---|---|
| V 대조 | V1 batch 2 몫(TC-007·052·053·054 미작성). TC-029 는 assertion 실패 하나로 red(`legal-en.test.ts:175`, 공통 영어 약관 환불 문장이 새 문장과 다름) · integration `gate_verify.sh --only` 22파일<br>V2 부분 충족: 바꾼 22파일에서 TC-029 하나만 실패하고 100건 통과(TC-026·035·041 보강 단언 통과). 옛 도우미를 쓰는 폴더 밖 시험(`epic-20261102` 20파일, `apps/web/components/global-launch/__tests__/offer-area-pages.test.tsx`)은 base red `TC-epic-20261102-040` 하나만 실패. CIC-0002 전체 명령 base 대조는 batch 2 뒤로 미룸<br>V3 미충족 한 줄: `support/switch.ts:85` 의 `globalLaunchOnConfig`. 폴더 밖 시험 9파일이 이 이름과 옛 동작에 기대고 있어 지우려면 V4 범위 밖 파일을 고쳐야 한다. 나머지 `globalLaunch` 줄은 `entry-routing.test.ts:64` 의 `entryResponseForTest` 입력뿐. 환불 문장 `rg -F` 는 `support/keys.ts` 한 줄<br>V4 이 batch 의 변경은 두 시험 폴더와 이 문서뿐 |
| graphify | skip: 이 worktree 에 `.planning/graphify-out/graph.json` 이 없고 MCP 는 worktree 훅이 막음. 대신 Grep 으로 셈: `globalLaunchMigrationFile` 호출처 2파일(`support/migration.ts`·`env.test.ts`) 모두 `purchaseChannelMigrationFile` 로 고침. `globalLaunchOnConfig` 호출처 폴더 안 22파일(`render.ts` 주석 하나 포함)은 `englishOnConfig` 로 고치고 폴더 밖 9파일(epic-20261102 시험 5·골든 추출 스크립트 2·`context-parts.ts`·`offer-area-pages.test.tsx`)을 위해 옛 이름·옛 동작을 남김. `GLOBAL_LAUNCH_ON` 은 `switch.ts` 안에서만 씀. `stubGlobalLaunchEnv` 폴더 밖 호출처는 위 실행에서 회귀 없음 |
| revert-to-red | TC-029: 판별자는 `SPEC_EN.legal.refundSameCurrency` 새 문장. 지금 구현 위에서 그 값 대조 단언만 실패하고 027·028 은 통과함을 확인. 옛 문장으로 되돌리면 새 달러 정규식 단언이 실패해 green 대조는 의미가 없어 돌리지 않음<br>TC-026·035·041 보강: 지금 동작으로 green 이어야 하는 관측이라 되돌릴 판별 구현이 없음 |
| 테스트 | 테스트: `integration_test/acceptance/global-launch/legal-en.test.ts` ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1(TC-global-launch-029 en 환불 정책은 열어보기 시작·환불 기간·결제 통화 그대로 환불 문장을 영어로 담고 문서 순서가 맞다)<br>테스트: `integration_test/acceptance/global-launch/entry-routing.test.ts` ← V2 — 케이스 2개 / 판정 순서 1·null 빈값 1(TC-global-launch-035 Accept-Language 네 값 가운데 en 둘은 /en 으로 이동하고 응답 머리에 Vary 와 캐시 금지가 있으며 ko 둘은 그대로 통과해 lang ko 로 열리고 영어판 스위치를 끄면 이동하지 않는다, TC-global-launch-041 Accept-Language 가 없거나 비었으면 이동 없이 통과해 lang ko 로 열리고 고를 언어가 없는 값은 ko 이며 이동 위치가 없다). TC-global-launch-026 은 스위치 끈 `/ko` 요청이 이미 있어 확인만<br>테스트: `env.test.ts`·`test/acceptance/global-launch/env.test.tsx` ← 지원 모듈 — 케이스 3개 / null 빈값 3(env: stubGlobalLaunchEnv 는 ENABLED_LOCALES·GLOBAL_LAUNCH 와 더 준 값을 넣고 restoreEnv 가 셋 다 되돌린다, env: 영어 켬 대체를 걸면 env 없이 부른 isGlobalLaunchEnabled·isLocaleEnabled('en') 이 true 이고 process.env 는 그대로이며 나머지 export 는 원래 값 그대로다, env: stubGlobalLaunchEnv 뒤 ENABLED_LOCALES 가 ko,en 이고 GLOBAL_LAUNCH 가 on 이며 vi.unstubAllEnvs 뒤 원래 값이다)<br>이름만 바꾼 시험: 파일 머리 단언에서 `isLocaleEnabled` 를 뺀 20파일(화면을 그리지 않는 5파일은 `expectHeads` 호출째 걷음), `salesOpen` 으로 칸 이름을 바꾼 `eximbay-settle.test.ts`(TC-015 의 국내 구매 도우미)·`checkout-price.test.ts`(TC-032·040 의 국내 대조값, 머리 단언 국내·KRW·`domesticPriceKrw` 는 이미 있음)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응. TC 하나를 it 하나로 둔 기존 꼴을 따라 035 의 스위치 끈 대조를 같은 it 에 둠<br>주석 문체: `keys.ts`·`preflight.ts`·`legal-en.test.ts` 의 「TC 가 본다·본문이 견준다」 의인화 4곳을 「~에서 본다·견준다」로 고침. 남은 직역·의인화·자리 0건 |

### batch 2

| 칸 | 기록 |
|---|---|
| V 대조 | V1 충족(이 batch 몫): TC-007·052·053·054 의 14건이 모두 AssertionError 로 실패하고 예외·skip 0. global-launch 인수 시험 20파일을 `gate_verify.sh --only` 로 돌려 15건 실패(새 14건과 batch 1 의 TC-029 1건)·69건 통과, 실패 파일 다섯은 `launch-checklist`·`legal-en`·`sales-closed`·`switch-config`·`ninety-day-window` 뿐. 래퍼 출력이 꼬리 40줄이라 실패 사유 첫 줄은 파일별로 나눠 돌려 확인함(TC-053 앞 두 건은 출력에서 잘림. 판정 호출을 `valueOrThrown` 이 감싸 `toEqual` 하나만 남아 assertion 말고는 실패할 길이 없음)<br>V2 부분: 위 실행에서 다섯 TC 밖 global-launch 시험은 모두 통과. CIC-0002 전체 명령 base 대조는 메인 몫(래퍼가 폴더 경로를 받지 않음)<br>V3·V4: 이 batch 는 `globalLaunch` 줄을 더하지 않았고 바꾼 파일은 `integration_test/acceptance/global-launch/` 넷과 이 문서뿐 |
| graphify | skip: 시험 파일만 바꾸고 export 심볼을 바꾸지 않음 |
| revert-to-red | 작성 task 라 판별 구현이 아직 없음. TASK-0f 스텁 위에서 14건이 모두 assertion 으로 red 인 것을 확인함(TC-007 은 항목 상수 대조, TC-052 는 en 판매 제안 `locale_closed` 와 `paidEntryOpenForLocale` 넷, TC-053 은 판정 값 배열과 `GlobalLaunchConfigError` 던짐, TC-054 는 구간 값과 `count: 3`) |
| 테스트 | 테스트: `integration_test/acceptance/global-launch/launch-checklist.test.ts` ← V1 — 케이스 6개 / 경계값 1·단위 변환 0·판정 순서 2·null 빈값 3·화면 동작 0((b) 경계값, (a)(d) 어느 항목이 문턱인가, (c)(f) 미확인 값과 (e) 옛 이름 호환) · TC-global-launch-007 (a) 일곱 선행 항목이 모두 엑심베이 결제를 연 시각보다 앞서 확인됨이면 연 시각을 읽고 ready 다 / (b) 모델 검수 확인 시각이 엑심베이 결제를 연 시각과 같으면 앞서지 않아 모델 검수가 막는다 / (c) 운영자 훑어봄이 미확인이면 ready 가 아니고 운영자 훑어봄이 막는다 / (d) 영어판 켜기 배포가 미확인이어도 ready 다 / (e) 지난 판 이름 스위치 끈 코드 배포 행은 판매 스위치 끈 코드 배포로 읽히고 ready 다 / (f) 엑심베이 결제 열기가 미확인이면 엑심베이 결제를 연 시각이 없다. 옛 TC-007 넷(영어판 켜기 시각 기준, 이니시스 특약 승인)은 새 원문에 없어 지움<br>테스트: `integration_test/acceptance/global-launch/sales-closed.test.ts` ← V1 — 케이스 2개 / 판정 순서 1·화면 동작 1 · TC-global-launch-052 판매 스위치를 끄면 en 은 어느 나라에서도 판매 제안이 locale_closed 이고 결제 시작이 거절되며 결과·결제 화면에 결제 버튼이 없다 / TC-global-launch-052 판매 스위치를 끄면 결제 진입은 en 에서만 닫히고 ko 는 DE·GB 를 포함한 어느 나라에서도 국내 채널 원화 이 에픽 전 가격으로 결제가 시작된다<br>테스트: `integration_test/acceptance/global-launch/switch-config.test.ts` ← V1 — 케이스 4개 / 판정 순서 3·null 빈값 1 · TC-global-launch-053 켜진 언어 값이 없으면 en 은 꺼짐이고 ko,en 이면 켜짐이며 ko 는 늘 켜짐이다 / TC-global-launch-053 영어판 스위치는 켜진 언어에 en 이 있고 GLOBAL_LAUNCH 가 on 일 때만 켜짐이다 / TC-global-launch-053 판매 스위치는 영어판 스위치와 GLOBAL_SALES 가 모두 on 일 때만 열리고 영어판 스위치만 켠 지금 운영 값에서는 닫힘이다 / TC-global-launch-053 빌드 검사는 맞는 조합 셋을 통과시키고 켜진 언어에 en 이 없는 영어판 스위치와 영어판 스위치 없는 판매 스위치에서 던진다<br>테스트: `integration_test/acceptance/global-launch/ninety-day-window.test.ts` ← V1 — 케이스 2개 / 경계값 1·단위 변환 1 · TC-global-launch-054 엑심베이 결제를 연 순간이 KST 2026-11-20 이면 UTC 표기와 상관없이 구간은 2026-11-20 부터 90일이다 / TC-global-launch-054 구간을 주고 세면 첫날 00:00 KST 부터 90일째 끝까지 결제 확인한 엑심베이 구매 셋만 세고 구간 없이 세면 다섯이다<br>테스트 이름: 제목 14개 대조, 「구간을 넘기면」(넘어선다로 읽힘) → 「구간을 주고 세면」<br>케이스 판단: 시나리오 14개 = 케이스 14개, 모두 V1·결함 종류 대응. TC-052 의 ko 쪽은 스텁 위에서 그대로 통과해 red 가 안 되므로 `paidEntryOpenForLocale` 넷을 ko 시험 맨 앞에 묶음. TC-053 은 원문 순서대로 판정 함수마다 하나씩 나눔. 각 TC-007 시험은 항목 상수 대조를 맨 앞에 둠(brief 지시)<br>주석 문체: 직역·의인화·자리 0건 |

### 리뷰 반영

| 칸 | 기록 |
|---|---|
| 리뷰 지적 | (1) TC-052 en 판매 제안을 `toEqual({ kind, reason })` 로 견줘 `product` 칸을 가진 판매 불가 제안이 구현 뒤에도 통과하지 못함 → 계획 원문이 정한 두 칸만 `toMatchObject` 로 견줌 (2) en 결제 버튼 0 의 양성 대조라고 적은 주석이 ko 시험이 버튼을 세지 않는 사실과 어긋남 → 계획 원문에 ko 화면 버튼 관측이 없어 단언을 더하지 않고 주석을 고침 (3) 옛 도우미 `globalLaunchOnConfig` 가 `isGlobalLaunchEnabled` 만 바꿔 TASK-13 뒤 폴더 밖 시험의 `isLocaleEnabled('en')` 머리 단언이 깨질 수 있음 → `englishOnConfig` 위에 `isGlobalLaunchEnabled: () => true` 를 얹은 꼴로 바꿈 |
| 탐침 | 첫 red 뒤 본문이 스텁 위에서 한 번도 돌지 않은 문제를 보려고 `launch-checklist`·`sales-closed`·`ninety-day-window` 의 `expect` 를 임시로 `expect.soft` 로 바꿔 끝까지 돌림(커밋하지 않고 되돌림). TypeError·ReferenceError 0건. en 결제 화면은 지금 결제 버튼 1개·가격 자리 1개를 그려 en 의 0 단언이 빈 통과가 아님. TC-007 은 픽스처 읽기에서 `체크리스트에 항목이 없다` 예외가 나는데 지금 `GLOBAL_LAUNCH_CHECKLIST_ITEMS` 가 옛 이름이라서다. 첫 단언(항목 상수 대조)이 먼저 assertion 으로 실패하므로 red-first 는 assertion 이고 TASK-15 가 이름을 맞추면 사라진다. TC-054 의 결제 확인 시각은 스텁 `paidAt: ''` 이라 NaN |
| 회귀 | `corepack pnpm test test/acceptance integration_test/acceptance apps/web/components/global-launch` 946건 중 실패 16건 = 다섯 TC 15건(모두 AssertionError) + base red `TC-epic-20261102-040` 1건. 옛 도우미를 쓰는 `offer-area-pages.test.tsx` 와 epic-20261102 인수 시험 통과 |
| 테스트 | 테스트: `integration_test/acceptance/global-launch/sales-closed.test.ts` ← V1 — 케이스 0개 추가(기존 TC-global-launch-052 판매 스위치를 끄면 en 은 어느 나라에서도 판매 제안이 locale_closed 이고 결제 시작이 거절되며 결과·결제 화면에 결제 버튼이 없다 의 단언 꼴만 바꿈) |

## N. Notes

- V3 예외 한 줄: `support/switch.ts` 의 `export function globalLaunchOnConfig` 가 `rg -n "globalLaunch"` 에 걸린다. 판매 스위치 칸이 아니라 영어판 스위치 대체 도우미 이름이다. 이 폴더 밖 9파일(epic-20261102 인수 시험 5·골든 추출 스크립트 2·`integration_test/acceptance/epic-20261102/support/context-parts.ts`·`apps/web/components/global-launch/__tests__/offer-area-pages.test.tsx`)이 이 이름을 import 해서 지우려면 V4 범위 밖 파일을 고쳐야 한다. V3 의 뜻(판매 스위치 칸 이름 바꾸기 완료)은 지켰다.
