# TASK-3 설계 사본

TASK-3(이미지 저장·링크 상자·직접 복사·저장과 공유 이벤트·처리방침 확인) 워커와 그 TC 를 쓰는 TASK-0d 워커가 읽는다. 인용(`> `)은 원문 그대로이고 S4a 주는 따로 적는다. 6절 시그니처와 2.8(처리방침 판)은 `context/TASK-0a.md` 2·3절, 이벤트 규칙(2.6)은 `context/TASK-1.md` 1절, 결과 화면 차례(2.4)는 `context/TASK-2.md` 1절, 테스트 계획 공통 규칙은 `context/TASK-0d.md` 1절, 화면 요지와 문구 표는 `brief.md` 4.2 다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0042-result-share-launch.md | a00e34861a8aef4a8dac528b0e6609f9b49654d8 |
| epics/omikuji-draw-i3/test-plan.md | fd2d9269768faf3fe9708cea5b5729356633d7d7 |
| epics/omikuji-draw-i3/ux/keys.md | bb2439c87f9462772cb356759f6834dfa27790c0 |
| decisions/uxdr/0034-result-without-burn.md | 68c272fe3adb96130745de7ca7381c83bd26b044 |

## 1. ADR-0042 2.5(원문)

### 2.5 저장·링크 공유·직접 복사(REQ-003, AC-003)

> - 결과 이미지는 ADR-0035 2.7 그대로 브라우저 캔버스다(4절 A 가 기각한 대안 참조). `buildShareImageSpec(view)` 가 그릴 입력(단계 이름, 시조 세 줄, 풀이 요약, 「오늘 해 볼 일: …」, 수묵화 주소, 표기 「교차운세 crossfate.app」)을 순수 함수로 내고 `ShareImageSpec` 에는 토큰·뽑기 ID·공유 ID·날짜·회차·남은 횟수 칸이 없다. 크기 1080×1350, PNG. 낙관은 단계 이름으로 그린다. 글꼴은 `brush-font.ts` 가 준 family 를 `document.fonts.load` 로 기다리고 수묵화는 `decode()` 로 기다린다(같은 출처라 캔버스가 오염되지 않는다).
> - 미리 그리기: 결과 화면이 `OmikujiShareImageProvider` 로 저장 버튼과 링크 상자를 감싼다. 저장 버튼이 처음 화면에 들어올 때 `renderShareImage` 를 한 번 돌려 `Promise<Blob>` 을 붙잡고 저장·「공유」 가 같은 값을 쓴다(iOS 의 사용자 동작 안 공유 조건).
> - 저장(`OmikujiSaveButton`): ADR-0035 2.7 의 `saveShareImage` 그대로(iOS 이고 `canShare({ files })` 면 `navigator.share({ files })`, 아니면 `a[download]`). 파일 이름 `crossfate-omikuji.png`. `saved` 면 「이미지를 저장했어요」(`aria-live="polite"`)와 `omikuji_share`(`image`), `cancelled` 면 아무것도 없고, throw 면 `save_status` 안내 띠(`role="alert"`)이고 이벤트가 없다. 만드는 동안 글자는 「이미지를 만드는 중이에요」, `aria-disabled="true"`, 묶음 `aria-busy`.
> - 공유 주소: `omikujiShareUrl(getSiteOrigin(), shareId)` = `<운영 주소>/omikuji/s/<공유 ID>?utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i3`(ADR-0041 2.3 꼴, `utm_campaign` 만 이 에픽 key). 공유 ID 는 결과 화면 서버 렌더가 `ensureShareId` 로 붙여 같은 뽑기는 늘 같다. 상자 한 줄은 `displayShareUrl`(`https://` 를 뗀 글), 복사·공유·직접 복사 칸은 전체 주소다. 이 주소를 utm 없이 열면 ADR-0041 2.3 의 공유 페이지(200)다.
> - 「링크 복사」(`copy_link`): `copyShareUrl(url)` 이 `navigator.clipboard.writeText` 를 부른다. 성공(`copied`)이면 글자가 2초 동안 「링크를 복사했어요」 이고 `omikuji_share`(`link`). `navigator.clipboard` 가 없거나 reject 면 `denied` 이고 이벤트 없이 copy_manual 상태로 간다.
> - copy_manual: 링크 상자 안 버튼 줄 아래에 `copy_manual_note`(`role="status"`, 「링크를 자동으로 복사하지 못했어요. 아래 주소를 선택해서 직접 복사해 주세요.」)와 `copy_manual_field`(읽기 전용 `textarea`, `aria-label="공유 주소"`, 값은 전체 주소)를 그린다. 그린 직후 `focus()` 와 `select()`(`setSelectionRange(0, value.length)`) 를 부른다. 다른 공유를 마치거나 화면을 떠날 때까지 남는다. 버튼 글자는 「링크 복사」 그대로다.
> - 「공유」(`native_share`): `canNativeShare()`(= `typeof navigator.share === 'function'`)가 참이면 보이는 버튼이고, 누르면 미리 그린 이미지가 준비됐고 `canShare({ files })` 가 참일 때 `{ files: [File], url }`, 아니면 `{ url }` 로 `navigator.share` 를 한 번 부른다. 끝나면 `omikuji_share`(`native`), `AbortError` 면 이벤트 없음, 그 밖 reject 는 이벤트 없음. `navigator.share` 가 없으면 버튼은 같은 자리에 있고 누르면 「링크 복사」 와 같은 처리다(성공이면 `link`, 거부면 copy_manual).
> - 결과 화면 offline 은 na 다(UX 명세). 저장은 브라우저 안에서 끝나고 링크 공유는 주소만 쓴다.

