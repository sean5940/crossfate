<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-09-27
last-reviewed: 2026-09-27
status: done
epic-key: copy-followups
task-id: TASK-3
deps: []
input-docs:
  - .planning/epics/copy-followups/brief.md
related: []
supersedes: null
superseded-by: null
issue: 21
---

# TASK-3: 개인 결과에 남은 어색한 문구 다섯 곳을 고친다

## 1. 목적

- 연결되는 brief 능력 (Capability): C3, C4, C5
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 이용자는 개인 결과에서 속어, 조언으로 끝나는 장면, 제목과 본문이 같은 말을 되풀이하는 카드, 해를 사람처럼 말하는 띠 풀이를 만나지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `packages/narrate/src/locales/ko/axes.json`
    - B3 적극 쪽 짚어줄 점 "확률이 낮아도 크게 먹는 판에 눈이 가요" — 도박 속어.
    - A2 신중 쪽 짚어줄 점 "…정확하게 들어가요" — 무엇이 들어가는지 흐림.
    - D3 조심할 카드 — 제목과 본문에 "알려지"가 겹친다.
    - E3 조심할 카드 본문 — 장면이 아니라 조언이다(`splitNote` 는 장면을 요구한다).
  - 태국 띠 한 줄: `apps/web/i18n/ko/ui.json` 의 `fortune.thaiZodiacLine`("<b>{zodiac}</b> — {copy}에 태어났어요.")과 `packages/narrate/src/locales/ko/names.json` 의 `thaiZodiac` 풀이 12개. 틀을 "<b>{zodiac}</b>에 태어났어요. {copy}"처럼 바꾸고 풀이를 "~예요"로 끝나는 문장으로 쓴다. 자리 표시 이름은 그대로 둔다(brief Q2).
  - 새 검사는 `packages/narrate/src/__tests__/` 아래 새 파일에 둔다. 단 `apps/web/i18n/ko/ui.json` 의 틀을 읽는 태국 띠 검사(V3)는 패키지 의존 방향을 지키려고 `apps/web/lib/__tests__/` 아래 새 파일에 둔다.
- 명시적 제외 (non-goals): 다른 언어 문구, 유형 이름, 이 다섯 곳 밖의 문장.
- 건드리면 회귀 나는 것: `narrate.test.ts` 의 AI 투·연결어미 쉼표·카드 제목 검사, 한 화면 안 장면 되풀이 금지.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: 옛 문장 네 개("크게 먹는 판", A2 의 "정확하게 들어가요", D3 카드의 옛 제목, E3 카드의 옛 본문)가 사전에 다시 들어오지 않는 검사를 새 테스트 파일에 두고 통과한다.
- [ ] V2: D3 조심할 카드 제목과 본문이 "알려지"를 함께 쓰지 않는 것을 테스트로 확인한다.
- [ ] V3: 태국 띠 12개 모두 한국어 틀로 조립하고 태그를 걷어 낸 한 줄이 `{띠 이름}에 태어났어요. ` 로 시작한다. 뒤에 이어지는 풀이(`copy`)는 "해"로 끝나지 않고 "요."로 끝난다. 이 둘을 테스트로 확인한다. 띠 이름 자체가 "쥐해"처럼 "해"로 끝나므로 "쥐해에 태어났어요"는 맞는 모양이다. 막으려는 것은 풀이가 "…한 해"로 끝나 "…한 해에 태어났어요"가 되는 옛 모양이다(2026-10-09 정정).
- [ ] V4: `corepack pnpm test` 전체가 통과한다(번역 파일 자리 표시 검사 포함).

## N. Notes

- 다섯 곳은 2026-09-26 전수 교정 에이전트 보고에서 "읽었지만 그대로 둔 것"으로 올라온 항목이다.
