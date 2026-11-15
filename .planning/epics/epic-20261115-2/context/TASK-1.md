# TASK-1 설계 사본: 공유·초대 링크 표지(ADR-0034 2.1·2.7, UXDR-0027 2절, TC-001~007)

워커는 Product 저장소를 읽지 못한다. 정본은 아래 원본이다.

| 원본(Product 경로) | git_blob |
|---|---|
| decisions/adr/0034-landing-source-measurement.md | 45f761b1b2d6e5b35df21836235b49302f4de884 |
| decisions/uxdr/0027-share-link-tags.md | 35a6f7810af7b44ae00845a7821aa6f9c04721d8(입력 사본. S3 승인 묶음 blob 은 f68cb31814e91c354e7ad350a76ebcad0b810c2f, 차이는 frontmatter `approval` 칸뿐) |
| epics/epic-20261115-2/test-plan.md | e3e03535bdcc0ec459f812a332d6d34f340a75ae |
| epics/epic-20261115-2/ux/keys.md | e3f32fbf539a9399d707adbf92e7526c9af20da2 |

시그니처 원문(`share-tag.ts`·`test-support/share-capture.ts`)은 `context/TASK-0a.md` 2절, S4a 가 본 부품 경로·카카오 호출 꼴은 같은 파일 4절이다. 화면 명세 원문은 `brief.md` 4.1~4.4 절이다.

## 1. ADR-0034 2.1 공유·초대 링크 표지(원문)

- 순수 모듈 `apps/web/lib/traffic/share-tag.ts`(브라우저·서버 공용). `tagShareUrl(url, method)` 가 `utm_source`=`method`(`kakao`·`copy`·`native`), `utm_medium`=`share`, `utm_campaign`=`shareCampaignOf(url)` 을 이 순서로 쿼리 끝(해시 앞)에 붙인다.
- 자리 값은 링크 경로에서 정한다(`shareCampaignOf`). 로캘 접두를 뗀 첫 마디가 `result` 면 `result`, `match`·`invite` 면 `match`, `group` 이면 `group`(그룹 들어오기 `/group/<id>/join` 포함)이다. 그 밖이면 `null` 이고 링크를 바꾸지 않는다. 부품에 자리 인자를 더하지 않으므로 `ShareBar`·`InviteLink`·`LinkActions` 의 props 와 호출부가 그대로다.
- 이미 있는 `utm_source`·`utm_medium`·`utm_campaign` 은 모두 지우고 새 값 한 벌만 둔다. 나머지 쿼리 조각은 원문 글자 그대로(다시 인코딩하지 않고) 순서대로 남기고 경로·해시도 그대로다. `URLSearchParams` 로 다시 쓰지 않는 것은 다른 쿼리의 인코딩이 바뀌어 AC-epic-20261115-2-001 의 「utm 셋을 뺀 주소가 같다」 가 깨지지 않게 하려는 것이다. `stripShareTag(url)` 은 그 역(셋만 지움)이다.
- 부르는 자리: 버튼을 누를 때 공유 동작에 넘기기 직전. 상자에 글로 보이는 주소와 `url` props 는 표지 없는 그대로다(UXDR-0027 2절).
  - `ShareBar`: 카카오톡은 `Kakao.Share` 호출 인자의 모든 링크(카드 `content.link` 의 `mobileWebUrl`·`webUrl`, 버튼마다 `link` 의 두 주소)를 `tagShareUrl(url, 'kakao')` 로, 링크 복사는 클립보드에 `tagShareUrl(url, 'copy')`, 기기 공유는 `navigator.share({ url: tagShareUrl(url, 'native') })` 다.
  - `InviteLink`·`LinkActions` 의 「공유」: `navigator.share` 가 있으면 `native`, 없어서 지금처럼 복사로 대신하면 `copy` 표지 링크를 복사한다. `navigator.share` 가 사용자 취소(`AbortError`)로 끝나면 지금처럼 아무것도 하지 않는다. 지금 코드가 다른 실패에서 복사로 넘어가면 그 복사는 `copy` 다. 「링크 복사」 는 `copy` 다.
  - `match_share_click` 의 `method` 와 이벤트 시점(ADR-0029 2.8)은 그대로다.
