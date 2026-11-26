# TASK-2 정본 사본

워커는 Product 를 읽지 못하므로 이 task 가 따르는 ADR-0050 해당 절과 TC 를 옮겼다.

- 원본: `product:decisions/adr/0050-close-launch-blockers.md` (입력 매니페스트 `git_blob` 4221c87ab42d3d436b2f9844470730b25fbfd982)
- 원본: `product:decisions/uxdr/0042-effects-after-stick-no-main-path-on-hyung.md` (`git_blob` f180148b8087eb0a44cd34ea5618d714ada55a1c)
- 원본: `product:epics/epic-20261119-i2/test-plan.md` (`git_blob` 96368e3e7ef275a5557b2b85188bfb7845bff3bd)
- 원본: `product:epics/epic-20261119-i2/ux/keys.md` (`git_blob` 264bc131d74a96fb35729bc5d297693d5d8fd70e)

## 1. TC (원문은 `context/TASK-0p.md` 2절, 같은 해시)

이 task 의 `tested-by`: TC-epic-20261119-i2-001(넘침 위험 클래스·calm 상수)·002(세 화면 Key·저장 틀 0×0·주소 한 줄 말줄임)·003(`omikuji_draw` 키·값·재방문)·005(`omikuji_share`)·006(개인 값 없음)·007(결제 이벤트 보존, baseline green)·008(`showsMainPath`·문구 풀)·009(흉 결과 화면 본편 길 없음)·010(길·보통 본편 길 보존, baseline green)·011(Key 상수)·012(옛 문자열 0건). 흉 셋의 풀이는 「오늘 해 볼 일」 한 줄로 끝난다.

## 2. ADR-0050 2.1 UX Key 이동 (사본)

- 코드에서 `uxKeyE20261119` 를 `uxKeyE20261119I2` 로 바꾸고 값을 `ux.epic_20261119_i2.<NN>.<element>` 로 한다. 옛 함수·상수(`uxKeyE20261119`, `EPIC_20261119_KEYS`)는 지운다. 허용 값은 레지스트리 32개(화면 01 열두 개, 02 열세 개, 03 일곱 개)뿐이다. 레지스트리에 없는 요소(`wish_hint`·`shake_prompt`·`permission_note`·`alt_hint`·`denied_notice`·`share_box`·`share_url`·`sijo_*`·`redraw_past` 등)는 앞 Key 를 그대로 둔다.
- 옛 이름에서 바뀐 짝은 ADR-0047 2.5 의 이름 짝(`sold_out_message`·`today_task`·`share_button`·`main_path` 등)에 더해 `ux.epic_20261119.<NN>.<element>` 32개가 모두 `ux.epic_20261119_i2.<NN>.<element>` 로 간다. 두 값은 한 글자(`.` 대 `_i2.`)만 달라 소스 훑기는 점 붙은 옛 접두(`ux.epic_20261119.`)로 찾고 새 접두와 겹치지 않는다.
- 필수 게이트 시험 `omikuji moved keys leave no old strings`(ADR-0046)의 `MOVED_UX_KEYS` 를 다시 짠다. `from` 은 지난 증분의 옛 문자열 전부(ADR-0046 짝, ADR-0047 짝, `ux.epic_20261119.*` 32개)이고 `to` 는 모두 `EPIC_20261119_I2_KEYS` 안의 값이다. `from` 은 조각 이어 붙이기로 만든다(이 시험 파일이 스스로 걸리지 않게). 시험은 `from` 마다 소스에서 0건이고 `to` 가 새 목록에 있음을 본다. 앞 증분이 `to` 목록을 둘로 고정해 둔 단언은 이 승인된 요구의 직접 결과로 새 목록에 맞게 바꾼다.
- 현재 `ux-key.ts` 의 지금 모양: `MOVED_SCREEN_01`(`hold_draw`·`sold_out_message` 두 짝)·`MOVED_SCREEN_02_03`(빈 배열)·`MOVED_UX_KEYS`(ADR-0046 두 짝에 위 둘을 펼침). 이 task 가 `to` 를 `uxKeyE20261119I2` 값으로 바꾸고 `ux.epic_20261119.*` 32개 짝을 더한다.

## 3. ADR-0050 2.3 흉 결과의 본편 길 (사본)

