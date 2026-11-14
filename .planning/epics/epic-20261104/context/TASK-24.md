# context TASK-24 — TC-039 원문과 ui_lint 두 규칙 사본

S4b 워커는 Product 저장소를 읽지 못한다. 아래는 2026-11-14 S3 재실행 판의 원문 사본이다.

## 1. 출처

| 원본 경로 | git_blob·sha256 | 실린 곳 |
|---|---|---|
| Product epics/epic-20261104/test-plan.md | git_blob 5bfb251640aaedae460152b9eee444a10b9ba2ad | TC-039(아래 2절), N절 15 의 TC-039 줄(아래 4절) |
| ai-config scripts/sdlc/ui_lint.py | sha256 a692571be08d73d83136dc95248ffa54f4402fb9099cced4ce61fe2e079c5a6b | `raw_color`·`ai_tell_hex` 규칙(아래 3절) |

## 2. TC 원문

### TC-epic-20261104-039 홈 카드 컴포넌트 파일에 ui_lint 의 raw_color·ai_tell_hex 위반이 0 이다
verifies: AC-epic-20261104-036; oracle: integration

- 전제: 홈 기능 카드 컴포넌트 파일 경로 목록 `HOME_CARD_FILES`(ADR-0029 N절에 TASK-0a 가 적은 것, Source 루트 기준). 테스트 파일 안 판정 함수 `uiLintColorViolations(path, text)` 를 `ui_lint` 의 두 규칙(`~/.ai-config/references/ui-quality.md` 2·3절)과 같게 쓴다. `raw_color` 는 `.tsx`·`.jsx` 글의 hex 색 리터럴(`#` 다음 3·4·6·8 자리 16진)과 `rgb(`·`rgba(`, `ai_tell_hex` 는 그 가운데 `#F4F1EA`·`#D97757`·`#0B0B0B`·`#111111` 과 RGB 채널마다 차가 8 이하인 hex 다. 줄마다 `{ line, rule, text }` 를 낸다.
- 동작: 판정 견본을 먼저 본다: `uiLintColorViolations('x.tsx', "className='bg-card'")` 는 0건, `("x.tsx", "color: '#3a3a3a'")` 는 `raw_color` 1건, `("x.tsx", "background: '#F3F0EA'")` 는 `raw_color` 와 `ai_tell_hex` 각 1건, `("x.tsx", "rgb(1,2,3)")` 은 `raw_color` 1건이다. 그다음 `HOME_CARD_FILES` 의 파일마다 글을 읽어 부른다.
- 관측 결과: 견본 판정이 위와 같다. `HOME_CARD_FILES` 가 비지 않았고 파일마다 있으며 확장자가 `.tsx`·`.jsx` 이고 `ui_lint` 가 건너뛰는 자리(`tailwind.config.*`, `app/globals.css`, 이름이 `theme.` 로 시작하는 파일, 시험 디렉터리)가 아니다(검사를 피해 간 파일이 아니다). 모든 파일의 `raw_color`·`ai_tell_hex` 위반이 0건이다(있으면 `path:line rule text` 를 실패 메시지에 싣는다). 실제 `ui_lint` 실행은 S4b·S5 의 하네스 검사가 따로 돌린다(`ui-quality.md` 3절). 그 결과와 이 TC 가 갈리면 판정 함수를 `ui_lint` 에 맞춰 고친다.

`HOME_CARD_FILES`: `apps/web/components/home/HomeCardLink.tsx`, `apps/web/components/home/HomeDashboard.tsx`(TASK-0a 대응표 22행, `impl/TASK-0a.md`). ADR-0029 N절로는 옮겨지지 않았다(S4b 가 Product 를 쓰지 못한다, INDEX N절 상류 확인 요청 1).

## 3. ui_lint 두 규칙 사본(`scripts/sdlc/ui_lint.py`)

- hex 정규식: `(?<![\w&])#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])`
- `raw_color`(Next.js): 테마 파일이 아닌 `.tsx`·`.jsx` 의 줄에 위 hex 나 `\brgba?\(` 가 있으면 그 줄 하나. 주석 줄(`//`·`/*`·`*`·`{/*` 로 시작)과 import 줄은 건너뛴다.
- `ai_tell_hex`: 금지 hex `F4F1EA`·`D97757`·`0B0B0B`·`111111` 과 RGB 채널마다 차가 8 이하(`AI_TELL_TOLERANCE = 8`). 3·4 자리는 글자마다 두 번 늘려 6자리로, 8자리는 앞 6자리로 본다. 주석 줄은 건너뛴다.
- 같은 규칙·파일·줄은 한 번만 낸다.
- 건너뛰는 디렉터리: `node_modules`·`.next`·`out`·`build`·`dist`·`.dart_tool`·`.git`·`test`·`tests`·`__tests__`. 테마 파일: 이름이 `tailwind.config.` 나 `theme.` 로 시작하는 파일, `app/globals.css`.

## 4. 테스트 계획 N절 15 의 TC-039 줄

「TC-epic-20261104-039: oracle 을 integration 으로 바꿨다. `ui_lint` 는 ai-config 도구라 CI checkout 에 없으므로 같은 두 규칙(`raw_color`·`ai_tell_hex`, `ui-quality.md` 2·3절)을 테스트 안 판정 함수로 홈 카드 파일 글에 건다. 판정 함수가 실제 도구와 갈리는 일은 S4b·S5 하네스가 돌리는 실제 `ui_lint` 결과로 드러난다. 홈 카드 파일이 지금 이미 위반 0 이면 작성 직후 green 이라 red-first 가 막는다. 그때는 TASK-0b 가 그 사실을 올리고 이 계획을 고친다(REQ-epic-20261104-035 가 바꿀 것이 없다는 뜻이라 PO 확인 거리다).」

S4a 주: 위 「TASK-0b」 는 이 task(TASK-24)로 읽는다. `impl/TASK-3.md` 는 홈 카드가 이미 테마 변수만 쓰고 `ui_lint` 위반 0줄이라 적었다. 그래서 task V2 가 멈춤 조건을 둔다.
