# TASK-2 컨텍스트: 화면 다듬기·UX Key 이동·이벤트 규격 시험

원본과 해시(입력 매니페스트 git_blob):

- `decisions/adr/0047-calm-draw-odds-stage.md` 3d554eb8ff87f705cc6b1155c3a20dc1e7c5a734 (2.4~2.6 사본)
- `decisions/uxdr/0039-calm-draw-screens.md` 0666c51ad19b93c7c069f90dbadbb166c2a37ac8 (2절 결정 사본)
- `epics/epic-20261119/ux/keys.md` 2efbf48d6da28d457462994f1e854731643ca169 (Key 32개)
- 이 task 가 green 으로 만드는 TC 원문은 `context/TASK-0a.md` 4절에 있다: TC-001·002·013·014·015·016·017. 시그니처 6절 사본도 같은 파일 1절에 있다.

## 1. ADR-0047 2.4 화면 다듬기(REQ-001, AC-001)

- 범위는 뽑기 화면(`/omikuji`)·결과 화면(`/omikuji/result/<날짜>/<회차>`)·결과별 공유 페이지(`/omikuji/s/<공유 ID>`) 셋이다. 사이트 공통 틀·다른 화면·공통 컴포넌트의 겉모습은 바꾸지 않는다(UXDR-0039 대안 B 거절). 바뀌는 곳은 `components/omikuji/` 와 세 라우트 파일과 테마 파일의 토큰 하나(`rounded.calm`, 반경 8)뿐이다.
- 바탕 빛(살구·라일락 번짐)은 이 세 라우트에서만 쓰지 않는다. 그 빛이 라우트 공통 틀에서 그려지면 세 라우트의 틀 요소에 `data-calm="true"` 를 달고 그 표시가 있는 틀에서만 빛을 끈다. 다른 라우트의 화면은 한 픽셀도 바뀌지 않는다. 빛이 그려지는 자리는 N절 확인 항목이다.
- 컨트롤 클래스 묶음은 `components/omikuji/calm.ts` 상수(`CALM_PRIMARY`·`CALM_OUTLINE`·`CALM_TOGGLE` 등)에 한 번만 두고 세 화면 컴포넌트가 그것을 쓴다. 값은 DESIGN.md 의 `button-primary-calm`(높이 52·17px 600)·`button-outline-calm`(높이 44·14px)·`toggle-calm`(꺼짐·켜짐 테두리 굵기 같음)과 제목 28px·32px 한 굵기 400·읽는 글 행간 1.8 이다. 새 색 리터럴이 없고 DESIGN.md 에 없는 색을 쓰지 않는다.
- 문구는 바꾸지 않는다(UXDR-0039). `OMIKUJI_DRAW_COPY_KO`·`OMIKUJI_RESULT_COPY_KO` 와 해요체 시험이 그대로 보존 시험이다.
- AC-001 관측: 폭 375·1280 의 가로 넘침과 본문 대비는 렌더 환경(jsdom)이 재지 못한다. S5 의 화면 실측(`scripts/sdlc/web/measure.mjs`)과 `ui_lint`(위반 0건)가 판정하고 TC 계획이 진입점을 정한다. 코드가 지키는 구조 조건은 둘이다: 고정 폭(px 단위 `w-[…]`)을 쓰지 않고 틀이 `min-w-0`·`max-w-full` 로 줄어들며, 본문 글자 색은 DESIGN.md 대비 표의 쌍(text/card 14.74, text/ink 13.83, muted/ink 5.50 등)만 쓴다.

## 2. UXDR-0039 2절 결정(겉모습)

- 바탕은 아이보리(ink) 한 색이다. 이 세 화면에는 살구·라일락 번짐을 깔지 않는다.
- 컨트롤은 반경 8 로 통일한다(주 버튼 높이 52·16~17px, 보조·토글 높이 44·14px). 장밋빛 채움은 한 화면에 하나다. 「공유」 같은 보조 행동은 테두리 버튼이고 장밋빛 옅은 면 버튼을 쓰지 않는다(대비 4.24:1 미달).
- 상자를 줄인다. 뽑기 화면은 카드 상자 없이 한 열에 여백과 line 선으로 나눈다. 결과·공유 화면의 화선지 판은 반경 2 의 얇은 판 하나만 남기고 낙관을 40px 정사각(반경 2)으로 줄인다. 「오늘 해 볼 일」 은 면이 아니라 위아래 line 선 한 줄이다. 실패 안내는 card 바탕에 split 1px 테두리·반경 8 상자 하나다.
- 게이지는 높이 8 의 가는 줄이다(border 테두리, 채움 text). 굵은 알약을 걷는다.
- 제목은 28px(결과의 단계 이름은 32px) 한 굵기(400)로 둔다. 제목 서체 Gowun Dodum 의 400 한 굵기만 쓰고 굵은 글자 덧칠을 하지 않는다. 읽는 글은 행간 1.8 로 넓힌다.
- 이 세 화면 밖(메인, 입력, 결제, 유형 페이지 등)은 건드리지 않는다.

