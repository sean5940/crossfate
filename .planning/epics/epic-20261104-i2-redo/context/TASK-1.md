# TASK-1 사본: ADR-0060 2.1·2.2·2.4, UXDR-0055 2절, 화면 명세 문구

S4a 가 워커용으로 옮긴 사본이다. 워커는 Product 저장소를 읽지 못한다. 인용은 원문 그대로다. TC 원문(TC-001~009)은 `context/TASK-0d.md` 3절에 있고 ADR 6절 시그니처는 `context/TASK-0a.md` 에 있다.

## 1. 원본

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0060-share-kakao-and-invite-dedupe.md | f521ebc266ac2e55fa92c24dc3059e56d926bbab |
| decisions/uxdr/0055-share-kakao-and-invite-dedupe.md | e1c9a0a94aa04b273e4a4d77fbc7313b55ad7d2c |
| epics/epic-20261104-i2-redo/ux/screens/UX-epic-20261104-i2-redo-01.md | 5e1e3f07e3449d3a67c147e2ea0ea825f81d3f14 |
| epics/epic-20261104-i2-redo/ux/screens/UX-epic-20261104-i2-redo-02.md | a1a1513138420ad896d67c773ce4613d173d4933 |
| epics/epic-20261104-i2-redo/ux/screens/UX-epic-20261104-i2-redo-03.md | e8ade88d0a587fbbf77c472fecab9c3c3dcdf216 |
| epics/epic-20261104-i2-redo/ux/keys.md | 13ce5eebc99defe0d42fe0b64e0897bdd265c32b |
| epics/epic-20261104-i2-redo/test-plan.md | 7bf8d0273dbbba511d7f195a68eb9129b12ea597 |

## 2. ADR-0060 2.1 카카오톡 보내기 (원문)