- 받은 쪽: 페이지는 utm 을 읽지 않는다. 대표 주소·`og:url`·`alternates` 는 지금처럼 `publicPath` 로 만든 쿼리 없는 주소다(ADR-0009). 결과·궁합·초대·그룹 주소의 noindex 는 그대로다(PRD 5절). 주소창의 utm 은 지우지 않는다(UXDR-0027 4절 B).
- 카카오 링크 등록 도메인 검사는 도메인만 보므로 쿼리가 붙어도 걸리지 않는다고 본다(추론, N절 TASK-0a 와 카카오 SDK 가 켜질 때 확인).

S4a 주: Source 의 카카오 호출은 `MatchShareBox`(궁합 보내기 상자, `components/ShareBar.tsx` 안)의 `Kakao.Share.sendScrap({ requestUrl })` 하나다. 표지는 `requestUrl` 에 붙인다. 결과 공유 `ShareBar` 에는 카카오 버튼이 없다.

## 2. ADR-0034 2.7 앞 에픽 시험과 반환 타입(원문)

- HTTP 응답과 응답 타입은 바뀌지 않는다. `withLanding` 은 응답 객체를 그대로 돌려준다.
- 공유 부품의 props·반환 타입은 그대로다. 바뀌는 것은 버튼이 내보내는 링크의 쿼리뿐이다.
- 내보내는 링크를 글자 그대로 견주는 앞 에픽 시험(epic-20261104 AC-epic-20261104-027 의 「지금 궁합 화면 주소」 등, fortune-calendar 그룹 초대 복사 시험)이 있으면 표지를 붙이는 task 가 같은 task 에서 그 기대값을 `tagShareUrl(<지금 기대 주소>, <수단>)` 으로 바꾼다. PRD N절이 이 고침을 정했다. 화면에 글로 보이는 주소를 견주는 단언은 그대로다(표지가 없다). TASK-0a 가 그런 시험 파일을 찾아 그 task 범위에 적는다.
- ADR-0029 2.8 의 「UTM 이나 다른 추적 값을 덧붙이지 않는다」 는 이 ADR 이 버튼이 내보내는 링크에 한해 바꾼다. ADR-0029 파일은 고치지 않는다(끝난 에픽 승인 묶음).

S4a 주: 인수 시험 TC-epic-20261104-029 는 QA 소유 경로라 엔지니어 task 가 고치면 `scope_violation` 이다. 그래서 그 기대값 고침은 TASK-0d(QA, 진입 웨이브)가 맡고 이 task 는 그 TC 를 `tested-by` 로 green 으로 만든다(sdlc-plan 처리 절차 4). 비인수 단위 시험 `apps/web/components/__tests__/match-share-box.test.tsx` 63·78행은 이 task 가 고친다.

## 3. UXDR-0027 2절 표지 값 표(원문)

| 자리 | 화면 명세 | 버튼(지금 문구) | utm_source | utm_campaign |
|---|---|---|---|---|
| 결과 공유 상자 | UX-epic-20261115-2-01 | 공유 | `native`(공유 시트가 없어 복사로 대신하면 `copy`) | `result` |
| 결과 공유 상자 | UX-epic-20261115-2-01 | 링크 복사 | `copy` | `result` |
| 궁합 보내기 상자 | UX-epic-20261115-2-02 | 카카오톡으로 보내기 | `kakao` | `match` |
| 궁합 보내기 상자 | UX-epic-20261115-2-02 | 링크 복사 | `copy` | `match` |
| 궁합 보내기 상자 | UX-epic-20261115-2-02 | 다른 앱으로 보내기 | `native` | `match` |
| 초대 링크 상자(만든 브라우저) | UX-epic-20261115-2-02 | 공유 | `native`(대신 복사하면 `copy`) | `match` |
| 초대 링크 상자(만든 브라우저) | UX-epic-20261115-2-02 | 링크 복사 | `copy` | `match` |
| 그룹 초대 링크 상자 | UX-epic-20261115-2-03 | 공유 | `native`(대신 복사하면 `copy`) | `group` |
| 그룹 초대 링크 상자 | UX-epic-20261115-2-03 | 링크 복사 | `copy` | `group` |

