<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: omikuji-draw-i4
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: low
decided-by: [ADR-0044, UXDR-0036]
input-docs:
  - .planning/epics/omikuji-draw-i4/brief.md
  - .planning/epics/omikuji-draw-i4/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0044 6절의 새 심볼을 스텁으로 두고 여러 task 와 시험이 함께 쓰는 값(i4 Key 이름·`redrawPast` 문구·robots 상수·`isPast` 칸·`stubAudio`·흉 끝맺음 상수)은 실제로 채우며, ADR N절 확인 항목 일곱을 Source 에서 확인해 적는다

## 1. 목적

lite 경로(ADR-0028) 진입 웨이브의 첫 task 다. 이 저장소의 인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)는 QA 소유라 인수 테스트는 TASK-0d 가 쓴다(INDEX N절). 이 task 는 더하기만 한다. 앞 증분 Key(`uxKeyI3`)·문구·동작은 바꾸지 않는다.

- 연결되는 brief 능력 (Capability): ADR-0044 6절 인터페이스, 2.6 의 i4 Key 이름, 2.2 의 `isPast`·`redrawPast`, 2.1 의 robots 상수, 2.4 의 시험 연결부 `stubAudio`, 2.5 의 끝맺음 상수.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TASK-0d 와 세 구현 task 가 6절 심볼을 import 해 컴파일할 수 있고 시험 머리 단언이 견줄 공용 값이 실제로 있다. ADR N절 확인 항목 일곱의 답이 `impl/TASK-0a.md` 와 PR 본문에 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 심볼별 상태(실제 값·스텁)와 채울 task 는 `context/TASK-0a.md` 3절 표가 정본이다.
  - 실제로 채운다(여러 task·TC 가 함께 견주는 값).
    - `apps/web/components/omikuji/ux-key.ts`: `OmikujiI4Screen`·`uxKeyI4` 를 더한다. `uxKeyI2`·`uxKeyI3` 는 그대로다.
    - `apps/web/components/omikuji/copy.ts`: `OmikujiResultCopy` 에 문자열 칸 `redrawPast` 를 더하고 `OMIKUJI_RESULT_COPY_KO.redrawPast` 를 `오늘의 운세 뽑으러 가기` 로 둔다. 함수 칸을 더하지 않는다(ADR 2.2). `formatPastRoundLine` 은 스텁(빈 글을 돌려준다)이다(TASK-1).
    - `apps/web/server/omikuji/paths.ts`: `OMIKUJI_RESULT_ROBOTS = { index: false, follow: false }`(`as const` 와 `readonly`)를 더한다. 쓰는 곳은 TASK-1 이다.
    - `apps/web/server/omikuji/result-view.ts`: `OmikujiResultView` 에 `isPast: boolean` 을 더하고 `loadResultView` 는 지금은 `false` 를 채운다(TASK-1 이 판정을 채운다). 이 타입 칸을 쓰는 기존 비인수 시험의 객체 리터럴에 `isPast: false` 를 더해 typecheck 를 맞춘다.
    - `apps/web/server/omikuji/verses.ts`: `HYUNG_CLOSING_MAX_SAME`(3)·`HYUNG_CLOSING_CLEAR_MAX`(2)는 실제 값, `lastWordOf` 는 스텁(빈 글), `hyungClosingViolations` 는 스텁(빈 배열)이다. `validateOmikujiVerses` 에는 아직 넣지 않는다(TASK-2).
    - `apps/web/test-support/omikuji.ts`: `stubAudio(options?)` 를 실제로 구현한다(ADR 6절 꼴. `globalThis.Audio` 를 기록용 대역으로 바꾸고 `created`·`plays`·`restore()` 를 낸다. 옵션으로 `play()` 가 끝나지 않는 Promise 를 내거나 `DOMException('', 'NotAllowedError')` 로 reject 하게 한다).
    - 확장자 결정: 수묵화 이미지 형식을 이 task 가 정한다. 설치된 `apps/web` 에서 `sharp` 를 import 할 수 있으면(`node_modules/.pnpm/sharp*` 가 있고 `apps/web/package.json` 이나 루트 의존에 든다) `.webp` 그대로 둔다. 없으면 워커는 패키지를 추가하지 못하므로 `inkArtSrc` 의 확장자를 `.png` 로 바꾸고(ADR 2.3 의 대안) `.webp` 를 글자로 견주는 비인수 시험(`omikuji.test.ts` 594줄 · `omikuji-i3.test.ts` 340줄 · `omikuji-result.test.tsx` 64줄 · `share-image-spec.test.ts` 7·28줄 · `shared-view.test.tsx` 30줄 · `result-view-shared.test.ts` 65줄)의 리터럴을 같은 PR 에서 `.png` 로 고친다. 어느 쪽이든 결과를 `impl/TASK-0a.md` 에 적는다. TASK-0d·TASK-1 은 그 기록을 따른다.
  - 비인수 필수 게이트 시험: 새 파일 `apps/web/server/omikuji/__tests__/omikuji-i4.test.ts`(공용 값 단언, V2). 구현 task 의 `it` 은 각자 따로 둔 파일에 둔다(여러 task 가 같은 파일을 고치지 않게 한다).
  - ADR N절 「TASK-0a 확인 항목」 일곱을 Source 에서 확인해 `impl/TASK-0a.md` 에 적는다(`context/TASK-0a.md` 4절).
