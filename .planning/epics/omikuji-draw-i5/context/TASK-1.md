# TASK-1 설계 사본

TASK-1(옛 Key 정리·흉 끝맺음 기준·저장 상태 문단·이벤트 규격 확인) 워커가 읽는다. 인용(`> `)은 원문 그대로이고 S4a 주는 따로 적는다. 6절 시그니처는 `context/TASK-0a.md` 1절, 이 task 가 `tested-by` 로 가진 자동 TC(001·002·003·007·008·009)의 원문은 `context/TASK-0d.md` 2절이다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0046-close-i4-findings.md | 52043f3cb9ea4cd13b30257fe9e811d881a3fea5 |
| decisions/uxdr/0038-save-status-single-place.md | b5a57deacb717de4fe8fa130cc5079c9fdf3bab2 |
| epics/omikuji-draw-i5/test-plan.md | 5e17525bd925c8d7eca40ec1208d1153236f1999 |
| epics/omikuji-draw-i5/analytics-spec.md | b18a00073572dd731ff3bd7ca4f43ae647084cdc |

## 1. ADR-0046 2.1 옛 UX Key 정리와 Key 이동(원문)

> - 앞 증분 인수 시험 `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts` 가 「꾹 눌러서 뽑기」 를 찾는 Key 는 `ux.omikuji_draw_i4.01.hold_draw` 다(keys.md 1절, `uxKeyI4('01', 'hold_draw')`). 앞 증분 TASK-4(PR #736)가 184번 줄 한 줄을 이미 고쳤을 수 있지만 같은 PR 이 헬퍼 `test/acceptance/omikuji-draw-i2/support/constants.ts` 는 범위 밖이라 고치지 않았다고 적었다(i4 발견). 이 증분은 시험 파일·헬퍼·그 둘이 부르는 모든 곳에서 `ux.omikuji_draw.01.hold_button` 문자열을 없앤다. 이미 없으면 이 줄은 처음부터 통과하는 보존 시험이고 PRD N절도 그렇게 적었다.
> - 이번 증분의 Key 이동은 `ux.omikuji_draw_i3.02.save_status` → `ux.omikuji_draw_i5.02.save_status` 하나다(keys.md, UXDR-0038). 다른 요소는 앞 레지스트리 Key 를 그대로 쓰고 옮기지 않는다. 앞 증분이 Key 를 옮기면서 옛 문자열을 시험에 남긴 일(AC-001 의 원인)을 되풀이하지 않도록, 옮긴 Key 의 옛 문자열이 소스 어디에도 남지 않음을 시험이 막는다.
> - 막는 방법: 필수 게이트(비인수) 시험 `omikuji moved keys leave no old strings` 가 `MOVED_UX_KEYS`(옛 문자열 → 새 문자열 쌍의 목록) 각각의 옛 문자열을 `apps/web` 소스(`.ts`·`.tsx`·`.mts`)와 저장소 루트 `test/`·`integration_test/` 아래 시험 파일에서 찾아 0건임을 본다. 훑는 범위에서 `node_modules`·`.next`·`.open-next`·`dist`·`coverage` 와 이 시험 파일 자신을 뺀다. 이 시험 파일이 옛 문자열을 코드에 글자째 적으면 스스로 걸리므로 목록의 옛 문자열은 조각 이어 붙이기(`['ux.omikuji_draw', '01', 'hold_button'].join('.')`)로 만든다. 목록은 둘이다: `hold_button`(i2 Key)과 `save_status`(i3 Key).
> - `uxKeyI5(screen, element)` 를 `components/omikuji/ux-key.ts` 에 더한다(6절). 허용 값은 `('02', 'save_status')` 하나다. 앞 증분이 `uxKeyI3('02', 'save_status')` 로 이 문단을 읽던 시험은 같은 변경에서 `uxKeyI5('02', 'save_status')` 로 이름만 바꾼다. 단언은 바꾸지 않는다.
> - 이 변경은 시험·헬퍼와 Key 상수만 바꾼다. 앞 증분 시험이 옛 Key 대신 다른 이유로 red 면 고치지 않고 발견 목록에 적는다.

S4a 주: `uxKeyI5` 는 TASK-0a 가 채우고 `MOVED_UX_KEYS` 는 TASK-0a 가 빈 배열 스텁으로 둔다(이 task 가 두 쌍으로 채운다). 시험 쪽 이름 바꾸기는 TASK-0d 가 먼저 했다(QA 소유 경로). 이 task 는 시험 파일을 고치지 않는다. 소스 훑기 시험이 읽는 `test/` 에는 TASK-0d 가 이 에픽 시험 파일(조각 이어 붙이기)을 이미 두었으므로 그 파일은 옛 문자열을 글자째 갖지 않는다.

## 2. ADR-0046 2.2 흉 끝맺음 검사의 시험 방식(원문)

> - 앞 증분 발견이 물은 「위반 풀을 넘기는 양성 대조를 본문에 더하는 방식으로 둘지」 의 답은 **그렇게 둔다** 이다. 현재 흉 풀이는 이미 끝맺음 기준을 지켜서(끝 어절 최다 `와요` 3편, `걷혀요` 0편) 현재 풀을 넘기는 단언만으로는 검사가 위반을 잡는지 알 수 없다. 검사가 항상 빈 목록을 돌려줘도 통과하기 때문이다. 그래서 위반 풀을 시험이 직접 만들어 넘기는 양성 대조가 있어야 시험이 검사를 지킨다.
> - 시험 네 경우(순수 함수 시험이라 데이터베이스·시계가 필요 없다): 1. 음성 대조: 현재 운영 풀(`verses.ts` 의 실제 풀)을 넘기면 `hyungClosingViolations` 가 빈 목록이다. 2. 양성(같은 어절): 서로 다른 흉 풀이 네 편의 마지막 어절이 같으면(예: 전부 `와요`) 빈 목록이 아니다. 3. 경계: 같은 마지막 어절이 세 편이면 빈 목록이다(현재 풀이 이미 닿은 값). 4. 양성(걷혀요): 마지막 어절이 `걷혀요` 인 풀이가 한 편이라도 있으면 빈 목록이 아니다.
> - 풀은 `hyungPoolWithClosings(closings)` 가 만든다(6절, `test-support/omikuji.ts`). … 실제 풀의 글자를 바꾸지 않는다(PRD 1절 「지금의 흉 풀이 문구는 바꾸지 않는다」).
> - 상수: `HYUNG_CLOSING_MAX_SAME = 3`(넘으면 위반)이고 `HYUNG_CLOSING_CLEAR_MAX = 0`(걷혀요는 한 편도 허용하지 않는다)이다. ADR-0044 2.5 는 걷혀요를 두 편 이하로 적었으나 앞 증분 구현 결과는 0편 기준을 지켰고 PRD AC-002 가 걷혀요 풀이가 들어오면 위반이라고 적었다. 머지본 상수가 2 이면 첫 task 가 0 으로 맞춘다. 현재 풀에 걷혀요가 0편이라 문구 변경이 없다.
> - 이 시험은 필수 게이트(CIC-0001)에 둔다(`omikuji hyung closing check rejects violations`). 인수 시험(CIC-0002)은 비필수라 검사가 무너져도 머지를 막지 못하기 때문이다. 인수 시험 TC 는 같은 `hyungPoolWithClosings` 를 쓸 수 있다.
> - 수묵화 칸 이름(`inkSrc` ↔ `artSrc`)은 통일하지 않는다(PRD N절, A-omikuji-draw-i5-04). 시험은 `spec.inkSrc ?? spec.artSrc` 로 읽는다.

S4a 주: 머지본 `HYUNG_CLOSING_CLEAR_MAX` 는 2 이고(TASK-0a 기록에서 다시 확인) 이 값을 단언하는 기존 비인수 시험이 있다(`apps/web/server/omikuji/__tests__/omikuji-i4.test.ts:29` `toBe(2)`). 상수를 0 으로 바꾸는 같은 PR 에서 그 단언을 `0` 으로 맞추고 `omikuji-i4-verses.test.ts`(58줄 부근 「걷혀요 N편」 위반 풀 만들기)도 새 기준에서 그대로 통과하는지 확인한다. 기존 시험의 의도(위반을 잡는다)는 바꾸지 않는다. `hyungClosingViolations` 는 이미 `pool` 인자를 받는다.

## 3. ADR-0046 2.3 저장 결과는 한 자리에만(원문)

> - 이미지 저장의 성공·실패 문구는 `OmikujiResultActions` 의 저장 상태 문단 하나가 맡고 Key 는 `ux.omikuji_draw_i5.02.save_status` 다. 문단은 `aria-live="polite"` 이고 `role` 칸이 없다. 별도 알림 띠(`role="alert"`)와 토스트와 다이얼로그를 이 화면 어디에도 그리지 않는다.
> - 문단은 항상 DOM 에 있다. 읽기 프로그램은 이미 있던 `aria-live` 영역의 글이 바뀔 때 읽기 때문에 실패했을 때 처음 만들어 붙이면 읽히지 않을 수 있다. 평소에는 내용이 비어 있고 높이를 차지하지 않는다(요소 자체에 여백·패딩이 없고 위 간격은 글이 있을 때만 준다). `display: none`·`hidden` 으로 숨기지 않는다.
> - 상태: 대기 → 만드는 중(버튼 「이미지를 만드는 중이에요」, 문단은 비움) → 성공(「이미지를 저장했어요」, 체크 아이콘) 또는 실패(「이미지를 만들지 못했어요. 한 번 더 눌러 주세요.」, 느낌표 아이콘). 만드는 중이 끝나면 버튼이 「이미지로 저장」 으로 돌아온다. 실패한 뒤 다시 누르면 문단을 비우고 만드는 중으로 간다. 두 문구와 아이콘 색은 UX-omikuji-draw-i5-02 2절·UXDR-0038 이 정본이다.
> - 저장 실패는 이벤트를 보내지 않는다. 성공한 저장만 `omikuji_share`(`method=image`)를 보낸다(ADR-0042 2.5 그대로).
> - 시험(AC-006): 머지본이 인수 시험에서 저장 실패를 일으키는 진입점을 그대로 쓴다(새 주입 지점을 더하지 않는다). 실패 뒤 `[data-ux-key="ux.omikuji_draw_i5.02.save_status"]` 의 글자가 실패 문구와 같고 `aria-live` 가 `polite` 이며, 문서 전체에서 `[role="alert"]` 가 0개다. 성공 뒤에는 같은 문단이 성공 문구를 쓴다.
> - 앞 증분 구현은 이미 실패 안내를 별도 띠에서 이 문단으로 옮겼다(i4 발견, TASK-1 PR #737). 이 증분의 구현 일은 Key 문자열 이동(2.1)과 `role="alert"` 가 남은 곳이 없음의 확인이다. 이미 같다면 TC 만 더한다.

UXDR-0038 2절 부연(원문 발췌): 「저장 상태 문단: 자리는 저장 버튼 바로 아래, 저장 안내 한 줄 위다. 평소에는 비어 줄 높이를 차지하지 않는다. `aria-live="polite"` 이고 같은 문단이 성공·실패 문구를 맡는다. 실패 문구는 「이미지를 만들지 못했어요. 한 번 더 눌러 주세요.」, 14px 600 `split` 글자와 느낌표 아이콘이다. 성공 문구는 「이미지를 저장했어요」, `text` 글자와 체크 아이콘이다. 색만으로 알리지 않고 아이콘 모양과 글자가 함께 알린다. 문단은 ink 바탕 위에 둔다(`split` 은 ink-soft 위 4.40:1 로 미달). 저장 실패는 이벤트를 보내지 않는다.」

S4a 주(머지본과의 차이): 머지본 `OmikujiSaveButton.tsx` 의 저장 상태 문단은 `uxKeyI3("02","save_status")`·`aria-live="polite"` 이고 클래스에 `empty:hidden`(비면 `display: none`)이 있어 위 「숨기지 않는다」 와 어긋난다. 바깥 `div` 가 `flex flex-col gap-2` 라 문단이 비어도 간격 8px 이 생긴다. 이 task 는 Key 를 `uxKeyI5("02","save_status")` 로 옮기고 `empty:hidden` 을 없애고 위 간격을 글이 있을 때만 주게 고친다(예: 바깥 `gap` 을 걷고 문단에 `mt-2` 를 글이 있을 때만 붙인다). 문구 칸(`copy.saveDone`·`copy.saveFailed`)은 그대로다. 아이콘이 이미 있으면 유지하고 없으면 UX-omikuji-draw-i5-02 화면 명세의 모양을 따른다. `OmikujiDrawPanel.tsx` 의 `role="alert"`(`fail_message`)는 뽑기 화면의 뽑기 실패 안내라 이 task 가 고치지 않는다. 결과 화면 컴포넌트(`OmikujiResult*.tsx`·`OmikujiShareBox.tsx`·`OmikujiSajuCta.tsx`)에 `role="alert"` 가 남아 있지 않은지 `rg -n 'role="alert"' apps/web/components/omikuji` 로 확인한다.

## 4. ADR-0046 2.5 수묵화(원문, 코드 변경 없음)

> - 코드를 바꾸지 않는다. 수묵화 일곱 장(`apps/web/public/omikuji/ink/<grade>.webp`, 1200×600)과 저장 이미지 그리기는 ADR-0044 2.3 이 정한 그대로다. 앞 증분의 필수 게이트 시험 `omikuji ink assets exist` 가 파일 규격(머리·2:1·가로 1200 이상·200KB 이하)을 지키고 `<img>` 틀(`aspect-ratio: 2 / 1`)이 그림이 오기 전 자리를 확보한다.
> - 사람이 보는 것: iOS 사파리와 앱 내 브라우저 하나에서 일곱 단계를 하나씩 뽑아 결과 화면과 저장 이미지를 열어 그림이 보이고 깨진 그림·대체 글이 없는지, 먹 농담과 붓 맛이 쓸 만한지. 서명이 반려되면 그림을 다시 그리는 일은 새 질문이다(PRD N절, A-omikuji-draw-i5-05).

## 5. ADR-0046 2.6 지표 이벤트(원문)

> - 이벤트 이름·매개변수·값 표와 보내는 방법은 앞 증분 분석 명세(`epics/omikuji-draw-i3/analytics-spec.md`)와 ADR-0024·0035·0041·0042 그대로다. 새 이벤트도 새 매개변수도 없다(PRD 4절). 이 증분이 닫는 일은 그 규격이 지켜지는지 시험으로 고정하는 것이다.
> - 이름과 매개변수(AC-007): `omikuji_draw` 는 `grade`·`draw_index`·`input` 에 더해 앞 증분이 더한 `visit` 을 보낸다. 한 번 뽑으면 한 번 나간다. `omikuji_share` 는 `grade`·`method` 둘뿐이고 이미지 저장·링크 복사·기기 공유가 각각 한 번 낸다. 저장 실패·직접 복사 칸이 열린 경우·시스템 공유 취소에는 나지 않는다(ADR-0042 2.5).
> - 개인 값 부재(AC-008)는 두 겹으로 시험한다. ① 구조: 이벤트 4종이 보낸 매개변수의 키가 분석 명세가 정한 키 집합 안이고 값이 `ANALYTICS_EVENT_PARAM_VALUES` 의 그 키 허용 값 안이다. ② 내용: 시험 세계가 만든 금지 값이 `JSON.stringify` 한 매개변수 어디에도 글자로 없다.
> - 판단: PRD AC-007 은 `omikuji_draw` 의 매개변수를 셋으로 적었지만 정본인 앞 증분 분석 명세에는 `visit` 이 있고 머지본이 보낸다. `visit` 을 걷으면 판정 기준(criteria.json MET-omikuji-draw-i5-01)이 재방문을 셀 수 없다. 그래서 AC-007 의 관측 단언은 「셋이 모두 있고 키 집합이 `grade`·`draw_index`·`input`·`visit` 안」 이다.

S4a 주: 이 task 는 이벤트 코드를 바꾸지 않는다. TC-007·008·009 는 `baseline: green` 이라 이 task 전후 통과해야 한다. 쓰는 시점(TASK-0d)에 red 였다면 앞 증분 코드의 결함이므로 이 task 가 `apps/web/lib/analytics/`·결과 화면 컴포넌트를 고쳐 닫는다.

## 6. 이 task 의 비인수 필수 게이트 시험(ADR-0046 6절 원문 발췌)

> ```text
> apps/web/server/omikuji/__tests__/omikuji-i5.test.ts
>   it: 'omikuji moved keys leave no old strings'            // 2.1. MOVED_UX_KEYS 의 from 마다 apps/web 소스와 test/·integration_test/ 시험 파일에서 0건(이 파일·빌드 산출물 제외)
>   it: 'omikuji hyung closing check rejects violations'     // 2.2. 음성(실제 풀) 빈 목록, 양성 4편 같은 어절, 경계 3편 빈 목록, 양성 걷혀요 1편
> ```

S4a 주: ADR 6절은 이 파일에 `omikuji sound unlock is silent and runs once` 도 적었지만 병렬 task 가 같은 파일을 고치지 않게 TASK-2 가 `omikuji-i5-sound.test.ts` 에 둔다(`it` 이름은 그대로). 소스 훑기는 `node:fs` 로 읽고 네트워크·git 을 쓰지 않는다. 훑는 범위에 이 시험 파일 자신과 `__tests__` 밖 산출물(`.next`·`.open-next`·`dist`·`coverage`·`node_modules`)을 뺀다.

## 7. TC-omikuji-draw-i5-010(원문, device_manual)

### TC-omikuji-draw-i5-010 실기기에서 일곱 단계 수묵화가 결과 화면과 저장 이미지에서 보이고 먹 농담과 붓 맛이 쓸 만하다
verifies: AC-omikuji-draw-i5-003; oracle: device_manual; web-path: /omikuji

> - 전제: HTTPS 로 열리는 미리보기 배포(또는 운영과 같은 로컬 운영 빌드를 HTTPS 로 연 주소)에 이 에픽 커밋(앞 증분 코드 포함)이 올라가 있다. iPhone(iOS Safari 최신 판) 한 대와 카카오톡 앱 내 브라우저(또는 다른 앱 내 브라우저) 하나. … 서명에 기기·OS·브라우저 판과 연 단계 일곱을 적는다. 이 서명이 ADR-0046 2.7 배포 전 ② 의 수묵화 서명 기록을 겸한다.
> - 동작: (1) iPhone Safari 에서 일곱 단계 결과를 하나씩 열어 화선지 판 안 수묵화를 본다. (2) 단계마다 「이미지로 저장」 을 눌러 저장 이미지를 사진 앱(또는 공유 시트)에서 연다. (3) 카카오톡 앱 내 브라우저에서 한두 단계로 (1)(2) 를 되풀이한다. (4) 서명자가 먹 농담과 붓 맛을 한 줄로 적는다.
> - 관측 결과: (1) 일곱 단계 모두 수묵화가 보이고 깨진 그림 아이콘이나 대체 글이 보이지 않으며 그림 틀이 가로로 넘치지 않는다. (2) 저장 이미지에 단계 이름·시조 세 줄·수묵화·풀이 첫 문장·「오늘 해 볼 일」 한 줄·「교차운세 crossfate.app」 이 보이고 수묵화가 깨지거나 빠지지 않으며 생년월일·소원이 없다. (3) 앱 내 브라우저에서도 (1)(2) 와 같다. (4) 서명자가 먹 농담과 붓 맛을 「받아들인다/받아들이지 않는다」 로 적고 한 줄 근거를 붙인다. 기기 이름·브라우저 이름·pass 나 fail 이 서명에 있다. 반려되면 그림을 다시 그리는 일은 이 증분 밖의 새 질문이다(PRD N절).
