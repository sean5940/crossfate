<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: done
epic-key: omikuji-draw-i5
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: low
decided-by: [ADR-0046, UXDR-0038]
input-docs:
  - .planning/epics/omikuji-draw-i5/brief.md
  - .planning/epics/omikuji-draw-i5/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-omikuji-draw-i5-TASK-0a-6712c7b2ac81
---

# TASK-0a: ADR-0046 6절 새 심볼을 스텁으로 두고 여러 task 와 시험이 함께 쓰는 값(`uxKeyI5`·`hyungPoolWithClosings`)은 실제로 채우며, ADR N절 확인 항목 여섯을 Source 에서 확인해 적는다

## 1. 목적

lite 경로(ADR-0028) 진입 웨이브의 첫 task 다. 이 저장소의 인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)는 QA 소유라 인수 테스트는 TASK-0d(QA)가 쓴다(INDEX N절). 이 task 는 스텁과 공용 값만 둔다.

- 연결되는 brief 능력 (Capability): ADR-0046 6절 인터페이스(`uxKeyI5`·`MOVED_UX_KEYS`·`hyungPoolWithClosings`), 2.1~2.6 의 확인 항목.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TASK-0d 와 구현 task 둘이 6절 심볼을 import 해 컴파일할 수 있고, 인수 시험이 쓰는 시험 도우미 `hyungPoolWithClosings` 가 실제 값으로 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 심볼별 상태는 `context/TASK-0a.md` 2절 표가 정본이다.
  - `apps/web/components/omikuji/ux-key.ts`: `OmikujiI5Screen = "02"` 와 `uxKeyI5(screen, element)` 를 실제로 채운다(`ux.omikuji_draw_i5.<screen>.<element>`). `MOVED_UX_KEYS` 는 스텁으로 빈 배열(`readonly { readonly from: string; readonly to: string }[]`)을 export 한다. 채우는 일은 TASK-1 이다.
  - `apps/web/test-support/omikuji.ts`: `hyungPoolWithClosings(closings)` 를 실제로 채운다(소흉·중흉·대흉에 `closings` 길이만큼 풀이를 나눠 채우고 풀이 i 의 마지막 문장을 `<편마다 다른 앞 어절들> <closings[i]>.` 로 쓴다. 길·보통 단계는 빈 목록. `OMIKUJI_VERSES_KO` 를 바꾸지 않는다. 반환 타입은 `verses.ts` 의 `VersePool` 과 맞는다).
  - 확인 기록: ADR-0046 N절 첫 task 확인 항목 여섯의 답을 `impl/TASK-0a.md` 와 PR 본문에 한 줄씩 적는다(`context/TASK-0a.md` 3·4절).
- 명시적 제외 (non-goals): 인수 테스트와 env 시험(TASK-0d, QA 소유 경로). `MOVED_UX_KEYS` 값 채우기·저장 상태 문단·`HYUNG_CLOSING_CLEAR_MAX`(TASK-1). `unlock`·`OmikujiDrawPanel`(TASK-2). `stubGtag` 를 새로 만드는 일. `ultra.config.json`·CI workflow.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 `uxKeyI2`~`uxKeyI4`, 기존 `test-support/omikuji.ts` export(`createOmikujiTestWorld`·`seedOmikujiDraw`·`omikujiPageDeps`·`stubAudio`·`stubMonetizationMode`·`HOLD_ADVANCE_MS`), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0046 6절·N절(사본 `context/TASK-0a.md`). 확인한 값은 `impl/TASK-0a.md` 와 PR 본문에 적는다(이 task 는 Product ADR 을 쓰지 못한다). TASK-0d 와 구현 task 가 이 기록을 읽는다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`. vitest 꼴의 `--exclude-tags acceptance`). 이 PR 은 인수 시험 경로를 바꾸지 않는다(`git diff --stat epic/omikuji-draw-i5 -- test/acceptance integration_test/acceptance` 출력이 비어 있다).
- [ ] V2 [unit]: `uxKeyI5("02", "save_status")` 가 `ux.omikuji_draw_i5.02.save_status` 이고 `MOVED_UX_KEYS` 가 export 된 배열(길이 0)이다. `hyungPoolWithClosings(["있어요", "좋아요", "와요", "와요"])` 의 소흉·중흉·대흉 풀이 수가 합 4 이고 `lastWordOf` 로 읽은 끝 어절이 그 순서의 집합과 같으며 길·보통 단계가 빈 목록이고 `JSON.stringify(OMIKUJI_VERSES_KO)` 가 호출 전후 같다. 이 단언은 새 파일 `apps/web/test-support/__tests__/omikuji-i5-exports.test.ts` 에 둔다(이 에픽 TASK-1·2 가 고치지 않는 파일).
- [ ] V3: ADR-0046 6절 새 심볼(`OmikujiI5Screen`·`uxKeyI5`·`MOVED_UX_KEYS`·`hyungPoolWithClosings`)이 그 경로에서 export 된다. `corepack pnpm typecheck` 가 green 이다. PR 본문에 심볼 목록과 각 상태(실제 값·스텁)를 `context/TASK-0a.md` 2절 표 차례로 한 줄씩 적는다.
- [ ] V4: `impl/TASK-0a.md` 와 PR 본문에 `context/TASK-0a.md` 3절 확인 항목 1~6 의 답이 한 줄씩 있다. 무인 권한으로 볼 수 없는 항목은 「확인 못함」 과 막힌 명령·까닭을 적은 줄이면 충족이다. 4절 S4a 주와 다른 값이면 다른 값을 적는다.

## N. Notes

- stack_references: `~/.ai-config/references/infra/cloudflare-workers.md`
- 스텁이 `MOVED_UX_KEYS = []` 인 까닭: 인수 TC-001 이 그 쌍의 존재로 red 가 되어야 하고(assertion), TASK-1 이 값을 채우면 green 이 된다. `uxKeyI5` 를 실제로 채운 까닭: 화면은 아직 i3 Key 를 쓰므로 TC-003 은 Key 불일치로 red 이고 TASK-0d·TASK-1 이 같은 함수를 부른다(`plan-qa-07`).
- `hyungPoolWithClosings` 를 이 task 가 채우는 까닭: TC-002 가 import 해 쓰는 시험 도우미라 TASK-0d 가 컴파일되려면 이 task 에 있어야 한다. `HYUNG_CLOSING_CLEAR_MAX` 는 건드리지 않아 TC-002 는 상수가 2 인 동안 assertion 으로 red 다.
- 남은 위험: 확인 항목 값이 4절 S4a 주와 다르면 TASK-0d·구현 task 의 범위가 달라질 수 있다. 그때 이 task 가 `impl/TASK-0a.md` 에 다른 값을 적고 `BLOCK_REASON=spec_gap` 으로 멈추지 않고 이어간다(차이를 기록).