## 3. ADR-0047 2.5 UX Key 이동

- 레지스트리(`epics/epic-20261119/ux/keys.md`)의 Key 32개를 그 요소의 `data-ux-key` 로 단다. 코드 Key 는 레지스트리 값에서 `uxkey:` 를 뗀 `ux.epic_20261119.<NN>.<element>` 이고 `uxKeyE20261119(screen, element)` 가 만든다. 허용 값은 레지스트리 32개뿐이다. 요소 하나에는 Key 하나만 달 수 있어서 옮겨 간 요소는 옛 Key 를 잃는다.
- 옛 이름에서 바뀐 짝(ADR-0035 6절 기준. 머지본 실제 옛 문자열은 먼저 확인한다): 결과 화면 `today_task`(옛 `todo_line`)·`share_button`(옛 `native_share`)·`main_path`(옛 `saju_cta`). 나머지는 요소 이름이 같다(화면 01 의 짝은 TASK-1 몫이다). 레지스트리에 없는 요소(`share_box`·`share_url`·`sijo_*`·`redraw_past` 등)는 앞 Key 를 그대로 둔다.
- 앞 증분 시험이 옛 Key 로 같은 요소를 찾던 곳은 같은 커밋에서 새 Key 로 이름만 바꾼다. 단언은 바꾸지 않는다. 옛 문자열이 소스에 남지 않음을 ADR-0046 의 필수 게이트 시험 `omikuji moved keys leave no old strings` 가 막는다. 이 증분은 그 시험의 `MOVED_UX_KEYS` 목록에 이번에 옮긴 짝(옛 → 새)을 더한다. 목록의 옛 문자열은 조각 이어 붙이기로 만든다(이 시험 파일이 스스로 걸리지 않게). 이 task 는 화면 02·03 몫을 `ux-key.ts` 의 `MOVED_SCREEN_02_03`(TASK-0a 가 만든 빈 배열)에 더한다.
- 옮긴 Key 로 앞 증분 시험이 다른 이유로 red 가 되면 고치지 않고 발견 목록에 적는다.

### keys.md 2절 레지스트리 (화면 02·03 열아홉 개)

`ux.epic_20261119.02.` grade_name(단계 이름 `h1`)·result_art(화선지 판)·ink_art(수묵화, 접근 가능한 이름)·reading(풀이 문단)·today_task(「오늘 해 볼 일」 한 줄)·save_image(「이미지로 저장」)·save_status(저장 상태 문단 `aria-live="polite"`)·share_button(링크 상자의 「공유」)·copy_link(「링크 복사」)·redraw(「다시 뽑기(오늘 N번 남음)」)·main_path(「생년월일로 교차운세 보기」)·not_found_title·not_found_link

`ux.epic_20261119.03.` shared_date·grade_name(`h1`)·ink_art·reading_summary·join_draw(「나도 뽑아 보기」)·not_found_title·not_found_link

## 4. ADR-0047 2.6 이벤트(REQ-005, AC-007)

- 이벤트 이름·매개변수·값 표와 보내는 방법은 앞 증분 분석 명세와 ADR-0024·0035·0041·0042·0046 그대로다. 새 이벤트도 새 매개변수도 없다. 이 증분이 하는 일은 연출이 이벤트 시점을 늦출 뿐 이름·횟수·매개변수를 바꾸지 않음을 시험으로 보이는 것이다.
- 판단: PRD AC-007 은 `omikuji_draw` 의 매개변수를 `grade`·`draw_index`·`input` 셋으로 적었지만 머지본과 앞 증분 분석 명세는 판정 기준에 쓰는 `visit` 을 함께 보낸다. `visit` 을 걷으면 앞 증분이 정한 재방문 판정을 못 낸다. 그래서 AC-007 의 단언은 「셋이 모두 있고 키 집합이 `grade`·`draw_index`·`input`·`visit` 안」 이다.
- 개인 값 부재는 ADR-0046 2.6 의 두 겹(구조: 키 집합·허용 값 표, 내용: 금지 값 글자 대조)을 그대로 쓴다. 세 화면(뽑기·결과·공유 페이지)을 돈다.
- MET-epic-20261119-03 의 분모는 GA4 자동 `page_view` 의 경로 `/omikuji` 다(한국어 공개 경로에는 `/ko` 접두가 없다).

## 5. 필수 게이트 시험 둘 (이 task 가 `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-keys.test.ts` 에 쓴다)

- `omikuji epic keys unique`: `EPIC_20261119_KEYS` 32개·중복 없음·`ux.epic_20261119.` 로 시작
- `omikuji moved keys leave no old strings`: ADR-0046 시험을 이번 짝까지 덮게 확장(`MOVED_UX_KEYS` 의 from 마다 소스 0건). 기존 시험 파일 위치는 머지본에서 찾는다.