S4a 주: 「공유」 버튼은 `navigator.share` 가 있든 없든 같은 자리에 1개 있다(TC-006 (5)·(6), TC-007 (다)). 머지본 `share-image.ts` 의 `SHARE_IMAGE_SIZE`·`ShareImageSpec`·`isIosLike` 는 그대로 있고 `buildShareImageSpec`·`renderShareImage`·`saveShareImage` 가 스텁이다. `OMIKUJI_BRUSH_FONT_FAMILY` 는 지금 `"serif"` 다. `brush-font.ts` 의 family 로 맞춘다. 수묵화 파일(`public/omikuji/ink/`)이 S4a 때 없다. 그림 `decode()` 가 실패해도 글은 찍고 저장을 실패로 만들지 않는다. UXDR-0034 의 직접 복사 칸 꼴: 링크 상자 안 버튼 줄 아래 line 구분선 → 정보 아이콘과 굵은 안내 → 읽기 전용 `textarea`(card 바탕, border 1px, 반경 12, 16px, 줄바꿈). 실패 토스트를 띄우지 않는다. 문구는 `OMIKUJI_RESULT_COPY_KO` 의 `saveButton`·`saveBusy`·`saveNote`·`saveDone`·`saveFailed`·`shareBoxLabel`·`shareButton`·`copyButton`·`copyDone`·`copyManualNote`·`copyManualFieldLabel`·`imageFooter` 를 쓴다.

## 2. keys.md 가운데 이 task 의 Key(원문 발췌)

> | uxkey:ux.omikuji_draw_i3.02.save_image | UX-omikuji-draw-i3-02 | 「이미지로 저장」 주 버튼. 이미지 파일 1개를 만든다. 만드는 동안 글자가 바뀌고 눌리지 않는다 |
> | uxkey:ux.omikuji_draw_i3.02.save_status | UX-omikuji-draw-i3-02 | 저장 결과 문구. 평소에는 비어 있고 성공(`aria-live="polite"`)·실패(`role="alert"`)가 같은 Key 에 다른 문구다 |
> | uxkey:ux.omikuji_draw_i3.02.share_box | UX-omikuji-draw-i3-02 | 공유 링크 상자(DESIGN.md 링크 상자). 보이면 `omikuji_share_view` 판단에 쓴다 |
> | uxkey:ux.omikuji_draw_i3.02.share_url | UX-omikuji-draw-i3-02 | 상자 안에 보이는 결과별 공유 페이지 주소 한 줄(`utm_source=omikuji_share` 포함, 뽑기 토큰·뽑기 ID 없음) |
> | uxkey:ux.omikuji_draw_i3.02.native_share | UX-omikuji-draw-i3-02 | 「공유」 버튼. `navigator.share` 가 있으면 결과 이미지 파일이나 공유 주소로 1번 부른다. 없으면 링크 복사로 대신한다 |
> | uxkey:ux.omikuji_draw_i3.02.copy_link | UX-omikuji-draw-i3-02 | 「링크 복사」 버튼. 클립보드에 공유 주소. 쓰기가 거부되면 직접 복사 칸을 연다 |
> | uxkey:ux.omikuji_draw_i3.02.copy_manual_note | UX-omikuji-draw-i3-02 | 클립보드 쓰기가 거부됐을 때의 안내 문장(`role="status"`). 평소에는 없다 |
> | uxkey:ux.omikuji_draw_i3.02.copy_manual_field | UX-omikuji-draw-i3-02 | 직접 복사 칸(읽기 전용 `textarea`, 접근 가능한 이름 「공유 주소」). 공유 주소 전체를 담고 열릴 때 포커스를 받아 전체가 선택된다. 평소에는 없다 |