- `utm_source` 는 버튼 이름이 아니라 링크가 실제로 나간 수단이다. 「공유」 가 공유 시트 없는 브라우저에서 복사로 대신하면 복사한 링크는 `copy` 다. 카카오톡 공유가 실패해 지금 처리대로 다른 수단으로 넘어가면 그 수단의 값을 쓴다.
- 나가는 링크는 그 자리의 대표 주소(지금 내보내는 주소)에 표지를 덧붙여 만든다. 경로와 다른 쿼리는 그대로 두고, 이미 utm 이 붙은 주소에서 연 페이지라도 utm 세 매개변수는 한 벌만 새 값으로 둔다. 덧붙이는 순서는 `utm_source` → `utm_medium` → `utm_campaign` 이다.
- 버튼을 누른 뒤 보이는 것(복사했다는 문구 2초, 공유 시트, 카카오톡 화면)과 실패 처리는 지금 그대로다.

## 4. 테스트 계획 1절 공통 규칙 가운데 공유 TC 몫(원문)

- 공유 TC 의 표지 읽기: 테스트 파일 안 도우미 `splitTag(url)` 이 원문 쿼리를 `&` 로 나눠 `utm_source`·`utm_medium`·`utm_campaign` 조각을 떼고 `{ base, tag, order }` 를 낸다. `base` 는 그 세 조각만 뺀 원문 글자 그대로의 주소(쿼리가 비면 `?` 도 뗀다), `tag` 는 세 값, `order` 는 세 조각이 나온 순서다. 제품 코드의 `stripShareTag` 를 쓰지 않는다(그 TC 를 소유하지 않은 task 의 값을 견주지 않는다).
- 공유 기준 주소(골든): TASK-0b 가 이 에픽 epic root 가 갈라진 main 커밋에서 widget TC(002~005)와 같은 픽스처·같은 jsdom 주소로 화면을 그려 버튼마다 나간 링크를 뽑아 `test/acceptance/epic-20261115-2/__golden__/share-urls.before.json` 에 커밋한다. 머리 칸은 `source_commit`(뽑은 커밋 sha)과 `extracted_by`(뽑은 명령)이고 항목은 `{ spot, button_name, navigator_share, method, urls }` 다. (S4a 주: 이 에픽은 lite 라 TASK-0b 가 없고 TASK-0d 가 뽑는다.)
- 공유 대역: `const cap = captureOutgoingShares(window)` 를 렌더 전에 놓고 끝에서 `cap.restore()` 한다. 공유 시트 없는 브라우저 경우는 `cap` 을 놓은 뒤 `navigator.share` 를 `undefined` 로 지운다(`restore` 가 원래 값으로 되돌린다).
- GA4 대역: epic-20261104 테스트 계획 1절 「GA4 대역」 그대로다(`installGtagProbe({ consent: 'granted', ... })`, 거짓 통과 막기 단언, 「사용자 정의 매개변수」 정의).
- 화면 픽스처: 결과·궁합·초대는 epic-20261104 테스트 계획의 픽스처와 렌더 진입점(TC-epic-20261104-023·029·042 가 쓰는 것), 그룹은 fortune-calendar 테스트 계획의 그룹 픽스처(그룹 화면 07, 결과 화면 그룹 자리 05 created)를 쓴다. 아이디는 고정 값이라 링크가 결정적이다.
- 머리 단언: 각 TC 가 쓰는 6절 상수는 그 TC 안에서 먼저 확인한다. 공통 머리에서 다른 task 가 채울 값을 견주지 않는다.

## 5. TC 원문(테스트 계획 2절)

### TC-epic-20261115-2-001 표지 함수가 자리별 캠페인을 정하고 utm 셋만 한 벌 붙이며 다른 쿼리와 해시를 글자 그대로 둔다
verifies: AC-epic-20261115-2-001; oracle: integration

