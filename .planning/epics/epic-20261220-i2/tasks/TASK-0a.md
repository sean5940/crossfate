<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: epic-20261220-i2
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
implements: []
tested-by: []
authors: []
decided-by: [ADR-0075, UXDR-0066]
input-docs:
  - .planning/epics/epic-20261220-i2/brief.md
  - .planning/epics/epic-20261220-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: 2판 문구 판·발급·결과 보기 인터페이스 스텁, 이관 0014, 코드 확인

## 1. 목적

ADR-0075 6절의 새 심볼을 스텁으로 세운다. 그래야 인수 시험(TASK-0d)이 컴파일되고 assertion 으로 실패한다. 이관 `0014_omikuji_slips_copy_edition.sql` 을 더하고 로컬 D1 에서 CHECK 꼴을 정한다. ADR-0075 N절 「TASK-0a 확인 항목」 1~8 을 Source 에서 답해 뒤 task 가 쓸 사실을 남긴다.

- 연결되는 brief 능력: REQ-epic-20261220-i2-001~004 의 인터페이스 바닥.
- 끝나면: 인수 시험이 새 심볼을 import 해도 타입 검사와 CIC-0001 이 green 이다. 뽑기·결과·공유 상자의 동작은 아직 지금 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 실제 경로는 `context/TASK-0a.md` 3절 「S4a 가 미리 본 Source」 를 따른다. 다르면 실제 배치를 따르고 확인 기록에 적는다(ADR-0075 N절 확인 7).
  - `apps/web/content/omikuji/slips-v2.ko.ts`(새 파일): 6절 심볼 전부. 타입이 글자 값을 요구하는 것만 실제 값으로 둔다. `OMIKUJI_FORTUNE_ITEMS_V2`·`OMIKUJI_EXTRA_ITEMS_V2`·`OMIKUJI_HIDDEN_TERMS`·`OMIKUJI_COPY_EDITION_CURRENT` 다. 나머지는 타입 기본값이다. 라벨 표는 빈 문자열, 금지 낱말 목록은 빈 배열, 문구 판은 칸마다 빈 배열, `validateOmikujiSlipsV2` 는 빈 배열을 돌려준다.
  - `apps/web/server/omikuji/draw.ts`: `SlipOutcomeV2`, `drawSlipOutcomeV2` 스텁. 스텁은 `drawSlipOutcome` 결과에 `copyEdition: 2`·`extraItemLines: []` 를 붙여 돌려준다. `handle-draw.ts` 의 발급 경로는 바꾸지 않는다(1판 발급 그대로).
  - `apps/web/server/omikuji/draw-store.ts` 와 저장소 셋(`d1-draw-store.ts`·`file-draw-store.ts`·`memory-draw-store.ts`): `issueSlip` 입력 꼴을 `SlipOutcome | SlipOutcomeV2` 로 넓히고 `SlipRecord` 에 선택 칸 둘을 더한다. 저장은 지금처럼 1판으로 한다. `OMIKUJI_SLIP_COLUMNS` 에 `copy_edition`·`extra_item_lines` 를 더해 열셋으로 둔다.
  - `apps/web/server/omikuji/slip-content.ts`(새 파일): `SlipItemView`·`SlipContentView`·`SlipContentError`·`slipContent`·`slipItemUxKey` 스텁. `slipContent` 는 `edition: 1`, 빈 문자열, `items: []` 인 보기를 돌려준다. `slipItemUxKey` 는 빈 문자열을 돌려준다. 던지지 않는다.
  - `apps/web/components/omikuji/copy.ts`: `stickFaceLabel` 스텁(빈 문자열)과 `OMIKUJI_KO_VISIBLE_STRING_KEYS`(빈 배열)를 더한다. `stickNumberLabel` 과 화면 문자열은 그대로 둔다(TASK-1 몫).
  - 이관 `apps/web/migrations/0014_omikuji_slips_copy_edition.sql`(ADR-0075 2.2 두 문장, 로컬 D1 에서 정한 꼴).
  - 시험 지원 `apps/web/test-support/omikuji-ko-strings.ts`: `resolveOmikujiKoString(key: string): string | undefined`. 키 꼴과 출처는 `context/TASK-0a.md` 4절 기본 갈래다.
  - 이 task 가 바꾼 칸 수·export 를 단언하는 단위 시험(`apps/web/server/omikuji/__tests__/`·`apps/web/test-support/__tests__/`)을 새 값으로 고친다. 새 export 존재 시험 `apps/web/test-support/__tests__/adr-0075-exports.test.ts` 를 둔다.
  - 확인 기록: `.planning/epics/epic-20261220-i2/impl/TASK-0a.md` 에 확인 항목 1~8 의 답을 적는다.