S4a 주: `omikuji_share_view` 는 ADR 2.6·analytics-spec 대로 저장 버튼(`save_image`)이 처음 절반 이상 보일 때 보낸다(TC-010 (2)가 `reveal(02.save_image, …)` 로 본다).

## 3. TC 원문

> ### TC-omikuji-draw-i3-006 저장 이미지 입력에 식별자가 없고 링크 공유는 utm 을 단 결과별 공유 페이지 주소이며 두 번 눌러도 공유 ID 가 같고 시스템 공유를 1번 부른다
> verifies: AC-omikuji-draw-i3-003; oracle: widget
>
> - 전제: 1절 「시험 세계」(memory)·「결과 화면 렌더」·「공유 주소 꼴」·「개인정보 대조」·「캔버스·내려받기 대역」·「클립보드·시스템 공유 대역」. 기록 `rec = seed(TOKEN_A, DAY0, drawIndex 2, 'jungun')`, `v = verseFor('jungun', rec.verseNo)`. 문구 상수 `이미지로 저장`·`이미지를 저장했어요`·`링크를 복사했어요`·`친구에게 이 결과 보내기`·`교차운세 crossfate.app` 이 `OMIKUJI_RESULT_COPY_KO.saveButton`·`.saveDone`·`.copyDone`·`.shareBoxLabel`·`.imageFooter` 와 같은지 먼저 본다.
> - 동작: (1) `view = await loadResultView(TOKEN_A, DAY0, 2, pd(world, TOKEN_A))` 로 `spec = buildShareImageSpec(view)` 를 만들고 `await renderShareImage(spec)` 를 부른다. (2) 시스템 공유 없음·클립보드 허용 문맥에서 결과 화면을 렌더하고 `02.save_image` 를 눌러 끝나기를 기다린다. (3) 같은 화면에서 `02.copy_link` 를 누르고 2100ms 를 앞당긴 뒤 한 번 더 누른다. (4) 결과 화면을 새로고침해 `02.copy_link` 를 누른다. (5) 시스템 공유 없음 문맥의 같은 화면에서 `02.native_share` 를 누른다. (6) 시스템 공유 있음 문맥에서 새로 렌더해 `02.native_share` 를 누른다.
> - 관측 결과: (1) `JSON.stringify(spec)` 에 `leaks(rec)` 과 `DAY0` 이 새지 않는다. 모은 `fillText` 글을 이은 글의 `squash` 에 `squash('중운')`·`squash(v.chojang)`·`squash(v.jungjang)`·`squash(v.jongjang)`·`squash(firstSentence(v.reading))` 이 들어 있고 `leaks(rec)` 이 새지 않으며 `drawImage` 의 `src` 경로가 `view.inkSrc` 의 경로다. 캔버스 크기가 `SHARE_IMAGE_SIZE` 다. (2) `toBlob` 이 1번, `URL.createObjectURL` 이 `type` 이 `image/png` 인 Blob 으로 1번 불리고 그 주소를 단 `a` 의 `click` 이 1번이며 그 `download` 가 `crossfate-omikuji.png` 다. `02.save_status` 글이 저장 성공 상수다. (3) `writeText` 가 두 번 불리고 두 인자 `u1`·`u2` 를 `new URL(u)` 로 읽으면 `origin` 이 `PROD_ORIGIN`, `pathname` 이 `SHARE_PATH_RE` 에 맞고 `searchParams.get('utm_source')` 가 `omikuji_share` 다. `shareIdOf(u1) === shareIdOf(u2)` 이고 그 ID 가 `rec.drawId`·`TOKEN_A` 와 다르며 둘을 담지 않는다. `u1` 에 `leaks(rec)` 이 새지 않는다. 첫 누름 직후 `02.copy_link` 글이 복사 완료 상수이고 2100ms 뒤 `링크 복사` 로 돌아온다. `02.share_box` 안의 이름 글이 링크 상자 이름 상수이고 `02.share_url` 글이 `u1` 에서 `https://` 를 뗀 글이다. (4) 새 렌더에서 복사한 주소의 `shareIdOf` 가 (3) 과 같다. (5) `02.native_share` 가 1개이고 누르면 `writeText` 가 한 번 더 불리며 인자의 `shareIdOf` 가 (3) 과 같다. (6) `02.native_share` 가 1개이고 `navigator.share` 가 정확히 1번 불린다. 인자에 `files` 가 있으면 1개의 `image/png` 파일이고 `url` 이 있으면 `shareIdOf(url)` 이 (3) 과 같으며 `utm_source` 가 `omikuji_share` 다. 둘 가운데 하나 이상이 있다.