- 전제: `share-tag.ts` 를 import 한다. `SHARE_UTM_MEDIUM` 이 `share`, `SHARE_UTM_KEYS` 가 `['utm_source', 'utm_medium', 'utm_campaign']` 인지 먼저 본다. 바탕 주소 `O` = `https://crossfate.app`.
- 동작: (1) `shareCampaignOf` 를 `O/result/r1`·`O/en/result/r1`·`O/match/m1`·`O/invite/i1`·`O/en/invite/i1`·`O/group/g1`·`O/group/g1/join`·`O/en/group/g1/join`·`O/type/x`·`O/` 로 부른다. (2) 수단 셋(`kakao`·`copy`·`native`)마다 `tagShareUrl(O + '/result/r1', 수단)` 을 부른다. (3) `tagShareUrl` 을 `O/match/m1?ref=a%20b&x=1#top`(다른 쿼리·인코딩·해시), `O/invite/i1?utm_source=kakao&keep=1&utm_medium=share&utm_campaign=match`(이미 표지가 있는 주소), `O/type/x?y=1`(캠페인 없음)에 `copy` 로 부른다. (4) 위 (2)·(3) 결과마다 `stripShareTag` 를 부른다.
- 관측 결과: (1) 차례로 `result`·`result`·`match`·`match`·`match`·`group`·`group`·`group`·null·null 이다. (2) 셋이 각각 `O/result/r1?utm_source=<수단>&utm_medium=share&utm_campaign=result` 와 글자까지 같다. (3) 첫째는 `O/match/m1?ref=a%20b&x=1&utm_source=copy&utm_medium=share&utm_campaign=match#top` 이다(`%20` 이 `+` 로 바뀌지 않는다). 둘째는 `utm_` 로 시작하는 조각이 정확히 셋이고 `keep=1` 이 남으며 셋의 값이 `copy`·`share`·`match` 이고 순서가 source → medium → campaign 이다. 셋째는 입력과 글자까지 같다. (4) 표지를 붙였던 주소는 각각 붙이기 전 주소와 글자까지 같다(둘째는 `O/invite/i1?keep=1`). 캠페인 없는 주소는 그대로다.

### TC-epic-20261115-2-002 결과 공유 상자의 버튼마다 수단과 같은 표지를 단 결과 링크가 나가고 표지를 뺀 주소가 배포 전과 같다
verifies: AC-epic-20261115-2-001; oracle: widget

- 전제: 공유 대역, 결과 픽스처로 결과 화면을 jsdom 에 그린다. 그림 둘: (가) `navigator.share` 있음, (나) `navigator.share` 지움. 골든 파일이 있고 `spot` `result` 항목이 1개 이상인지 먼저 본다.
- 동작: 그림마다 `ux.epic_20261115_2.01.share_box` 를 찾고 그 안의 버튼(`role="button"` 과 `button`)을 모두 문서 순서로 하나씩 누른다. 누를 때마다 `cap.sent()` 의 늘어난 항목을 읽는다. `01.share_button`·`01.copy_button` 이 상자 안에 있는지 본다.
- 관측 결과: 두 Key 가 상자 안에 1개씩 있고 글이 「공유」·「링크 복사」 다. 누를 때마다 나간 항목이 정확히 1개다. 그 항목의 링크마다 `splitTag` 의 `tag` 가 `{ source: <그 항목의 method>, medium: 'share', campaign: 'result' }` 이고 `order` 가 source → medium → campaign 이다. (가) 에서 `share_button` 은 `native`, (나) 에서 `share_button` 은 `copy`, 두 그림 모두 `copy_button` 은 `copy` 다. 카카오 버튼이 그려졌으면 그 항목은 `kakao` 이고 카드·버튼 링크가 모두 같은 표지다. 상자 안 버튼의 접근 이름 집합이 골든의 같은 `spot`·`navigator_share` 항목 이름 집합과 같다(버튼이 늘거나 줄지 않았다). 버튼마다 링크 `base` 목록이 골든의 같은 이름 항목 `urls` 와 글자까지 같다.

### TC-epic-20261115-2-003 궁합 보내기 상자의 세 수단이 match 표지 링크를 내보내고 보이는 주소와 GA4 이벤트는 그대로다
verifies: AC-epic-20261115-2-001; oracle: widget; observes: EVT-epic-20261115-2-02, EVT-epic-20261115-2-03

