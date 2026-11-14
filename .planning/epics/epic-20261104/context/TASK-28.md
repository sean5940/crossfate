# context TASK-28 — TC-039 원문(baseline green 판)

S4b 워커는 Product 저장소를 읽지 못한다. 아래는 2026-11-14 S3 재실행(이번 실행) 판의 원문 사본이다. `ui_lint` 두 규칙 사본은 `context/TASK-24.md` 3절 그대로 쓴다(그 사본의 출처 `scripts/sdlc/ui_lint.py` sha256 a692571be08d73d83136dc95248ffa54f4402fb9099cced4ce61fe2e079c5a6b 가 이번 입력 매니페스트의 값과 같다).

## 1. 출처

| 원본 경로 | git_blob·sha256 | 실린 곳 |
|---|---|---|
| Product epics/epic-20261104/test-plan.md | git_blob 8678c26fef9a4fd605d68406290b666935713d71 | TC-039(아래 2절), N절 9 의 TC-039 줄(아래 3절) |
| ai-config scripts/sdlc/ui_lint.py | sha256 a692571be08d73d83136dc95248ffa54f4402fb9099cced4ce61fe2e079c5a6b | `context/TASK-24.md` 3절 |

## 2. TC 원문

### TC-epic-20261104-039 홈 카드 컴포넌트 파일에 ui_lint 의 raw_color·ai_tell_hex 위반이 0 이다
verifies: AC-epic-20261104-036; oracle: integration; baseline: green

- 전제: 홈 기능 카드 컴포넌트 파일 경로 목록 `HOME_CARD_FILES`(ADR-0029 N절에 TASK-0a 가 적은 것, Source 루트 기준). 테스트 파일 안 판정 함수 `uiLintColorViolations(path, text)` 를 `ui_lint` 의 두 규칙(`~/.ai-config/references/ui-quality.md` 2·3절)과 같게 쓴다. `raw_color` 는 `.tsx`·`.jsx` 글의 hex 색 리터럴(`#` 다음 3·4·6·8 자리 16진)과 `rgb(`·`rgba(`, `ai_tell_hex` 는 그 가운데 `#F4F1EA`·`#D97757`·`#0B0B0B`·`#111111` 과 RGB 채널마다 차가 8 이하인 hex 다. 줄마다 `{ line, rule, text }` 를 낸다.
- 동작: 판정 견본을 먼저 본다: `uiLintColorViolations('x.tsx', "className='bg-card'")` 는 0건, `("x.tsx", "color: '#3a3a3a'")` 는 `raw_color` 1건, `("x.tsx", "background: '#F3F0EA'")` 는 `raw_color` 와 `ai_tell_hex` 각 1건, `("x.tsx", "rgb(1,2,3)")` 은 `raw_color` 1건이다. 그다음 `HOME_CARD_FILES` 의 파일마다 글을 읽어 부른다.
- 관측 결과: 견본 판정이 위와 같다. `HOME_CARD_FILES` 가 비지 않았고 파일마다 있으며 확장자가 `.tsx`·`.jsx` 이고 `ui_lint` 가 건너뛰는 자리(`tailwind.config.*`, `app/globals.css`, 이름이 `theme.` 로 시작하는 파일, 시험 디렉터리)가 아니다(검사를 피해 간 파일이 아니다). 모든 파일의 `raw_color`·`ai_tell_hex` 위반이 0건이다(있으면 `path:line rule text` 를 실패 메시지에 싣는다). 실제 `ui_lint` 실행은 S4b·S5 의 하네스 검사가 따로 돌린다(`ui-quality.md` 3절). 그 결과와 이 TC 가 갈리면 판정 함수를 `ui_lint` 에 맞춰 고친다.

`HOME_CARD_FILES`: `apps/web/components/home/HomeCardLink.tsx`, `apps/web/components/home/HomeDashboard.tsx`(TASK-0a 대응표 22행, `impl/TASK-0a.md`).

## 3. 테스트 계획 N절 9 의 TC-039 줄

「039 는 홈 카드가 TASK-3 에서 이미 테마 변수만 쓰게 돼 epic root 에서 위반 0 이라 작성 직후 green 이다(S4b TASK-24 가 올린 사실, 2026-11-14 모델이 PO 역할로 계획을 고침).」

S4a 주: red-first 검증은 S3 승인본의 `baseline: green` 칸을 읽어 이 TC 의 green 을 받아 준다. task 글로 푼 예외가 아니다.