S4a 주: (1)의 `drawImage` 단언은 수묵화를 그리는 호출이 있어야 선다. 캔버스 대역은 `decode` 를 resolve 로 바꾸므로 시험에서는 그림이 늘 그려진다. 실제 파일이 없을 때의 처리(그림 자리 비움)는 `decode()` 가 reject 될 때만 탄다.

> ### TC-omikuji-draw-i3-007 클립보드 쓰기가 막히면 링크 상자 안에 안내와 같은 주소 전체를 선택한 직접 복사 칸이 열린다
> verifies: AC-omikuji-draw-i3-003; oracle: widget
>
> - 전제: 1절 「시험 세계」(memory)·「결과 화면 렌더」·「공유 주소 꼴」·「클립보드·시스템 공유 대역」(시스템 공유 없음). 기록 `rec = seed(TOKEN_A, DAY0, drawIndex 1, 'daehyung')`. 문구 상수 `링크를 자동으로 복사하지 못했어요. 아래 주소를 선택해서 직접 복사해 주세요.`·`공유 주소` 가 `OMIKUJI_RESULT_COPY_KO.copyManualNote`·`.copyManualFieldLabel` 과 같은지 먼저 본다. 대조 주소 `U = omikujiShareUrl(PROD_ORIGIN, await sid(rec))`.
> - 동작: (가) 클립보드 거부 문맥에서 결과 화면을 렌더하고 적은 뒤 `02.copy_link` 를 누르고 마이크로태스크를 비운다. 2100ms 를 앞당긴 뒤 다시 적는다. (나) 클립보드 없음 문맥에서 새로 렌더해 `02.copy_link` 를 누른다. (다) 클립보드 거부 문맥에서 새로 렌더해 `02.native_share` 를 누른다(시스템 공유 없음이라 복사로 대신한다).
> - 관측 결과: (가) 누르기 전 `02.copy_manual_note`·`02.copy_manual_field` 가 0개다. 누른 뒤 `writeText` 가 1번 불렸고, `02.share_box` 안에 `02.copy_manual_note` 가 1개이고 `role` 이 `status` 이며 글이 안내 상수다. `02.copy_manual_field` 가 1개이고 `textarea` 이며 `readOnly` 가 참, 접근 가능한 이름(`aria-label`)이 `공유 주소`, `value` 가 `U` 와 같다(`https://` 를 붙인 전체 주소, `utm_source=omikuji_share` 포함). `document.activeElement` 가 그 칸이고 `selectionStart` 가 0, `selectionEnd` 가 `value.length` 다. 문서 순서가 `02.copy_link` → `02.copy_manual_note` → `02.copy_manual_field` 다. `02.copy_link` 글이 `링크 복사` 그대로다. 2100ms 뒤에도 두 요소가 남아 있다. (나)·(다) 도 (가) 와 같은 두 요소·같은 `value`·같은 포커스와 선택이다. 세 경우 모두 화면에 `role="alert"` 인 요소가 새로 생기지 않는다(실패 토스트가 아니라 할 일을 준다, UXDR-0034).