- 단일 출처 `showsMainPath(grade)` 는 `HYUNG_GRADES` 에 없는 단계만 참이다. 결과 화면 컴포넌트가 이 값으로 본편 안내 문단·보조 진입 링크 `main_path`·그 위의 line 선을 한 묶음으로 둘지 정한다. 흉이면 묶음 전체를 그리지 않아 `omikuji_saju_cta_view` 도 나지 않는다(이벤트 추적기가 묶음 안에 있다). 단계는 서버 응답이 정하고 화면은 그 값만 쓴다(ADR-0035).
- 길(대운·중운·소운)·보통 결과의 아래쪽 묶음과 이벤트는 앞 증분 그대로다.
- 풀이 문구 풀 자체도 검사한다. 필수 게이트 시험이 흉 단계 문구(시조·풀이·오늘 해 볼 일)에 「불태」 낱말과 숫자 뒤 「원」 이 없고 일곱 단계 모두 모든 항목에 비어 있지 않은 「오늘 해 볼 일」 칸이 있음을 본다. 문구 내용은 바꾸지 않는다. 걸리면 그 문구만 고친다.
- 관측 범위는 라우트가 그리는 본문(`main`)이다. 사이트 공통 틀(머리·바닥)은 바꾸지 않는다(UXDR-0039). 틀 안에 가격·구매 링크가 있으면 고치지 않고 발견 목록에 적는다.
- UXDR-0042: 소흉·중흉·대흉 결과에는 본편 안내와 「생년월일로 교차운세 보기」 를 두지 않는다. 흉 결과 아래쪽에는 이미지 저장·링크 상자·다시 뽑기만 남고 풀이와 「오늘 해 볼 일」 한 줄로 끝나는 위로 풀이는 바꾸지 않는다.

## 4. ADR-0050 2.4 넘침 방지와 측정 (사본)

- `CALM_WRAP`(`min-w-0 break-keep [overflow-wrap:anywhere]`)을 제목·소개·안내·상태·시조·풀이·버튼 문구에 쓴다. `CALM_URL_LINE`(`min-w-0 overflow-hidden text-ellipsis whitespace-nowrap`)은 링크 상자 주소 한 줄에만 쓴다. `CALM_CAPTURE_HOLDER`(`pointer-events-none absolute left-0 top-0 h-0 w-0 overflow-hidden`)는 저장 이미지의 화면 밖 틀을 0×0 상자 안에 두어 문서 폭을 늘리지 않게 한다(`aria-hidden`).
- 시험(필수 게이트, 소스 훑기 `omikuji screens have no overflow-prone classes`): `components/omikuji/` 아래 `.ts`·`.tsx` 와 세 라우트 파일에서 고정 폭 px 클래스(`w-[…px]`·`min-w-[…px]`·`max-w-[…px]`), 음수 margin(`-m[xytblr]?-`), `whitespace-nowrap`(단 `CALM_URL_LINE` 정의 한 곳과 그 사용처만 허용), 인라인 style 의 px `width` 가 0건임을 본다. `calm.ts` 가 세 상수를 비어 있지 않은 문자열로 내고 `CALM_WRAP` 에 `break-keep` 과 `overflow-wrap:anywhere` 가 있음을 본다.
- 폭 375·1280 의 `scrollWidth <= innerWidth` 와 본문 대비 4.5:1 은 jsdom 이 재지 못한다. S5 의 화면 실측(`scripts/sdlc/web/measure.mjs`)과 `ui_lint` 와 이 저장소 `apps/web/scripts/qa/contrast-audit.ts` 가 판정한다. 새 스크립트·새 의존성을 두지 않는다. 색은 테마 토큰 클래스만 쓰고 DESIGN.md 에 없는 색을 더하지 않는다.

## 5. ADR-0050 2.5 이벤트와 개인 값 (사본)