- 명시적 제외: 인수 시험과 시험 지원 상수 `LEGAL_DRAFT_PATH`(`test/acceptance/`, QA 소유, TASK-0d·0e). 2판 문구 내용, 발급 갈래 바꾸기, 결과 화면 그리기, 문자열 바꾸기, 공유 상자, 약관 초안(TASK-1·2).
- 건드리면 회귀 나는 것: 1판 `apps/web/content/omikuji/slips.ko.ts`(한 글자도 고치지 않는다), 옛 표 `omikuji_draws` 와 `0010`~`0013` 이관, ADR-0074 영어·일본어 자료가 기대는 `OmikujiFortuneItem`·`drawSlipOutcome`·`OmikujiPoem.no`, 지금 뽑기·결과 흐름.

## 3. 의존성

- 선행 task: 없음.
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다. 테스트 명령은 `corepack pnpm test --exclude '**/acceptance/**'` 로 인수 시험을 CI 필수 체크에서 뺀다(plan-infra-07).
- [ ] V2: `adr-0075-exports.test.ts` 가 green 이다. ADR-0075 6절의 새 심볼이 모두 export 되고, `OMIKUJI_FORTUNE_ITEMS_V2` 차례와 `OMIKUJI_EXTRA_ITEMS_V2`·`OMIKUJI_HIDDEN_TERMS` 값이 6절 그대로이며, `OMIKUJI_SLIP_COLUMNS` 가 열셋이다.
- [ ] V3: 1판 파일 불변. `git diff --stat epic/epic-20261220-i2...HEAD -- apps/web/content/omikuji/slips.ko.ts` 가 빈 출력이다.
- [ ] V4: `corepack pnpm --filter @crossfate/web d1:local` 로 `0014` 를 로컬 D1 에 적용한 뒤 이미 있던 `omikuji_slips` 행의 `copy_edition` 이 1 이고 `extra_item_lines` 가 null 이라는 단위 시험이 green 이다. 고른 CHECK 꼴(ADR 꼴인지 줄인 꼴인지)을 확인 기록에 적는다.
- [ ] V5: `impl/TASK-0a.md` 에 ADR-0075 N절 확인 항목 1~8 의 답이 있다. 2 는 숨길 낱말 넷이 나오는 자리를 파일·줄로 모은 표다. 5 는 공유 상자 경로·문구 키·그 문구가 든 골든 파일과 연기 시험 줄 목록이다. 6 은 공유 페이지·결과 저장 이미지가 등급 이름·항목 글을 읽는 자리다. 8 은 `grep -rn "docs" apps/web/public apps/web/next.config.* apps/web/open-next.config.ts` 결과와 공개 페이지 등록표 파일에서 저장소 루트 `docs/` 를 읽는 줄이 0개인지다. ADR 6절과 다른 경로는 실제 경로를 표로 적는다.
- [ ] V6: `git diff --stat epic/epic-20261220-i2...HEAD` 에 `test/acceptance/`·`integration_test/acceptance/`·`.github/` 경로가 0개다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/references/infra/cloudflare-workers.md

- 기본 갈래: 다른 칸을 가리키는 CHECK 가 로컬 D1(miniflare)에서 거부되면 둘째 CHECK 를 줄인 꼴로 쓴다. 판과 칸의 짝은 저장소 단위 시험이 본다(ADR-0075 2.2).
- 기본 갈래: `OMIKUJI_KO_VISIBLE_STRING_KEYS` 의 키 꼴과 `resolveOmikujiKoString` 은 `context/TASK-0a.md` 4절대로 둔다. 숨길 낱말이 나오는 자리가 ui.json 이 아니라 `copy.ts`·`home-omikuji-entry.json` 에 있기 때문이다(ADR-0075 N절 확인 2).
- 기본 갈래: 확인 항목 1 에서 `isFreeOpen()` 이 거짓이거나 빌드 환경 값에 달려 있으면 `impl/TASK-0a.md` 「판정 요약」 첫 줄에 적는다. 이 task 는 그대로 끝낸다. 공유 상자 갈래는 TASK-1 이 그 기록을 보고 판단한다(ADR-0075 N절 확인 1). S4a 가 미리 본 값은 `FREE_OPEN: boolean = true` 상수다.
- 기본 갈래: 1판 `HEALTH_FORBIDDEN_TERMS` 에 「진료」·「치료」 가 이미 있으면 `HEALTH_FORBIDDEN_TERMS_V2` 는 같은 집합이다. 스텁 단계에서는 빈 배열로 둔다(ADR-0075 N절 확인 4).
- 기본 갈래: 확인 8 에서 저장소 루트 `docs/` 가 배포 빌드·`apps/web/public`·공개 페이지 등록표에 들면 「판정 요약」 첫 줄에 적고 이 task 는 그대로 끝낸다. 초안 자리를 옮기는 일은 TASK-2 가 그 기록을 보고 한다(ADR-0075 N절 확인 8).
- 남은 위험: 열셋 칸 목록을 SELECT·INSERT 에 그대로 쓰는 저장소는 이관 전 D1 에서 실패한다. 배포 실행기가 이관을 코드보다 먼저 적용하므로 운영 위험은 없다(ADR-0075 2.8).