> ### TC-omikuji-draw-i3-010 결과 화면의 저장 버튼과 본편 길이 보이면 보기 이벤트가, 저장·복사·시스템 공유와 본편 길 누름 뒤 그 이벤트가 1건씩 나가고 실패·거부·동의 전·셋 밖 값은 나가지 않는다
> verifies: AC-omikuji-draw-i3-004; oracle: widget; observes: EVT-omikuji-draw-i3-01, EVT-omikuji-draw-i3-02, EVT-omikuji-draw-i3-03, EVT-omikuji-draw-i3-04, EVT-omikuji-draw-i3-05, EVT-omikuji-draw-i3-06
>
> - 전제: 1절 「GA4 대역」·「화면에 들어옴」·「결과 화면 렌더」·「캔버스·내려받기 대역」·「클립보드·시스템 공유 대역」·「이동」. 기록 `rec = seed(TOKEN_A, DAY0, drawIndex 1, 'junghyung')`. `ANALYTICS_EVENT_PARAMS.omikuji_share_view`·`.omikuji_saju_cta_view`·`.omikuji_saju_cta_click` 이 `['grade']`, `.omikuji_share` 가 `['grade', 'method']`, `.omikuji_shared_view` 가 `['grade']` 인지, `ANALYTICS_EVENT_PARAM_VALUES` 의 `omikuji_share.method` 가 `{'image','link','native'}`, `omikuji_draw.visit` 이 `{'first','return','repeat'}`, 여섯 이벤트의 `grade` 가 `GRADES` 집합인지 먼저 본다. 식별자 대조 글은 `leaks(rec)`·`sid(rec)`·그 글의 시조 세 줄과 `reading` 이다. 샘플 공유 ID `SID = 'k7Qm2xPa9cZZ'`.
> - 동작: granted 문맥에서 클립보드 허용·시스템 공유 없음으로 결과 화면을 렌더한다. (1) 아무것도 보이지 않은 채 적는다. (2) `reveal(02.save_image, 0.4)`, 이어서 `reveal(02.save_image, 0.6)` 을 두 번. `reveal(02.saju_cta, 0.6)` 을 두 번. (3) `02.save_image` 를 눌러 저장을 마친다. (4) `02.copy_link` 를 누른다. (5) 시스템 공유 있음 문맥의 새 렌더에서 `02.native_share` 를 누른다. (6) `02.saju_cta` 를 단순 클릭한다. (7) 실패 쪽: 캔버스 `toBlob` 이 `null` 을 내는 새 렌더에서 저장을, 클립보드 거부 문맥의 새 렌더에서 복사를, `navigator.share` 가 `DOMException('', 'AbortError')` 로 reject 하는 새 렌더에서 공유를 누른다. (8) `trackEvent` 를 셋 밖 값으로 한 번씩 부른다: `omikuji_share` 에 `method: 'download'`, `omikuji_draw` 에 `visit: TOKEN_A`, `omikuji_shared_view` 에 `grade: SID`, 정해진 키 밖의 키 `shareId: SID` 를 더한 `omikuji_share_view`. 같은 이벤트를 맞는 값으로도 한 번씩 부른다. (9) 거부 문맥에서 (2)~(4)·(6) 을 되풀이한다.
> - 관측 결과: (1) 다섯 이벤트(`omikuji_share_view`·`omikuji_share`·`omikuji_saju_cta_view`·`omikuji_saju_cta_click`·`omikuji_draw`) 0건(이 화면은 새 발급이 아니다). (2) 0.4 에서 0건, 0.6 첫 번째에서 `omikuji_share_view` 1건 `{ grade: 'junghyung' }`, 두 번째에도 누적 1건이다. `omikuji_saju_cta_view` 도 누적 1건 `{ grade: 'junghyung' }` 이다. (3) `omikuji_share` 1건 `{ grade: 'junghyung', method: 'image' }`. (4) 1건 더 `{ grade: 'junghyung', method: 'link' }`. (5) 그 렌더에서 `{ grade: 'junghyung', method: 'native' }` 1건. (6) `omikuji_saju_cta_click` 1건 `{ grade: 'junghyung' }` 이고 그 기록이 이동 기록보다 앞이다. (7) 세 실패 모두 `omikuji_share` 가 0건이다(클립보드 거부로 직접 복사 칸이 열린 경우 포함). (8) 셋 밖 값을 단 호출의 사용자 정의 매개변수에 그 값이 0번 나온다(그 이벤트가 나가지 않거나 그 칸이 빠진다, ADR-0024 `sanitizeEventParams`). 맞는 값 호출은 각 1건 그대로 나간다. `shareId` 키는 어떤 기록에도 없다. 전체 GA4 기록의 모든 매개변수 값에 식별자 대조 글과 `SID` 가 0번 나온다. (9) 네 이벤트의 GA4 요청 합이 0 이고 이동은 1번, 그 `pathOf` 가 `BIRTH_KO` 다.

