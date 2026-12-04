<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-21
last-reviewed: 2026-11-21
status: done
epic-key: omikuji-draw-i6
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: low
decided-by: [ADR-0048, UXDR-0040]
input-docs:
  - .planning/epics/omikuji-draw-i6/brief.md
  - .planning/epics/omikuji-draw-i6/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-omikuji-draw-i6-TASK-0a-1ac834180574
---

# TASK-0a: ADR-0048 6절 새 심볼을 두되 함께 쓰는 값(`uxKeyI6`·`save-gap.ts` 상수와 여백 함수)은 실제로 채우고 측정 판정 함수는 스텁으로 두며, ADR N절 확인 항목 여섯을 Source 에서 확인해 적는다

## 1. 목적

lite 경로(ADR-0028) 진입 웨이브의 첫 task 다. 이 저장소의 인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)는 QA 소유라 인수 테스트는 TASK-0d(QA)가 쓴다(INDEX N절). 이 task 는 스텁과 공용 값만 둔다.

- 연결되는 brief 능력 (Capability): ADR-0048 6절 인터페이스(`uxKeyI6`·`save-gap.ts`·`scripts/qa/save-gap-check.ts` 의 두 순수 함수), N절 첫 task 확인 항목 여섯.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TASK-0d 와 TASK-1 이 6절 심볼을 import 해 컴파일할 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 심볼별 상태는 `context/TASK-0a.md` 2절 표가 정본이다.
  - `apps/web/components/omikuji/ux-key.ts`: `OmikujiI6Screen = "02"` 와 `uxKeyI6(screen, "save_note")` 를 실제로 채운다(`ux.omikuji_draw_i6.02.save_note`). `MOVED_UX_KEYS` 는 바꾸지 않는다.
  - `apps/web/components/omikuji/save-gap.ts`(새 파일): `SAVE_GAP_PX`(8)·`SAVE_NOTE_MARGIN_CLASS`(`"mt-2"`)·`saveStatusMarginClass(hasMessage)`(`hasMessage ? "mt-2" : ""`)를 실제로 채운다. 순수 모듈이라 컴포넌트가 부를 값이다.
  - `apps/web/scripts/qa/save-gap-check.ts`(새 파일): `gapBetween`·`saveGapVerdict` 를 스텁으로 둔다(`gapBetween` 은 0, `saveGapVerdict` 는 `{ ok: true, violations: [] }`). 불러 들일 때 브라우저를 띄우거나 서버를 열지 않는다(실행 본체는 이 task 에 없다. TASK-1 이 둔다).
  - 확인 기록: ADR-0048 N절 확인 항목 여섯의 답을 `impl/TASK-0a.md` 와 PR 본문에 한 줄씩 적는다(`context/TASK-0a.md` 3절).
- 명시적 제외 (non-goals): 인수 테스트와 env 시험(TASK-0d, QA 소유 경로). `OmikujiSaveButton.tsx` 구조 변경·`saveGapVerdict` 실제 판정·Playwright 측정 본체(TASK-1). 소리·수묵화 코드(바꾸지 않는다). `ultra.config.json`·CI workflow.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 `uxKeyI2`~`uxKeyI5`·`uxKeyE20261119`·`MOVED_UX_KEYS`, 기존 `scripts/qa/*` 파일, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0048 6절·N절(사본 `context/TASK-0a.md`). 확인한 값은 `impl/TASK-0a.md` 와 PR 본문에 적는다(이 task 는 Product ADR 을 쓰지 못한다).

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`. vitest 꼴의 `--exclude-tags acceptance`). 이 PR 은 인수 시험 경로를 바꾸지 않는다(`git diff --stat epic/omikuji-draw-i6 -- test/acceptance integration_test/acceptance` 출력이 비어 있다).
- [ ] V2 [unit]: `uxKeyI6("02", "save_note")` 가 `ux.omikuji_draw_i6.02.save_note` 이다. `SAVE_GAP_PX` 가 8, `SAVE_NOTE_MARGIN_CLASS` 가 `"mt-2"`, `saveStatusMarginClass(true)` 가 `"mt-2"`, `saveStatusMarginClass(false)` 가 `""` 이다. `saveGapVerdict`·`gapBetween` 이 export 되고 불러 들이는 것만으로 브라우저·서버가 뜨지 않는다. 이 단언은 새 파일 `apps/web/test-support/__tests__/omikuji-i6-exports.test.ts` 에 둔다(TASK-1 이 고치지 않는 파일).
- [ ] V3: ADR-0048 6절 새 심볼(`OmikujiI6Screen`·`uxKeyI6`·`SAVE_GAP_PX`·`SAVE_NOTE_MARGIN_CLASS`·`saveStatusMarginClass`·`gapBetween`·`saveGapVerdict`)이 그 경로에서 export 된다. `corepack pnpm typecheck` 가 green 이다. PR 본문에 심볼 목록과 각 상태(실제 값·스텁)를 `context/TASK-0a.md` 2절 표 차례로 한 줄씩 적는다.
- [ ] V4: `impl/TASK-0a.md` 와 PR 본문에 `context/TASK-0a.md` 3절 확인 항목 1~6 의 답이 한 줄씩 있다. 무인 권한으로 볼 수 없는 항목은 「확인 못함」 과 막힌 명령·까닭을 적은 줄이면 충족이다. 4절 S4a 주와 다른 값이면 다른 값을 적는다.

## N. Notes

- stack_references: `~/.ai-config/references/infra/cloudflare-workers.md`
- 스텁이 `gapBetween`=0·`saveGapVerdict`=항상 통과인 까닭: TC-002 가 8·위반·빈 배열 경우로 assertion red 가 되어야 하고 TASK-1 이 실제 판정을 채우면 green 이 된다. 상수·여백 함수를 실제로 채운 까닭: TC-002 가 먼저 상수를 확인하고 TC-001 이 같은 함수를 부르며 컴포넌트는 아직 `-mt-2` 구조라 TC-001 은 구조 단언으로 red 다(`plan-qa-07`).
- `scripts/qa/` 는 엔지니어가 쓰는 경로다(앞 에픽 epic-20261104 TASK-6 이 `contrast-audit.ts` 를 엔지니어 task 로 만들었다). 소유가 다르면(`foreign_owned`) 파일을 억지로 옮기지 말고 `BLOCK_REASON=spec_gap` 으로 멈추고 막힌 경로와 소유 glob 을 `impl/TASK-0a.md` 에 적는다.
- 남은 위험: 확인 항목 값이 4절 S4a 주와 다르면 TASK-0d·TASK-1 범위가 달라질 수 있다. 다른 값을 `impl/TASK-0a.md` 에 적고 이어 간다.

### blocked 사유 (2026-11-21)

멈춘 이유: 메인 루트 설정으로 다시 돌린 게이트가 red 다 (`gate_red`)
재개 조건: 게이트 red 원인을 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #798 (https://github.com/sean5940/crossfate/pull/798) · head 642a211 · 게이트: GATE_VERIFY_RESULT=red checks=5 sha=642a211d tree=b5816c77857171c29d588ecb4c1ef6cf59b34410 tests=unset · 실패: gate: corepack pnpm test --exclude '**/acceptance/**' · 검증: ultra_verify (2026-11-21)