- 이벤트 이름·매개변수·값 표와 보내는 방법은 앞 증분 분석 명세와 ADR-0024·0035·0041·0042·0046·0047 2.6 그대로다. 새 이벤트·새 매개변수가 없다.
- `omikuji_draw` 매개변수는 PRD 의 `grade`·`draw_index`·`input` 셋에 정본이 더한 `visit` 까지 넷이다. 시험은 「셋이 모두 있고 키 집합이 `grade`·`draw_index`·`input`·`visit` 안」 으로 본다.
- 개인 값 검사는 두 겹이다. 구조: 키 집합과 값이 `ANALYTICS_EVENT_PARAM_VALUES` 안인지. 내용: 매개변수 값에 생년월일·소원·브라우저 뽑기 토큰·뽑기 ID·공유 ID·결과 문구·센서 값·연출 단계 이름(`idle`·`shake`·`pull`·`done`)이 글자로 들어가지 않았는지. `input` 의 허용 값 `shake` 가 단계 이름과 글자가 같아 내용 검사가 `input` 칸을 건너뛴다.
- 직접 복사 칸은 `textarea` 개수가 0 에서 1 로 느는지로 읽는다. 이 경우 `omikuji_share` 는 나가지 않는다.

## 6. ADR-0050 6절 사본 (이 task 가 바꾸는 것)

```text
apps/web/components/omikuji/ux-key.ts
  export function uxKeyE20261119I2<S extends EpicKeyScreen>(screen: S, element: EpicKeyElement<S>): string   // 앞 증분의 uxKeyE20261119 를 대체한다(옛 함수는 지운다)
  export const EPIC_20261119_I2_KEYS: readonly string[]   // 레지스트리 32개. 앞 증분의 EPIC_20261119_KEYS 를 대체한다
  export const MOVED_UX_KEYS: readonly { readonly from: string; readonly to: string }[]   // from: 지난 증분의 옛 문자열 전부(조각 이어 붙이기), to: 모두 EPIC_20261119_I2_KEYS 안의 값

apps/web/server/omikuji/grades.ts
  export function showsMainPath(grade: OmikujiGrade): boolean   // HYUNG_GRADES 에 없으면 true. 대운·중운·소운·보통 true, 소흉·중흉·대흉 false

apps/web/components/omikuji/OmikujiResult.tsx · OmikujiSajuCta.tsx · OmikujiResultActions.tsx · OmikujiShareBox.tsx · OmikujiSaveButton.tsx   // 시그니처·props 그대로
  // showsMainPath(grade) 가 false 면 본편 안내 문단·main_path·그 위 line 선과 omikuji_saju_cta_view 추적기를 그리지 않는다
  // Key 02 열세 개를 uxKeyE20261119I2 로 달고 CALM_WRAP·CALM_URL_LINE·CALM_CAPTURE_HOLDER 를 쓴다

apps/web/app/[locale]/omikuji/page.tsx · result/[day]/[n]/page.tsx · s/[shareId]/page.tsx   // 공유 페이지 Key 03 일곱 개를 uxKeyE20261119I2 로 단다. 산통 묶음 부모에 overflow-x-clip(TASK-1)

// 시험(비인수, 필수 게이트) apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i2.test.ts (TASK-1 이 파일을 만들었다)
  it: 'omikuji i2 keys unique and complete'            // EPIC_20261119_I2_KEYS 32개·중복 없음·'ux.epic_20261119_i2.' 로 시작·keys.md 2절과 같은 값. 앞 증분 'omikuji epic keys unique' 를 대체
  it: 'omikuji moved keys leave no old strings'        // from 마다 소스 0건, to 는 새 목록 안. 이 시험 파일 자신은 조각 이어 붙이기로 걸리지 않음
  it: 'omikuji main path only for non-hyung grades'    // showsMainPath 가 일곱 단계에서 길·보통 true 와 흉 셋 false
  it: 'omikuji hyung pool has no burn or price words'  // 흉 단계 문구에 「불태」·숫자 뒤 「원」 0건, 일곱 단계 모든 항목에 비어 있지 않은 「오늘 해 볼 일」
  it: 'omikuji screens have no overflow-prone classes' // 소스 훑기. 고정 폭 px·음수 margin·nowrap(허용 한 곳 밖)·인라인 px width 0건, calm.ts 세 상수 비어 있지 않음, CALM_WRAP 에 break-keep·overflow-wrap:anywhere
  it: 'omikuji draw params exclude personal values'    // input 은 구조 겹만 보고 나머지 칸은 내용 겹(개인 값·연출 단계 이름)을 본다
```