S4a 주: (2)·(6)·(9)의 본편 길 이벤트(`omikuji_saju_cta_view`·`omikuji_saju_cta_click`)와 이동은 TASK-2 가 채운 `OmikujiSajuCta` 가 낸다. TASK-3 은 그 파일을 고치지 않는다. (7)의 저장 실패(`toBlob` 이 null)는 `renderShareImage` 가 던지게 해 실패 띠로 간다.

> ### TC-omikuji-draw-i3-015 처리방침 지금 판은 시행일 2026-11-25 이고 바뀐 점 요약·이전 판 링크·뽑기 토큰과 130일 보관이 있으며 이전 판에는 뽑기 문단이 없다
> verifies: AC-omikuji-draw-i3-006; oracle: integration; baseline: green
>
> - 전제: 1절 「경로」. 처리방침 새 판과 지난 판 화면은 앞 증분에서 머지됐고(앞 증분 AC-omikuji-draw-i2-007 pass) 이 증분은 판 내용을 바꾸지 않는다(ADR-0042 2.8). 새 판 시행일 `CUR = '2026-11-25'`, 이전 판 시행일 `PREV = '2026-11-06'`, 이전 판 경로 `PREV_PATH = pathOf(legalHref('ko', PRIVACY_SLUG)) + '/editions/' + PREV`(테스트가 따로 이은 값), 뽑기 표지 `DRAW_MARKS = ['뽑기 토큰', 'omikuji_token']`. 절 글 `sectionText(doc, re)` 는 `h2`·`h3` 가운데 글이 `re` 에 맞는 첫 제목부터 같은 수준 이상의 다음 제목 앞까지의 글이다. 수집 항목 절 `COLLECT_RE = /처리하는 개인정보 항목/`, 보유 기간 절 `KEEP_RE = /(보유|보관).*기간/`. `legalEditionHref('ko', PRIVACY_SLUG, PREV)` 의 `pathOf` 가 `PREV_PATH` 인지 먼저 본다.
> - 동작: (1) 기존 약관 페이지(ADR-0014 `app/[locale]/legal/[slug]/page.tsx` 기본 export)를 `{ locale: 'ko', slug: PRIVACY_SLUG }` 로 렌더하고 그 판 데이터(`pickLegalEdition`)의 시행일을 읽는다. (2) 지난 판 페이지(`app/[locale]/legal/[slug]/editions/[date]` 기본 export)를 `{ locale: 'ko', slug: PRIVACY_SLUG, date: PREV }` 로 렌더한다. (3) `findPastEdition({ locale: 'ko', country: 'KR', slug: PRIVACY_SLUG, effectiveDate: PREV })` 를 부른다.
> - 관측 결과: (1) 지금 판 시행일이 `CUR` 이고 화면에 `2026년 11월 25일` 이나 `2026-11-25` 가 보인다. 첫 `h2` 앞(첫머리)에 바뀐 점 요약 글이 있고 그 안에 `뽑기` 와 `130일` 이 든다. 첫머리에 `pathOf(href)` 가 `PREV_PATH` 인 링크가 1개 있다. `sectionText(doc, COLLECT_RE)` 에 `DRAW_MARKS` 가운데 하나 이상이 들고, `sectionText(doc, KEEP_RE)` 에 `뽑기` 와 `130일` 이 함께 든다. (2) 화면에 `2026년 11월 6일` 이나 `2026-11-06` 이 보이고 `DRAW_MARKS` 가 0번 나온다. (3) null 이 아니고 `effectiveDate` 가 `PREV` 이며 `JSON.stringify(body)` 에 `DRAW_MARKS` 가 0번 나온다.