- 전제: 공유 대역, GA4 대역(동의 허용), epic-20261104 테스트 계획의 관찰자 대역. 잠긴 궁합과 연 궁합의 궁합 화면을 `navigator.share` 있음으로 그린다. 골든에 `match_locked`·`match_unlocked` 항목이 있는지 먼저 본다.
- 동작: 화면마다 `ux.epic_20261104.07.share_box` 를 `intersectionRatio: 0.6` 으로 `fire` 한다. `07.share_kakao`·`07.share_copy`·`07.share_native` 를 차례로 누르고 누를 때마다 `cap.sent()` 의 늘어난 항목과 GA4 대역 이벤트를 읽는다. `ux.epic_20261115_2.02.share_url` 의 글과 (링크면) `href` 를 읽는다.
- 관측 결과: 누를 때마다 나간 항목이 정확히 1개이고 method 가 차례로 `kakao`·`copy`·`native` 다. 그 항목의 링크마다 `tag` 가 `{ source: <method>, medium: 'share', campaign: 'match' }` 이고 `order` 가 source → medium → campaign 이다. 카카오 항목은 카드·버튼의 모든 링크가 같은 표지다. 링크 `base` 가 `matchShareUrl(location.origin, 'ko', matchId)` 와 같고 골든의 같은 `spot`·이름 항목 `urls` 와 글자까지 같다. `share_url` 의 글과 `href` 에 `utm_` 이 없다(UXDR-0027 2절). 화면마다 `match_share_box_view` 가 1건이고 사용자 정의 매개변수가 `{ state }`(잠긴 궁합 `locked`, 연 궁합 `unlocked`)다(EVT-epic-20261115-2-02). 누름마다 `match_share_click` 이 1건이고 사용자 정의 매개변수 키가 `state`·`method` 뿐이며 `method` 가 그 누름의 나간 method 와 같다(EVT-epic-20261115-2-03). 두 이벤트의 매개변수 값 어디에도 `utm_` 이 없다.

### TC-epic-20261115-2-004 초대를 만든 브라우저의 초대 링크 상자가 match 표지 초대 링크를 내보내고 보이는 주소에는 표지가 없다
verifies: AC-epic-20261115-2-001; oracle: widget

- 전제: 공유 대역, 초대를 만든 브라우저 문맥(TC-epic-20261104-023 과 같은 쿠키 문맥)으로 초대 화면을 그린다. 그림 둘: (가) `navigator.share` 있음, (나) 지움. 골든에 `invite_owner` 항목이 있는지 먼저 본다.
- 동작: 그림마다 `ux.epic_20261104.06.send_link_box` 안의 `06.send_link_share`·`06.send_link_copy` 를 차례로 누르고 늘어난 항목을 읽는다. `ux.epic_20261115_2.02.invite_url` 의 글과 (링크면) `href` 를 읽는다.
- 관측 결과: 누를 때마다 나간 항목이 정확히 1개다. (가) 에서 `send_link_share` 는 `native`, (나) 에서 `copy` 이고 `send_link_copy` 는 두 그림 모두 `copy` 다. 링크마다 `tag` 가 `{ source: <method>, medium: 'share', campaign: 'match' }` 이고 `order` 가 source → medium → campaign 이다. 링크 `base` 의 경로가 `/invite/<초대 아이디>` 이고 골든의 같은 `spot`·`navigator_share`·이름 항목 `urls` 와 글자까지 같다. 상자 안 버튼 이름 집합이 골든과 같다. `invite_url` 의 글과 `href` 에 `utm_` 이 없다.

### TC-epic-20261115-2-005 그룹 초대 링크 상자가 두 자리 모두 group 표지 초대 링크를 내보낸다
verifies: AC-epic-20261115-2-001; oracle: widget

- 전제: 공유 대역, fortune-calendar 그룹 픽스처로 (1) 그룹 화면(07)과 (2) 결과 화면 그룹 자리에서 그룹을 막 만든 상태(05 created)를 그린다. 자리마다 (가) `navigator.share` 있음, (나) 지움. 골든에 `group_page`·`group_result_area` 항목이 있는지 먼저 본다.
- 동작: 그림마다 `ux.epic_20261115_2.03.invite_box` 를 찾고 그 안의 `03.share_button`·`03.copy_button` 을 차례로 누르고 늘어난 항목을 읽는다. 상자 안의 `ux.fortune_calendar.07.invite_link`(그룹 화면) 또는 `ux.fortune_calendar.05.invite_link`(결과 화면 그룹 자리)의 `href` 와 글을 읽는다.
- 관측 결과: 두 자리 모두 `invite_box` 가 1개이고 그 안에 두 버튼과 `invite_link` 가 있다. 버튼 글이 「공유」·「링크 복사」 다. 누를 때마다 나간 항목이 정확히 1개다. (가) 에서 `share_button` 은 `native`, (나) 에서 `copy` 이고 `copy_button` 은 `copy` 다. 링크마다 `tag` 가 `{ source: <method>, medium: 'share', campaign: 'group' }` 이고 `order` 가 source → medium → campaign 이다. 링크 `base` 의 경로가 `invitePath('ko', G)`(`/group/<G>/join`)이고 골든의 같은 `spot`·`navigator_share`·이름 항목 `urls` 와 글자까지 같다. 상자 안 버튼 이름 집합이 골든과 같다. `invite_link` 의 `href` 와 글에 `utm_` 이 없다.