- 명시적 제외 (non-goals): 인수 테스트·옛 인수 시험 정리(TASK-0d, QA 소유 경로). `isPast` 판정·결과 화면·robots 지시 적용·수묵화 파일·2:1 그리기(TASK-1). 흉 풀이 글·끝맺음 검증·미리보기 그림·`OmikujiShared` Key(TASK-2). `createSoundPlayer`·`SoundToggle`·`OmikujiDrawPanel`·뽑기 화면 Key(TASK-3). `ultra.config.json`·CI workflow. 패키지 추가.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `loadResultView` 의 기존 칸 값, `OMIKUJI_RESULT_COPY_KO` 의 기존 칸, 앞 증분 `uxKeyI3` 를 쓰는 코드, 기존 비인수 시험 전체, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0044 2.1·2.2·2.3·2.4·2.5·2.6·6절·N절(사본 `context/TASK-0a.md`), 테스트 계획 N절 엔지니어 확인 요청 여덟(사본 `context/TASK-0d.md` 3절).

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`. vitest 꼴의 `--exclude-tags acceptance`). 이 PR 은 인수 시험 경로를 바꾸지 않는다(`git diff --stat epic/omikuji-draw-i4 -- test/acceptance integration_test/acceptance` 출력이 비어 있다).
- [ ] V2 [unit]: `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-i4.test.ts` 가 통과하고 건너뜀이 0 이다. 그 파일이 다음을 단언한다. `uxKeyI4('02', 'redraw_past')` 가 `ux.omikuji_draw_i4.02.redraw_past` 다. `OMIKUJI_RESULT_COPY_KO.redrawPast` 가 `오늘의 운세 뽑으러 가기` 이고 `OMIKUJI_RESULT_COPY_KO.notFoundLink` 와 같다. `OMIKUJI_RESULT_ROBOTS` 가 `{ index: false, follow: false }` 다. `HYUNG_CLOSING_MAX_SAME` 가 3, `HYUNG_CLOSING_CLEAR_MAX` 가 2 다. `stubAudio()` 로 `new Audio('/a.wav').play()` 를 부르면 `created` 가 `['/a.wav']`, `plays` 가 `['/a.wav']` 이고 `restore()` 뒤 `globalThis.Audio` 가 앞 값으로 돌아간다. 지연 옵션이면 `play()` 가 끝나지 않고, 거부 옵션이면 `NotAllowedError` 로 reject 한다.
- [ ] V3: ADR-0044 6절이 적은 심볼 가운데 이 task 몫(`context/TASK-0a.md` 3절 표의 「0a」 줄)이 모두 그 경로에서 export 된다. `corepack pnpm typecheck` 가 green 이고 PR 본문에 그 표 차례로 심볼과 상태(실제 값·스텁)를 한 줄씩 적는다. `rg -n "uxKeyI3|OMIKUJI_RESULT_COPY_KO" apps/web/components/omikuji/ux-key.ts apps/web/components/omikuji/copy.ts` 로 앞 증분 export 가 그대로 남은 것을 본다.
- [ ] V4: `impl/TASK-0a.md` 와 PR 본문에 `context/TASK-0a.md` 4절 확인 항목 일곱 각각의 답이 한 줄씩 있다(수묵화 확장자 결정 포함). 무인 권한으로 볼 수 없는 항목은 「확인 못함」 과 막힌 명령·까닭을 적은 줄이면 충족이다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- lite 규칙(TASK-0a 가 인수 테스트를 함께 쓴다)과 이 저장소의 소유 규칙이 어긋나 인수 테스트는 TASK-0d 가 쓴다(INDEX N절). 이 task 의 `authors` 는 비었다.
- 확장자 결정을 이 task 가 하는 까닭: `inkArtSrc` 는 TASK-1(수묵화 파일)·TASK-0d(TC-003)·여러 비인수 시험이 함께 기댄다. 병렬 task 가 서로 다른 확장자로 갈라지지 않게 맨 앞에서 한 번 정한다.
- 남은 위험: `sharp` 판단이 설치 상태에 달려 있다. 판단하지 못하면 `.png` 로 두고 그 까닭을 적는다(TASK-1 의 PNG 200KB 상한 위험은 TASK-1 N절).