> ### TC-omikuji-draw-i3-016 main 합치기 뒤 처리방침 지금 판과 이전 판 모두에 8714abcb 가 지운 만 14세 미만 문장이 없다
> verifies: AC-omikuji-draw-i3-006; oracle: integration; baseline: green
>
> - 전제: TC-015 의 `CUR`·`PREV`·페이지 진입점. 지운 문장 `MINOR_SENTENCE` 는 S4a TASK-0a 가 ADR-0042 N절에 옮겨 적은 8714abcb diff 의 지워진 줄 글자를 테스트 안 상수로 그대로 둔 것이다(ADR-0042 2.8). 문장이 여럿이면 배열로 둔다. 거짓 통과를 막으려고 `MINOR_SENTENCE` 가 빈 글이 아니고 `만 14세` 를 담는지 먼저 본다.
> - 동작: (1) 지금 판 페이지를 렌더한다. (2) 지난 판 페이지를 `PREV` 로 렌더한다. (3) `pickLegalEdition` 이 낸 지금 판 본문과 `findPastEdition(... PREV)` 의 본문을 `JSON.stringify` 한다.
> - 관측 결과: (1)·(2) 두 화면의 `norm(textContent)` 에 `norm(MINOR_SENTENCE)` 의 각 문장이 0번 나온다. (3) 두 직렬 글에도 각 문장이 0번 나온다. (1) 의 시행일은 `CUR` 그대로다(문장 정리가 판을 바꾸지 않는다).

S4a 주: `MINOR_SENTENCE` 의 글자는 `impl/TASK-0a.md` (나)에 있다(S4b 는 Product ADR 을 쓰지 못한다). S4a 가 본 Source 에는 `apps/web/i18n/legal/` 어디에도 「만 14세」 가 없었다. TASK-3 은 두 TC 가 마지막 epic root 에서 green 인지 보고 문장이 남은 경우에만 `KR.ko.json` 의 그 문장을 지운다(ADR 2.8).

> ### TC-omikuji-draw-i3-018 실기기에서 저장 이미지가 제대로 찍히고 링크 복사·시스템 공유가 되며 카카오톡 인앱 브라우저에서도 링크를 보낼 수 있다
> verifies: AC-omikuji-draw-i3-003; oracle: device_manual; web-path: /omikuji
>
> - 전제: TC-017 과 같은 배포와 두 기기. 카카오톡이 깔려 있고 나에게 보내기나 시험용 대화방을 쓴다. 서명에 저장한 이미지 두 장(기기마다 하나)과, 인앱 브라우저에서 「링크 복사」 를 누른 뒤의 화면 캡처를 붙인다. 이 서명이 ADR-0042 2.10 배포 전 3 의 저장·링크 복사·직접 복사 칸 실기기 기록을 겸한다.
> - 동작: (1) 각 기기의 기본 브라우저에서 한 번 뽑아 결과 화면에서 「이미지로 저장」 을 누른다(iOS 는 공유 시트에서 「이미지 저장」). 저장한 이미지를 사진 앱에서 연다. (2) 「링크 복사」 를 눌러 카카오톡 대화방에 붙여 보낸다. (3) 「공유」 를 눌러 시스템 공유 시트가 뜨면 카카오톡을 고른다. (4) 대화방에 보낸 뽑기 화면 주소(`/omikuji`)를 카카오톡 안에서 눌러 인앱 브라우저로 열고 한 번 뽑아 결과 화면의 「링크 복사」 를 누른다. 클립보드 쓰기가 되면 대화방에 붙여 보내고, 막혀 직접 복사 칸이 열리면 그 칸의 주소를 길게 눌러 복사해 대화방에 붙여 보낸다.
> - 관측 결과: (1) 이미지에 단계 이름, 붓글씨 꼴로 찍힌 시조 세 줄, 그 단계의 수묵화, 풀이 첫 문장, 「오늘 해 볼 일」 한 줄, 「교차운세 crossfate.app」 이 보이고 잘리거나 겹친 글이 없다. 생년월일·소원·긴 영숫자 문자열이 없다. (2) 보낸 주소가 `/omikuji/s/` 와 12자 공유 ID, `utm_source=omikuji_share` 를 담고 누르면 그 결과의 공유 페이지가 열린다. (3) 공유 시트가 뜨고 카카오톡으로 이미지나 주소가 간다. 시트를 닫아도 오류 문구가 없다. (4) 「링크를 복사했어요」 가 보이거나, 「링크를 자동으로 복사하지 못했어요」 안내와 주소 전체가 선택된 칸이 링크 상자 안에 보인다. 어느 쪽이든 보낸 주소를 누르면 그 결과의 공유 페이지가 열린다.

S4a 주: TC-018 (1)의 「그 단계의 수묵화」 는 수묵화 일곱 장이 epic root 에 커밋돼 있어야 볼 수 있다(INDEX N절 사람 대기).