### TC-epic-20261115-2-006 표지 단 결과·궁합·초대·그룹 주소로 연 페이지가 표지 없는 주소와 같은 상태·화면이고 대표 주소에 utm 이 없다
verifies: AC-epic-20261115-2-001; oracle: integration; baseline: green

- 전제: 지금 페이지는 utm 을 읽지 않으므로 쓰자마자 green 이다. 시험 저장소에 결과 R, 잠긴 궁합 M, 초대 I, 그룹 G 를 앞 에픽 픽스처로 넣는다. 페이지 모듈은 seo-geo-aeo 테스트 계획의 페이지 부르기 도우미(`pageCall`)와 렌더 HTML 얻기를 쓴다. 표지 셋 `T(c)` = `{ utm_source: 'copy', utm_medium: 'share', utm_campaign: c }`.
- 동작: 경로 여섯 `/result/R`·`/en/result/R`·`/match/M`·`/invite/I`·`/group/G/join`·`/result/nope`(없는 결과) 마다 페이지 모듈의 `generateMetadata` 와 페이지를 `searchParams` 없이, 그리고 `T(<그 경로의 캠페인>)` 으로 부른다(`/result/nope` 는 `T('result')`). 부르기가 던지면 그 종류(notFound·redirect 와 그 대상)를 적는다. 던지지 않으면 렌더 HTML 을 얻는다.
- 관측 결과: 경로마다 두 호출의 결과 종류가 같다(둘 다 그려지거나, 둘 다 같은 notFound 거나, 둘 다 같은 대상으로 redirect). `/result/nope` 는 두 호출 모두 notFound 다. 그려진 경로마다 두 `generateMetadata` 결과가 깊게 같고 `alternates.canonical`(있으면)·`openGraph.url`(있으면)·`robots` 가 두 호출에서 같으며 대표 주소 값에 `?` 와 `utm_` 이 없다. 두 렌더 HTML 의 `<link rel="canonical"` 수가 같고 그 `href` 에 `utm_` 로 시작하는 매개변수가 0개다. 두 HTML 의 `main` 글(공백 접음)이 같다.

### TC-epic-20261115-2-007 표지 단 결과 주소로 연 결과 화면에서도 결제 화면 조회와 구매 버튼 이벤트가 표지 없는 주소와 같게 나간다
verifies: AC-epic-20261115-2-001; oracle: widget; observes: EVT-epic-20261115-2-04, EVT-epic-20261115-2-05; baseline: green

- 전제: 이 에픽은 GA4 이벤트를 바꾸지 않으므로 쓰자마자 green 이다. GA4 대역(동의 허용). 결과 픽스처와 결제 진입은 TC-epic-20261104-043 이 쓰는 렌더 진입점과 결제 제출 도우미(`submitCheckoutForTest`, 동의 칸을 채운 제출)다. 두 문맥: (가) jsdom 주소를 `history.replaceState` 로 `/result/<R>?utm_source=copy&utm_medium=share&utm_campaign=result` 로 둔 뒤 결과 화면을 그림, (나) 같은 주소의 표지 없는 판.
- 동작: 문맥마다 GA4 대역을 다시 놓고 결과 화면 결제 안내 카드로 luck-deep 결제 화면에 들어가 그린 뒤 동의 칸을 채워 결제 버튼을 누른다. 이벤트를 모은다.
- 관측 결과: 두 문맥 모두 `checkout_view` 가 정확히 1건이고 사용자 정의 매개변수가 `{ product: 'luck-deep' }` 다(EVT-epic-20261115-2-04). `purchase_button_click` 이 정확히 1건이고 사용자 정의 매개변수가 `{ product: 'luck-deep' }` 다(EVT-epic-20261115-2-05). 두 문맥의 이벤트 이름 순서와 사용자 정의 매개변수가 같고 어디에도 `utm_` 이 없다.