> 1. 앱 키: Worker 비밀 `KAKAO_JS_KEY`(`wrangler secret put KAKAO_JS_KEY`, 운영자가 한 번). 빌드 변수(`NEXT_PUBLIC_*`)로 두지 않는다. 키를 바꾸거나 지울 때 다시 빌드하지 않고 버튼을 켜고 끄기 위해서다. 서버 컴포넌트(궁합 화면·결과 화면)가 `kakaoJsKey()` 로 읽어 `ShareBar`·`MatchShareBox` 의 `kakaoKey` prop 으로 넘긴다. 값이 없거나 빈 문자열이면 `null` 이다. 이 키는 브라우저에 실리는 공개 키(JavaScript 키)라 HTML 에 들어가도 된다. 보호는 카카오 콘솔의 JavaScript SDK 도메인 목록이 한다.
> 2. 카카오 콘솔 설정(운영자 몫, 코드 밖): 앱의 JavaScript SDK 도메인과 제품 링크 웹 도메인 두 목록에 `https://crossfate.app` 을 등록한다(https://developers.kakao.com/docs/ko/kakaotalk-share/faq). 4019 domain mismatched 는 호출 키와 등록 키가 다를 때 난다(venture-brief 7절). 그래서 2.4 배포 확인에서 운영 키로 실제 공유 창이 열리는지 사람이 한 번 본다.
> 3. 클라이언트 적재: 새 훅 `useKakaoShare(appKey)` 가 상태 `pending`·`ready`·`unavailable` 을 돌려준다.
>    - `appKey` 가 `null` 이면 바로 `unavailable`.
>    - `window.Kakao` 가 없으면 SDK 스크립트(`https://t1.kakaocdn.net/kakao_js_sdk/<KAKAO_SDK_VERSION>/kakao.min.js`, `integrity`·`crossOrigin="anonymous"`)를 한 번만 넣는다. 판(`KAKAO_SDK_VERSION`)과 SRI 값은 TASK-0a 가 카카오 문서에서 확인해 상수로 둔다. CSP 가 있으면 `script-src`·`connect-src` 에 `t1.kakaocdn.net` 을 더한다.
>    - 스크립트 오류나 `KAKAO_SDK_TIMEOUT_MS`(5000) 초과면 `unavailable`.
>    - `Kakao.isInitialized()` 가 거짓이면 `Kakao.init(appKey)` 를 부르고 예외면 `unavailable`.
>    - `typeof Kakao.Share?.sendDefault === 'function'` 이면 `ready`, 아니면 `unavailable`.
>    - 버튼은 `ready` 일 때만 그린다. 서버 렌더와 첫 하이드레이션에서는 그리지 않아 SSR 마크업이 지금과 같다(UX-01 loading 이 na 인 까닭, 앞 에픽 HTML 골든 보존). `pending`·`unavailable` 에서는 빈자리를 두지 않고 「링크 복사」 가 줄을 채운다(UXDR-0055).
> 4. 보내는 값: 순수 함수 `kakaoShareArgs({url, title, imageUrl})` 가 `{objectType: 'feed', content: {title, imageUrl, link: {mobileWebUrl: url, webUrl: url}}}` 를 만든다. `buttons` 는 두지 않는다(카카오 기본 버튼이 같은 링크로 간다). `url` 은 궁합이면 `matchShareUrl(origin, locale, matchId)`, 결과면 결과 공유 주소이고 쿼리·해시가 없다. ADR-0034 의 `tagShareUrl` 을 카카오 갈래에는 부르지 않는다. 복사·기기 공유는 ADR-0034 대로 utm 을 붙인다. `title` 은 지금 OG 제목, `imageUrl` 은 지금 OG 이미지의 절대 주소다. 생년월일·이름 입력값은 어디에도 싣지 않는다(AC-epic-20261104-i2-redo-002).
> 5. 이벤트: 카카오톡 버튼을 누르면 지금처럼 `match_share_click`(`state`, `method`=`kakao`)을 한 번 보내고 `sendDefault` 를 부른다(ADR-0024 동의 규칙 그대로). 결과 화면 상자는 앞 에픽이 정한 결과 공유 이벤트를 `method`=`kakao` 로 보낸다(이름은 지금 코드 그대로, TASK-0a 확인).
> 6. Key: 궁합 상자 카카오 버튼은 `ux.epic_20261104.07.share_kakao`(이어받음), 결과 상자 카카오 버튼은 `ux.epic_20261104_i2_redo.02.share_kakao`(새 Key)다. `ShareBar` 가 `kakaoUxKey` prop 으로 받는다.
> 7. 결과 화면도 같은 부품이라 같은 키·같은 적재로 버튼이 보인다(PRD N절 「공유 상자 부품은 궁합 화면과 결과 화면이 같이 쓴다」).

## 3. ADR-0060 2.2 초대 제출 한 번만 받기 (원문)

> 1. 새 D1 표(추가만 하는 마이그레이션 `apps/web/migrations/<다음 번호>_invite_submissions.sql`):
>
>    ```sql
>    CREATE TABLE IF NOT EXISTS invite_submissions (
>      invite_id  TEXT NOT NULL,
>      input_key  TEXT NOT NULL,
>      match_id   TEXT NOT NULL,
>      created_at TEXT NOT NULL,
>      PRIMARY KEY (invite_id, input_key)
>    );
>    ```
>
>    기존 표의 열과 행은 바꾸지 않는다. 이미 생긴 중복 궁합 행도 그대로 둔다(A-epic-20261104-i2-redo-05).
> 2. 입력 지문 `input_key`: 검증을 통과한 정규화 폼 값 전부(생년월일과 지금 폼이 받는 나머지 칸)를 키 이름순 JSON 으로 만든 뒤 `"v1:" + sha256 hex`. 원문 값은 이 표에 남기지 않는다. 같은 생년월일이라도 다른 칸이 다르면 다른 입력이다. 시간 창을 두지 않는다(PRD N절 가정).
> 3. 처리 순서(서버 action, 검증 뒤):
>    1. 궁합 ID·읽기 ID 를 먼저 만든다.
>    2. D1 `batch([선점 INSERT, 읽기 INSERT, 궁합 INSERT])` 한 번. batch 는 한 트랜잭션이라 하나라도 실패하면 셋 다 남지 않는다.
>    3. 선점 INSERT 가 기본 키 충돌로 실패하면 그 행의 `match_id` 를 읽는다. 그 궁합이 아직 있으면 새로 만들지 않고 `{ok: true, matchPath, created: false}` 를 돌려준다(AC-epic-20261104-i2-redo-004). 그 궁합이 지워졌으면(「이 궁합 지우기」) 낡은 선점 행을 지우고 1부터 한 번 더 한다.
>    4. 그 밖의 실패는 지금처럼 `{ok: false, state}`(저장소 오류)이고 행이 0 이다. 같은 값으로 다시 내면 선점이 비어 있어 새로 만든다(AC-epic-20261104-i2-redo-006).
> 4. 지우기·보관: 궁합 지우기 경로가 같은 batch 에서 그 궁합을 가리키는 `invite_submissions` 행도 지운다. 보관 기간 정리(3년)가 궁합을 지우는 곳이 있으면 같은 조건으로 이 표도 지운다(TASK-0a 가 정리 경로를 찾아 더한다).
> 5. 동시 제출: 두 제출이 겹치면 기본 키가 하나만 받는다. 진 쪽은 3.3 대로 이긴 쪽 궁합으로 간다. 이긴 쪽 batch 가 아직 커밋 전이면 진 쪽은 충돌을 보지 못하고 batch 전체가 직렬화되므로 행이 둘이 되지 않는다.
> 6. 클라이언트(`InviteFormClient`):
>    - 제출 동안 폼에 `aria-busy="true"`, 입력은 `readOnly`, 「궁합 보기」 는 `disabled`. 5초 뒤 다시 켜는 타이머를 지운다.
>    - `ok && created !== false` 면 지금처럼 `trackEventThen('invite_submit', {role}, () => location.assign(matchPath))`.
>    - `ok && created === false` 면 이벤트 없이 `location.assign(matchPath)`(AC-epic-20261104-i2-redo-004).
>    - 성공 뒤에는 이동이 막혀도 다시 켜지 않는다. 같은 화면에서 다시 내려면 새로 고친다.
>    - `ok: false` 가운데 저장소 오류이거나 promise 가 거부되면(연결 끊김) 값을 그대로 두고 다시 켜며 제출 버튼 바로 위에 `role="alert"` 알림(i18n 키 `invite.submitStoreError`, 문구는 UX-03 3절)을 보인다. 검증 오류는 지금 그대로다.
>    - 기본 상태 마크업은 바꾸지 않는다. 알림은 오류가 있을 때만 그린다(앞 에픽 초대 HTML 골든 보존).

## 4. ADR-0060 2.4 배포 (원문, PR 본문 V8 용)

> - 배포 전(운영자):
>   1. 카카오 개발자 콘솔에서 앱 JavaScript 키를 받고 두 도메인 목록에 `https://crossfate.app` 을 등록한다.
>   2. `wrangler secret put KAKAO_JS_KEY` 로 운영 Worker 에 넣는다. 값은 문서·저장소·CI 에 적지 않는다.
> - 배포 뒤 확인: 운영 궁합 화면에서 카카오톡 버튼이 보이고 실제 공유 창이 열리며 받은 카드가 같은 궁합 주소로 가는지 본다(테스트 계획의 `phase: post_deploy` TC 가 맡는다).
> - 롤백과 조기 중단: 카카오 쪽 문제는 `wrangler secret delete KAKAO_JS_KEY` 로 버튼만 숨긴다(다시 빌드 없음, hypothesis 3절 조기 중단). 코드 문제는 머지 커밋을 revert 한다. `invite_submissions` 표는 추가만 해 되돌릴 때 남겨 두어도 옛 코드가 읽지 않는다.

## 5. UXDR-0055 2절 결정 (원문)

> **결정**: 카카오톡 버튼은 공유 상자 첫 줄 앞 칸에 보조 면으로 넣고 쓸 수 없으면 빈자리 없이 빠지며, 초대 제출 버튼은 응답이 올 때까지 꺼 두고 저장 실패는 값을 지킨 채 폼 안 알림으로 보인다.
>
> 부연:
> - 궁합 상자(UX-epic-20261104-i2-redo-01): 「카카오톡으로 보내기」(보조 면)와 「링크 복사」(테두리)가 같은 폭 두 칸 한 줄, 「다른 앱으로 보내기」(테두리)가 아래 한 줄이다. 카카오톡을 쓸 수 없으면 「링크 복사」 가 보조 면으로 줄을 채운다. 줄 높이가 같아 SDK 초기화가 늦어도 아래 구획이 움직이지 않는다.
> - 결과 상자(UX-epic-20261104-i2-redo-02): 「카카오톡으로 보내기」·「링크 복사」 한 줄과 아래 「공유」 한 줄이다. 카카오톡을 쓸 수 없으면 지금 상자 그대로(「공유」·「링크 복사」 한 줄)다.
> - 카카오톡 버튼은 카카오 노란색·로고 대신 DESIGN.md 보조 버튼 면(주 행동 #b4475f 15% 를 카드 #ffffff 에 섞은 바탕, 글자 #8f3550)에 글자 이름만 둔다. 공유 상자 안에서 한 수단만 튀지 않게 하고 형제 색 겹침과 DESIGN.md 밖 색을 피한다.
> - 공유 상자에는 주 버튼 채움을 쓰지 않는다. 화면의 주 CTA 는 상자 밖에 하나만 둔다.
> - 초대 화면(UX-epic-20261104-i2-redo-03): 「궁합 보기」 는 응답(성공·실패)이 올 때까지 꺼 둔다. 시간으로 다시 켜지 않는다. 저장 실패면 넣은 값을 지키고 제출 버튼 바로 위에 알림(#c0453b, `role=alert`)을 두며 버튼을 다시 켠다. 같은 입력 재제출은 서버가 거르고 같은 궁합 화면으로 보내 받은 사람에게 보이는 차이가 없다.
> - 앞 에픽 Key 는 글자 그대로 이어 쓰고 새 요소 둘(결과 카카오톡 버튼, 저장 실패 알림)만 이번 에픽 Key 로 짓는다.

S4a 메모: UXDR N절은 보조 면 색을 hex 대신 토큰 식(`color-mix(in srgb, <주 행동> 15%, <카드>)`)으로 적었다. 화면 코드는 기존 테마 토큰(보조 버튼 클래스)을 쓰고 색 리터럴을 새로 적지 않는다(`ui_lint` `raw_color`·`design_color_drift`). 알림 글자 색은 기존 오류 토큰을 쓴다.

## 6. 화면 명세 3절 보이는 문구 (원문)

UX-epic-20261104-i2-redo-01(궁합 상자):

> | 자리 | 문구 |
> |---|---|
> | 상자 제목 | 상대에게 이 궁합 보내기 |
> | 공유 주소(예시, 실제 값은 지금 궁합 주소) | crossfate.app/ko/match/2a9d… |
> | 카카오톡 버튼 | 카카오톡으로 보내기 |
> | 링크 복사 버튼 | 링크 복사 |
> | 기기 공유 버튼 | 다른 앱으로 보내기 |

UX-epic-20261104-i2-redo-02(결과 상자):

> | 자리 | 문구 |
> |---|---|
> | 카카오톡 버튼 | 카카오톡으로 보내기 |
> | 링크 복사 버튼 | 링크 복사 |
> | 기기 공유 버튼 | 공유 |
> | 상자 이름·설명 줄 | 지금 문구 그대로(바꾸지 않는다) |

UX-epic-20261104-i2-redo-03(초대 화면, 이 task 가 더하는 문구):

> | 저장 실패 알림 | 궁합을 만들지 못했어요. 넣은 값은 그대로 있으니 다시 눌러 주세요. |

UX-03 상태: loading 은 「입력은 읽기 전용이고 「궁합 보기」 는 꺼진 면(옅은 바탕·테두리·보조 글자)으로 응답이 올 때까지 그대로다. 로딩 표시는 지금 표시 그대로 쓴다. 폼에 `aria-busy` 를 단다.」 error 는 「알림 글자는 #c0453b, 14px 굵게다.」

## 7. Key (keys.md 에서 이 task 가 쓰는 것)

| UXKEY | 쓰임 |
|---|---|
| ux.epic_20261104.07.share_kakao | 궁합 카카오톡 버튼(앞 에픽 Key 이어 씀) |
| ux.epic_20261104_i2_redo.02.share_kakao | 결과 카카오톡 버튼(새 Key) |
| ux.epic_20261104_i2_redo.03.submit_error | 저장 실패 알림(새 Key) |
| ux.epic_20261104.06.invite_form·birth_field·submit_button | 초대 폼(앞 에픽 Key 그대로) |

## 8. S4a 가 Source 에서 본 것 (작성 참고, 줄 번호는 TASK-0a 확인 기록이 정본)

- `MatchShareBox` 는 지금 `window.Kakao?.Share?.sendScrap` 이 있을 때 카카오 버튼을 그리고 `tagShareUrl(fullUrl, "kakao")` 를 보낸다(`apps/web/components/ShareBar.tsx`). 이 갈래를 `useKakaoShare` 와 `sendDefault(kakaoShareArgs(...))` 로 바꾼다.
- 결과 상자 `ShareBar({path, kind})` 는 지금 카카오 버튼과 GA4 이벤트가 없다.
- `submitMatch`(`apps/web/lib/birth-submit.ts`)는 `saveReading` → `grantOwnership` → `saveMatch` 차례로 따로 쓴다. 선점 batch 는 읽기·궁합 쓰기를 한 저장소 메서드로 묶는다. `grantOwnership`(쿠키)은 batch 가 성공한 뒤에 부른다.
- 저장소는 `kind: file|d1` 두 구현이다(`apps/web/lib/db/file.ts`, `d1.ts`, `types.ts`). 둘 다 새 메서드를 가진다.
- 궁합만 지우는 경로는 없다. 궁합은 `deleteReading` 이 읽기와 함께 지우고 `purgeExpired` 가 보관 기간으로 지운다.
- 마지막 마이그레이션은 `0012_omikuji_draw_shares.sql` 이다. 새 파일은 `0013_invite_submissions.sql`.
- i18n 은 `apps/web/i18n/<locale>/ui.json` 아홉 언어(ko·en·ja·zh-hans·zh-hant·vi·th·id·ar)이고 키 짝 맞춤 시험이 있다. ADR 6절의 `apps/web/messages/` 는 없다.
- CSP 는 apps/web 에서 찾지 못했다. 있으면 ADR 2.1 의 3 대로 `t1.kakaocdn.net` 을 더한다.
