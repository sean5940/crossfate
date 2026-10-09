<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-09
last-reviewed: 2026-10-09
status: active
epic-key: payment-launch
task-id: TASK-12
input-docs:
  - .planning/epics/payment-launch/brief.md
  - .planning/epics/payment-launch/tasks/TASK-12.md
  - .planning/epics/payment-launch/measurements/2026-10-09-payment-mobile.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-12 성별을 고르지 않은 결과에서도 상세 리포트로 가는 길을 열고 입력 폼에서 미리 알린다

## 판정 요약

- 만드는 것: 성별 없이 만든 결과의 결제 구획 자리에 결과를 만든 브라우저(소유자)에게만 성별 고르기 구획을 그린다. 결제 구획과 같은 강조 스타일로 상품 이름·가격·담긴 것 목록을 보여 주고 남성·여성 버튼 두 개를 둔다(미리보기는 없다). 버튼을 누르면 서버가 저장된 입력을 읽어 성별만 더한 새 결과를 만들고 그 결과의 결제 구획으로 보낸다. 구획을 보일지 정하는 판정과 성별 더하기 핵심은 Next 런타임 없이 도는 순수 모듈로 빼서 단위 테스트한다. 하단 고정 바는 같은 바가 이 구획을 가리킨다. 입력 폼에는 개인 결과 폼에만 성별 칸 아래 한 줄을 더한다.
- 지금 판정할 것:
  1. 성별을 더하는 방식은 (b)로 간다. (a)를 쓰지 않는 근거는 코드로 확인했다(1절 A1). 궁합 판정 6개 항목의 점수는 성별과 무관하다. 그러나 유료 궁합 풀이 본문의 「지금 두 사람이 지나는 시기」 문단(`packages/narrate/src/premium/matchReport.ts` 104~128행 `timingNote` 과 207행)은 두 사람의 `currentLuck` 이 모두 있어야만 생긴다. 같은 결과에 성별을 채우면 이미 결제된 궁합 풀이에 문단이 새로 생긴다. 같은 주소의 무료 결과(열 구간 목록·시기 영역)도 바뀐다. task 2절이 정한 기준(「달라지면 (a)를 쓰지 않는다」)에 걸린다. (b)는 저장소 인터페이스와 이관 파일을 건드리지 않는다(`saveReading` 재사용). (a)는 `Store` 에 갱신 메서드를 더하고 파일·D1 구현 둘과 테스트를 함께 고쳐야 한다(입력이 JSON 열이라 표 변경은 필요 없다).
  2. 소유자가 아니면 구획도 안내도 그리지 않는다(task 2절의 두 선택지 중 아무것도 안 그리는 쪽). 안내 문구를 더하면 9개 언어 키와 상태가 늘어난다. 링크를 받은 사람에게 줄 정보도 없다. 성별이 있는 결과의 결제 구획은 소유자 여부와 상관없이 지금처럼 모두에게 보인다(바꾸지 않는다).
  3. 소유자 검사는 서버 액션 안에서 첫 단계로 한다. Next 문서가 서버 함수는 직접 POST 로도 닿으니 액션마다 권한을 확인하라고 안내한다. 요청에는 결과 아이디·성별·언어만 싣고 생년월일은 싣지 않는다. 서버가 `getReading` 으로 저장된 입력을 읽는다.
  4. 새 결과로 보낼 때 주소에 `#paywall` 을 붙여 결제 구획이 바로 보이게 한다. task 에 없던 추가다. 맨 위에서 시작하면 방금 결과 맨 아래에서 버튼을 누른 사람이 길을 잃는다. 서버 액션 뒤 이동에서 해시 스크롤이 안 먹으면 해시를 빼고 고정 바에 맡긴다(V3 에서 확인한다).
  5. 고정 바는 같은 바(`StickyBuyBar`)가 성별 고르기 구획을 가리키게 한다(task 권장). 바 문구(상품 이름·1,000원)는 그대로이고 파일은 고치지 않는다. PR 본문에 이 판단을 적는다.
  6. 성별 고르기 구획에는 「무료로 이미 보신 것」 접힘을 넣지 않는다. 성별이 없으면 열 구간 목록과 지금 구간 표시도 무료 결과에서 비어 있어(`luckNoGender`) 「이미 보셨다」가 사실이 아니기 때문이다.
  7. 입력 폼 안내는 기존 `birthForm.genderNote` 를 두고 새 키 한 줄을 그 아래에 더한다. 궁합 상대 폼(`/invite` 의 `inviterId` 가 있는 경우)에는 보이지 않는다. 상대 폼에서 성별은 궁합 풀이의 시기 문단에만 쓰이고 상세 리포트와 무관하다. 한국어 초안은 batch 2 에 있고 최종 문구 전문은 PR 본문에 적는다.
  8. task V4 의 「`scripts/smoke.mjs` 81/81」은 문자 그대로 지킬 수 없다. 이 task 의 V3 흐름을 연기 테스트에 남기려고 검사를 더하므로 결과가 81+N/81+N 이 된다. 기존 81개가 그대로 통과하는지 PR 본문에 따로 적는다(task 4절 V4 원문과 다르게 가는 결정).
  9. `ui.json` 문구는 기존 문구 테스트가 보지 않는다(`copy.test.ts` 는 안내 페이지 문장만 보고 금지어 표는 서술 레이어만 본다). 새 키만 보는 테스트를 더해 한국어 금지어(「대운」 등)와 연결어미 쉼표를 막고 다른 8개 언어의 누락·한국어 누출도 막는다. 빠진 키는 한국어 기준 타입 검사가 이미 잡는다.
  10. batch 2 는 파일이 10개(`ui.json` 9개 + 테스트)라 5개 상한을 넘는다. 한 키 묶음을 9개에 같이 넣지 않으면 한국어 기준 타입 검사가 깨져 중간 커밋이 빨개진다(TASK-3 batch 6 과 같은 예외).
  11. task 영향 모듈 추정에서 `Paywall.tsx` 는 `related` 로만 있었다. 이 계획은 `Paywall.tsx` 의 한 줄(구획 클래스를 공유 상수로 바꾸고 `id="paywall"` 추가)을 고친다. 성별 고르기 구획이 「결제 구획과 같은 강조 스타일」이어야 한다. 긴 클래스 문자열을 복사하면 한쪽만 바뀌는 사고가 난다. 화면은 달라지지 않는다.
- 남은 위험:
  - 화면 연결(`page.tsx` 배치)과 브라우저 흐름은 dev 서버가 있어야 확인된다. 게이트 래퍼(`gate_verify.sh`)는 테스트·타입·린트·빌드만 돌려서 green 이어도 화면이 맞는지는 모른다. 메인 세션이 dev 서버를 띄워 연기 테스트와 Playwright 로 확인한다(V3·V4).
  - (b)는 같은 생년월일이 결과마다 따로 저장된다(각각 3년 보관). 옛 결과는 계속 성별 없음이라 소유자가 그 화면에서 다시 누르면 결과가 또 생긴다. 연타는 제출 중 버튼 잠금으로만 막는다.
  - 해시 스크롤(판정 4번)이 서버 액션 뒤 이동에서 먹는지는 실행해 봐야 안다.
  - 8개 언어 번역은 초안이다. 이 언어들은 지금 꺼져 있어(`LOCALE_SETTINGS.enabled`) 노출되지 않지만 켜기 전에 검수가 필요하다.
  - 이 구획은 소유 쿠키가 있어야 보인다. 쿠키가 없는 옛 결과와 `OWNER_SECRET` 이 없는 Worker 에서는 아무에게도 안 보인다(미결 사안 표).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 운영·개발 Worker 에 `OWNER_SECRET` 이 들어 있는지 | 사용자(운영자) | `wrangler secret list` 로 확인한다. 없으면 `isOwner` 가 늘 거짓이라 이 구획도 결과 지우기 칸도 아무에게나 안 보인다. 코드 변경은 필요 없다. 배포 전 확인 사항이다 |

## 1. 가정·전제

- A1 ((a)/(b) 판단 근거): 성별은 `BirthInput.gender` 하나로 저장된다(`packages/engines/src/types.ts` 41행). 사주 엔진에서만 쓰인다(`saju/index.ts` 156행 `if (input.gender)` 블록이 `luck`·`currentLuck` 을 만들고 성별이 없으면 둘 다 `null` 이다). 웹 소스에서 `gender` 를 다루는 파일은 `lib/parse.ts`·`BirthForm.tsx`·`actions.ts` 뿐이다(테스트 제외). 그 값이 닿는 곳을 따라갔다.
  - 개인 소축 `E2`(`packages/axes/src/rules/saju.ts` 179~207행)만 `currentLuck` 을 읽는다(`axes` 전체에서 읽는 곳은 이 한 군데다). 궁합 축 6개의 근거 소축(`packages/match/src/index.ts` 40~83행: A1~A4·B1~B3·C1·C2·C4·D1·D2·D4·E1)에 `E2` 가 없고 `E1` 은 `stages` 만 쓴다. 따라서 `matchRead` 의 6개 판정 점수는 성별에 따라 바뀌지 않는다.
  - 그러나 유료 궁합 풀이 본문은 바뀐다. `timingNote` 는 두 사람의 `currentLuck` 이 둘 다 있을 때만 문단을 만들고 하나라도 없으면 `null` 이다. 상품 안내문에도 이미 「지금 두 사람이 각각 일을 벌이는 시기인지 다지는 시기인지(두 사람 모두 성별을 넣었을 때)」로 적혀 있다(`packages/narrate/src/locales/ko/products.json`). (a)로 성별을 채우면 이미 결제한 궁합 풀이에 새 문단이 생긴다.
  - 같은 주소의 무료 결과도 바뀐다. `luckChapters`(`packages/narrate/src/fortune.ts` 145행)는 성별이 없으면 빈 배열이고 `E2` 점수가 시기 영역 판정을 움직인다. 링크를 받은 사람과 궁합 상대가 보는 화면이 소유자 한 명의 클릭으로 달라진다.
  - 결론은 (b)다. 새 결과의 입력은 `{ ...stored.input, gender }` 라 결정론(같은 입력이면 같은 결과)을 해치지 않는다. 옛 결과와 그 궁합은 그대로다.
- A2 (소유자 판정): 기존 `isOwner(id)`·`grantOwnership(id)`(`lib/ownership.ts`)를 그대로 쓴다. 서버 액션 안에서 `isOwner(옛 결과 아이디)` 를 가장 먼저 부른다. 아니면 `getReading`·`saveReading` 을 부르기 전에 거절한다. 그래서 저장소를 바꾸지 않고 결과가 있는지도 알려 주지 않는다. 새 결과에는 `grantOwnership(새 아이디)` 로 소유 쿠키를 준다. `lib/ownership.ts` 는 고치지 않는다.
- A3 (요청 인자): 폼은 `readingId`·`gender`·`locale` 세 값만 보낸다. 생년월일·시간·출생지 칸이 없다. 서버 쪽 `readPickRequest(formData)` 도 앞의 둘만 읽고 나머지 칸이 끼어 와도 무시한다(요청을 직접 만들어 보내는 경우까지 막는다). 이 약속을 V2 가 못박는다.
- A4 (성별 값): `parseGender`(`lib/parse.ts` 120행)를 재사용한다. `male`·`female` 외에는 거절한다. 「밝히지 않음」 버튼은 두지 않는다(이 구획의 목적이 성별을 받는 것이다).
- A5 (이미 성별이 있는 결과): 새 결과를 만들지 않고 같은 결과 아이디로 돌려보낸다(`created: false`). 오래 열어 둔 탭에서 두 번째 클릭이 와도 결과가 늘지 않게 한다.
- A6 (닉네임·보관): 닉네임은 새 결과로 복사한다(결제자 이름 미리 채움 cca7276 이 닉네임을 쓴다). 새 결과도 `saveReading` 이 보관 3년을 새로 센다. 옛 결과는 지우지 않는다.
- A7 (표시 판정 위치): `lib/genderPick.ts` 의 `genderPickView` 가 `"paywall" | "pick" | "none"` 을 돌려준다. 입력은 이미 `page.tsx` 에 있는 값(`luckReport`·`stored.input.gender`·`owner`)이다. `page.tsx` 는 이 값대로 그리기만 한다. `hasLuckReport` 가 거짓이고 성별이 있는 어긋난 상태는 `"none"` 으로 둔다. 이때 구획을 보이면 성별을 다시 받아도 결제 구획이 끝내 안 나오는 새 결과만 만들어 낸다.
- A8 (컨테이너 대안): 새 화면이 아니라 결과 화면의 결제 구획 자리에 들어가는 화면 안 요소다. 대안은 둘이었다. (1) 별도 라우트 `/result/[id]/gender` 는 이동이 한 번 더 늘어난다. 고정 바·결제 구획과 한 화면에 있는 이점도 사라진다. 주소 하나를 더 noindex 로 관리해야 한다. (2) 모달·바텀시트는 결제 구획을 찾아온 사람 눈에 구획이 안 보이게 하고 URL 이 없다. 화면 안 구획은 사용자가 「결제 구획이 안 보인다」고 물었던 바로 그 자리를 채운다. 채택한다.
- A9 (문구 검사): `ui.json` 은 어느 기존 테스트도 금지어를 보지 않는다. 새 키 7개만 보는 테스트를 더한다. 한국어 금지어는 내부어 「대운」과 광고·할인 어휘 그리고 `copy.test.ts` 가 막는 걷어낸 표현과 연결어미 뒤 쉼표다.
- A10 (닿는 환경): 로컬 `next dev` 는 `OWNER_SECRET` 없이도 개발 열쇠(`DEV_KEY`)로 소유 쿠키가 동작한다. V3·V4 는 포트원 값 없이 `corepack pnpm dev` 로 돌린다. workerd 프리뷰에서 돌리려면 `.dev.vars` 에 `OWNER_SECRET` 이 있어야 하며 이 task 의 필수 확인은 아니다.

UI 명세. 이 task 는 화면을 바꾸므로 구획 배치·요소·상태별 표시를 표로 둔다.

| 위치·요소 | 내용·스타일 | 상태별 표시 |
|---|---|---|
| 결과 화면 `/result/[id]` 의 결제 구획 자리(`LuckyPanel` 다음 계산 근거 접힘 앞) | `genderPickView` 값이 `"pick"` 일 때만 `GenderPick` 구획을 그린다. 바깥 틀은 결제 구획과 같은 공유 클래스 상수(`mt-12 scroll-mt-4 overflow-hidden rounded-3xl border-2 ... shadow`)이고 `tabIndex={-1}` 과 `data-gender-pick` 표지를 단다 | 성별 있음(`"paywall"`): 지금과 같다(결제 구획 또는 열린 리포트). 성별 없음 + 소유자(`"pick"`): 이 구획. 성별 없음 + 소유자 아님(`"none"`): 아무것도 없고 고정 바도 없다 |
| 구획 윗부분 | 상품 `eyebrow` → 상품 이름(h2 가장 큰 글자) → 한 줄 설명(`tagline`) → 담긴 것 목록(`includes` 4개). 미리보기와 「무료로 이미 보신 것」 접힘은 없다 | 항상 같다. 상품 문구는 `products(locale)["luck-deep"]` 에서 받는다 |
| 구획 아랫부분(윗부분과 선 하나로 나뉜다) | 결제 금액 행(`paywall.amount` + 상품 `priceLabel`) → 제목 「먼저 성별을 골라 주세요」 → 설명 두 문장 → 경고 자리 → 남성·여성 버튼(2열) → 안내 한 줄 | 기본: 버튼 활성. 제출 중: 두 버튼 `disabled` 이고 `LoadingScreen variant="reading"` 이 화면 전체를 가린다. 오류: 버튼 바로 위에 `role="alert"` 박스가 뜨고(결제 구획 경고와 같은 스타일) 버튼은 다시 활성이 된다. 지울 입력은 없다 |
| 남성·여성 버튼 | `<button type="submit" name="gender" value="male">` 과 `value="female"` 두 개. 높이 56px(h-14)에 금색 채움 알약 모양이고 글자는 18px 굵게다. 누르면 폼이 바로 제출된다 | 390px 폭에서 2열로 각 약 140px 이다. 어느 폭에서도 글자가 한 줄로 들어간다. 포커스 링은 `focus-visible` 로 보인다 |
| 하단 고정 바 | `StickyBuyBar` 를 그대로 쓰고 `targetRef` 가 이 구획을 가리킨다. 문구는 상품 이름과 `1,000원`(`paywall.stickyPrice`) | 반 화면 넘게 내렸고 구획이 화면에 없고 아직 지나가지 않았으면 보인다(`showStickyBuy` 그대로). 누르면 구획으로 스크롤하고 포커스를 옮긴다 |
| 성공 | 새 결과로 이동하면서 `#paywall` 로 결제 구획을 화면에 올린다 | 새 결과가 성별 있는 결과라 결제 구획·미리보기·고정 바가 지금과 똑같이 나온다. 닉네임이 있었으면 결제자 이름 칸이 미리 채워진다 |
| 입력 폼 `/birth` 성별 칸 | 기존 `genderNote` 아래에 같은 크기(12px)와 같은 색의 한 줄을 더한다. `inviterId` 가 없을 때만 | `/invite/[id]`(궁합 상대 폼)에는 이 줄이 없다. 기존 `genderNote` 는 두 폼 모두에 그대로 있다 |

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/genderPick.ts` | 신규 | 표시 판정 `genderPickView` 와 폼 읽기 `readPickRequest` 와 소유자 검사·입력 복사 `addGenderReading`(저장소·소유 함수를 인자로 받는다) | read |
| `apps/web/lib/__tests__/genderPick.test.ts` | 신규 | V1·V2 단위 테스트 | read |
| `apps/web/i18n/ko/ui.json` | 수정 | 새 키 7개(한국어가 기준 타입) | qmd, read |
| `apps/web/i18n/en/ui.json` | 수정 | 같은 키 | read |
| `apps/web/i18n/ja/ui.json` | 수정 | 같은 키 | read |
| `apps/web/i18n/zh-hans/ui.json` | 수정 | 같은 키 | read |
| `apps/web/i18n/zh-hant/ui.json` | 수정 | 같은 키 | read |
| `apps/web/i18n/th/ui.json` | 수정 | 같은 키 | read |
| `apps/web/i18n/vi/ui.json` | 수정 | 같은 키 | read |
| `apps/web/i18n/id/ui.json` | 수정 | 같은 키 | read |
| `apps/web/i18n/ar/ui.json` | 수정 | 같은 키 | read |
| `apps/web/lib/__tests__/genderPickCopy.test.ts` | 신규 | 새 키의 금지어·쉼표·언어별 누락·한국어 누출 검사(V4 문구) | read |
| `apps/web/app/actions.ts` | 수정 | `pickGender` 서버 액션 추가(얇은 연결). 기존 액션과 `FormState` 는 그대로 | read |
| `apps/web/components/GenderPick.tsx` | 신규 | 성별 고르기 구획과 고정 바 연결 | read |
| `apps/web/components/premium/productSection.ts` | 신규 | 결제 구획과 성별 고르기 구획이 함께 쓰는 바깥 틀 클래스 상수 | read |
| `apps/web/components/Paywall.tsx` | 수정 | 바깥 틀 클래스를 공유 상수로 바꾸고 `id="paywall"` 을 단다. 화면은 달라지지 않는다 | read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | `genderPickView` 값대로 결제 구획과 성별 고르기 구획을 그린다 | read |
| `apps/web/components/BirthForm.tsx` | 수정 | 개인 결과 폼에만 성별 칸 아래 한 줄 | read |
| `scripts/smoke.mjs` | 수정 | 성별 없는 결과 흐름과 입력 폼 안내 검사를 더한다 | read |

**손대지 말 것**:
- `apps/web/lib/db/types.ts`·`d1.ts`·`file.ts` 와 `apps/web/migrations/`. (b)라서 저장소 인터페이스도 이관도 필요 없다. 건드리면 파일·D1 두 구현을 함께 바꿔야 한다.
- `apps/web/lib/ownership.ts`. `isOwner`·`grantOwnership` 을 부르기만 한다. 결과 지우기(59327de)의 소유 쿠키 구조를 건드리지 않는다.
- `packages/*`(엔진·축·궁합·서술). 상세 리포트 계산 방식과 궁합 상품은 non-goal 이다.
- `apps/web/components/StickyBuyBar.tsx`·`lib/stickyBuy.ts`. 그대로 재사용한다.
- 결제 흐름: `CheckoutForm.tsx`·`lib/purchase.ts`·`lib/payment/*`·`unlockReport`·`confirmPayment`·`createReading`·`createMatch`·`deleteMyReading`. 성별 있는 결과의 결제 구획·고정 바·결제자 닉네임 미리 채움(cca7276)이 그대로 나와야 한다.
- 기존 문구: `birthForm.genderNote`·`birth.hints`·`fortune.luckNoGender`(연기 테스트 [7]이 「성별을 넣지 않아서」 문구를 단언한다).
- `/result/*` 의 `generateMetadata` 가 내는 `robots: { index: false, follow: false }`.
- `apps/web/app/[locale]/match/[id]/page.tsx`. `Paywall` 을 쓰는 곳이지만 이 task 는 고치지 않는다(Paywall 한 줄 변경이 영향을 주는지 연기 테스트로 본다).

## 3. Commit 로드맵

각 batch 는 앞 batch 만 있으면 단독으로 게이트가 green 이다. 검증 칸의 「게이트 래퍼」는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` 한 줄이다(설치·테스트·타입 검사·린트·빌드를 순서대로 돈다). 테스트 러너를 직접 부르지 않는다. 연기 테스트(`node scripts/smoke.mjs http://localhost:<포트>`)와 Playwright 확인은 dev 서버가 필요해 래퍼 밖이다. 메인 세션이 `corepack pnpm dev` 를 띄워 직접 돈다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 성별 고르기 표시 판정과 성별 더하기 서버 동작(순수 모듈) | `apps/web/lib/genderPick.ts`, `apps/web/lib/__tests__/genderPick.test.ts` | 게이트 래퍼. 판정 순서·null 빈값·화면 동작 판정을 새로 쓰므로 새 테스트 파일이 포함돼 있다. revert-to-red 는 V1·V2 행의 판별자대로 한다 |
| 2 | 성별 고르기·입력 폼 안내 문구 키(9개 언어)와 문구 검사 | `apps/web/i18n/ko/ui.json`, `apps/web/i18n/en/ui.json`, `apps/web/i18n/ja/ui.json`, `apps/web/i18n/zh-hans/ui.json`, `apps/web/i18n/zh-hant/ui.json`, `apps/web/i18n/th/ui.json`, `apps/web/i18n/vi/ui.json`, `apps/web/i18n/id/ui.json`, `apps/web/i18n/ar/ui.json`, `apps/web/lib/__tests__/genderPickCopy.test.ts` | 게이트 래퍼(한국어 기준 타입이라 빠진 키가 있으면 타입 검사가 걸린다). 새 문구 테스트가 포함돼 있다. 파일이 10개라 상한을 넘는다(판정 요약 10번 예외) |
| 3 | 결과 화면에 성별 고르기 구획과 서버 액션 연결 | `apps/web/app/actions.ts`, `apps/web/components/GenderPick.tsx`, `apps/web/components/premium/productSection.ts`, `apps/web/components/Paywall.tsx`, `apps/web/app/[locale]/result/[id]/page.tsx` | 게이트 래퍼. 이어서 메인 세션이 `corepack pnpm dev` 뒤 `node scripts/smoke.mjs http://localhost:3000` 로 기존 81개가 그대로 통과하는지 본다(Paywall 한 줄 변경 회귀). 구획이 보이고 눌러서 새 결과로 가는 것은 브라우저로 눈 확인한다. 새 판정이 없는 연결이라 이 batch 는 테스트 파일이 없다(판정은 batch 1) |
| 4 | 입력 폼 성별 칸 아래 안내 한 줄(개인 결과 폼만) | `apps/web/components/BirthForm.tsx` | 게이트 래퍼. 메인 세션이 dev 서버에서 `/birth` 에는 줄이 보이고 `/invite/[id]` 에는 없는 것을 본다. `inviterId` 유무로 줄을 나누는 연결이라 새 판정이 없고 테스트 파일도 없다 |
| 5 | 연기 테스트에 성별 없는 결과 흐름과 입력 폼 안내 검사 추가 | `scripts/smoke.mjs` | 메인 세션이 dev 서버를 띄워 `node scripts/smoke.mjs http://localhost:3000` 을 돈다. 기존 81개와 추가분이 모두 통과해야 한다. 게이트 래퍼도 돈다(이 스크립트는 린트·빌드 대상이 아니다) |

세부 지침(워커용):

- 배치 1 `genderPick.ts`: 상대 경로 import 만 쓴다(`./parse` 와 `./db/types`). `next/headers` 와 `ownership.ts` 는 import 하지 않는다(테스트가 Next 런타임을 띄우지 않게 한다). 아래 세 가지를 낸다.
  - `genderPickView(s: { hasLuckReport: boolean; hasGender: boolean; owner: boolean }): "paywall" | "pick" | "none"`. 판정 순서는 셋으로 고정한다. 먼저 `hasLuckReport` 면 `"paywall"` 이다. 다음으로 `hasGender` 면 `"none"` 이다. 마지막으로 `owner ? "pick" : "none"` 이다.
  - `readPickRequest(formData: FormData): { readingId: string; gender: string }`. `readingId` 는 `trim` 하고 없으면 빈 문자열이다. 다른 칸은 읽지 않는다.
  - `addGenderReading(request, deps)`. `deps` 는 `{ isOwner(id), getReading(id), saveReading(input, nickname?), grantOwnership(id) }` 이다. 결과는 `{ ok: true; id: string; created: boolean }` 또는 `{ ok: false; code: "not_owner" | "bad_gender" | "not_found" }` 이다. 순서는 다음과 같다.
    1. `readingId` 가 비었거나 `isOwner` 가 거짓이면 `not_owner` 다. 저장소 함수를 하나도 부르지 않는다.
    2. `parseGender` 가 `undefined` 면 `bad_gender` 다.
    3. `getReading` 이 `null` 이면 `not_found` 다.
    4. 저장된 입력에 이미 성별이 있으면 옛 아이디로 `created: false` 를 돌려준다.
    5. 그 밖에는 `saveReading({ ...stored.input, gender }, stored.nickname)` 을 한 번 부르고 `grantOwnership(새 아이디)` 를 한 번 부른 뒤 `created: true` 를 돌려준다. 저장된 입력 객체는 바꾸지 않는다(펼쳐서 새 객체를 만든다).
- 배치 1 테스트(`genderPick.test.ts`, 약 12~13개): 가짜 저장소(행 목록)와 호출 기록용 가짜 함수를 인자로 넣는다. 모듈 모킹은 쓰지 않는다.
  - 표시 판정 네 가지: 성별 없음+소유자는 `"pick"`. 성별 없음+소유자 아님은 `"none"`. `hasLuckReport` 참이면 소유자든 아니든 `"paywall"`. `hasLuckReport` 거짓인데 성별이 있는 어긋난 입력은 `"none"`.
  - 서버 동작은 아래를 각각 한 케이스로 둔다. 비소유자는 `not_owner` 이고 `getReading`·`saveReading`·`grantOwnership` 호출이 0회다. 빈 결과 아이디도 `not_owner` 다. 성별이 빈 문자열·`other`·`MALE` 이면 `bad_gender` 이고 저장이 0회다. 없는 결과는 `not_found` 다. 정상이면 `saveReading` 이 1회 불리고 넘긴 입력이 `{ ...stored.input, gender }` 와 같으며 닉네임이 그대로다. 옛 결과의 저장된 입력은 성별 없는 채로 남는다. 닉네임 없는 결과는 닉네임 없이 만든다. `grantOwnership` 이 새 아이디로 1회 불린다. 이미 성별 있는 결과는 `created: false` 이고 저장이 0회다. 폼 데이터에 `date`·`time`·`placeCity` 칸을 끼워도 `readPickRequest` 의 키는 `readingId` 와 `gender` 둘뿐이고 저장된 입력의 생년월일은 그대로다.
- 배치 2 문구: 새 키 7개를 9개 언어에 넣는다. 위치는 충돌을 줄이려고 정한다. `genderPick` 은 `deleteReading` 바로 뒤의 새 최상위 객체로 둔다. `errors` 에는 끝에 세 키를 더한다. `birthForm` 에는 `genderNote` 바로 뒤에 한 키를 더한다(TASK-5 도 `ui.json` 을 고칠 수 있다. 충돌하면 rebase 로 푼다). 한국어 초안은 아래와 같다. 규칙(내부어 「대운」 금지 · 할인·과장 금지 · 연결어미 뒤 쉼표 금지 · AI 투 금지 · 해요체)을 지키는 범위에서 워커가 다듬을 수 있다. 최종 문구 전문은 PR 본문에 적는다.

  | 키 | 한국어 초안 |
  |---|---|
  | `birthForm.genderReportNote` | 상세 리포트(10년 단위 흐름)는 성별을 골라야 열 수 있어요. 지금 정하지 않아도 결과 화면에서 고르면 돼요. |
  | `genderPick.title` | 먼저 성별을 골라 주세요 |
  | `genderPick.lead` | 10년 단위 흐름은 성별에 따라 세는 방향이 달라서 성별을 알아야 계산할 수 있어요. 고르면 같은 생년월일로 결과가 새로 만들어지고 상세 리포트를 열 수 있어요. |
  | `genderPick.note` | 지금 보는 결과와 주소는 그대로 남아요. 생년월일은 다시 넣지 않아도 돼요. |
  | `errors.notOwnerPick` | 이 브라우저에서 만든 결과가 아니라서 성별을 더할 수 없어요. 생년월일을 넣어 새로 만들어 주세요. |
  | `errors.badGender` | 성별을 남성이나 여성 중에서 골라 주세요. |
  | `errors.readingGone` | 결과를 찾지 못했어요. 이미 지워졌을 수 있어요. |

  버튼 글자(남성·여성)는 새 키 없이 `birthForm.male`·`birthForm.female` 을 재사용한다. 상품 이름·가격·담긴 것은 `products(locale)["luck-deep"]` 에서 오므로 키가 필요 없다. 다른 8개 언어는 같은 언어의 `birthForm.genderNote`·`paywall` 용어와 `packages/narrate/src/locales/<언어>/products.json` 의 `luck-deep` 이름에 맞춰 옮기고 한국어 문장을 그대로 두지 않는다. `genderPickCopy.test.ts` 는 새 키 목록을 한곳에 두고 세 가지를 돈다. (1) 한국어 값이 금지어(`대운`·`할인`·`특가`·`한정`·`이벤트`)와 `copy.test.ts` 의 걷어낸 표현 목록(`banned`)을 쓰지 않는다. (2) 한국어 값에 연결어미 뒤 쉼표(`copy.test.ts` 와 같은 정규식)가 없다. (3) 9개 언어 모두 값이 비어 있지 않고 한국어를 뺀 8개는 한글 글자(`[가-힣]`)가 없다. 언어 목록은 `@crossfate/narrate` 의 `LOCALES` 를 쓴다.
- 배치 3 서버 액션 `pickGender(_prev, formData)`: `actions.ts` 의 `readLocale` 로 언어를 읽는다. `addGenderReading(readPickRequest(formData), { isOwner, getReading, saveReading, grantOwnership })` 를 부른다. `ok: false` 면 코드에 따라 `errors.notOwnerPick`·`errors.badGender`·`errors.readingGone` 을 `{ error }` 로 돌려준다. `ok: true` 면 `localePath(locale, "/result/<새 아이디>")` 뒤에 `#paywall` 을 붙여 `redirect` 한다. `redirect` 는 throw 하므로 뒤에 코드를 두지 않는다. 쿠키 설정 뒤 `redirect` 는 `createReading` 과 같은 모양이다. 구현 전에 `apps/web/node_modules/next/dist/docs/01-app/` 의 `03-api-reference/04-functions/cookies.md`·`redirect.md` 와 `01-getting-started/07-mutating-data.md` 를 훑는다.
- 배치 3 `GenderPick.tsx`("use client"): props 는 `{ readingId: string; product: Product; t: UiMessages["genderPick"] }` 이다. 서버 페이지가 `ui.genderPick` 을 넘긴다(`DeleteReading` 과 같은 방식이라 `ClientMessages` 를 고치지 않는다). `useActionState<FormState, FormData>(pickGender, {})` 의 `formAction` 을 `<form action>` 에 준다. 제출 버튼의 `name`·`value` 가 FormData 에 실리는 것은 React DOM 이 제출자 값을 넣어 주는 동작으로 확인했다(`createFormDataWithSubmitter`). 그래도 V3 에서 눌러 본다. 숨은 입력은 `readingId` 와 `locale`(`useI18n().locale`) 둘이다. 바깥 틀은 `productSection.ts` 의 상수를 쓰고 `data-gender-pick` 을 단다. 가격 행은 `CheckoutForm` 과 같은 모양(`paywall.amount` + `product.priceLabel`)이다. 고정 바는 `Paywall` 과 똑같이 `StickyBuyBar` 에 `targetRef` 와 `name={product.name}` 과 `price={fmt(paywall.stickyPrice, { price })}` 를 준다. 제출 중에는 `LoadingScreen variant="reading"` 으로 화면을 가리고 버튼을 `disabled` 로 한다. 손으로 쓴 `useEffect` 는 필요 없는 구조로 둔다.
- 배치 3 `productSection.ts`·`Paywall.tsx`: 현재 `Paywall` 의 `<section>` 클래스 문자열을 그대로 `PRODUCT_SECTION_CLASS` 로 옮기고 `Paywall` 이 그 상수를 쓰게 한다. 클래스 내용은 한 글자도 바꾸지 않는다. `<section>` 에 `id="paywall"` 만 더한다. `match/[id]/page.tsx` 도 `Paywall` 을 쓰므로 궁합 화면 결제 구획이 그대로인지 연기 테스트의 궁합 열기 단계로 본다.
- 배치 3 `page.tsx`: `genderPickView({ hasLuckReport: luckReport !== null, hasGender: stored.input.gender !== undefined, owner })` 를 한 번 부른다. 기존 `{luckReport && (unlocked ? ... : ...)}` 블록은 조건만 `view === "paywall" && luckReport && (...)` 로 바꾸고 안쪽은 그대로 둔다. 그 바로 뒤에 `view === "pick"` 일 때 `GenderPick` 을 그린다. `owner` 는 이미 위에서 계산한 값을 쓴다. 구매·계약 내용(`receiptForOwner`)과 `DeleteReading` 줄은 건드리지 않는다.
- 배치 4 `BirthForm.tsx`: `genderNote` 문단 바로 아래에 `{!inviterId && <p className="mt-1 text-[12px] leading-relaxed text-[var(--color-muted)]">{t.genderReportNote}</p>}` 를 더한다. 두 문단이 한 덩어리로 보이게 같은 스타일을 쓴다. 코드 주석의 「대운」 표현은 사용자에게 안 보이므로 그대로 둔다.
- 배치 5 `smoke.mjs`: 기존 [7] 「시간 모름 경로」(성별을 고르지 않고 결과를 만든 곳) 바로 뒤에 `[7-2] 성별 없는 결과에서 상세 리포트로` 블록을 더한다. 검사는 다음과 같다.
  1. 성별 없는 결과 주소(`noGenderUrl`)에서 `[data-gender-pick]` 이 보이고 「인생 흐름 상세 리포트」와 「1,000원」이 있다. 결제 확인 칸 `input[name="consent"]` 은 없다.
  2. 폭을 390 으로 줄인 뒤 구획을 화면에 올려 가로 넘침이 없고(`scrollWidth <= innerWidth`) 두 버튼의 높이가 44 이상이며 폭 안에 들어가는 것을 본다. 확인 뒤 폭을 원래대로 되돌린다.
  3. 서버 액션 요청을 `page.on("request")` 로 모아 본문에 입력한 생년월일 문자열(`19881201`)이 없는 것을 본다.
  4. 「여성」 버튼을 누르면 다른 결과 주소로 이동한다. 거기에 `input[name="consent"]` 과 「미리보기」가 있고 「성별을 넣지 않아서」 문구는 없다. 이동 직후 `#paywall` 이 화면에 보인다(해시 스크롤이 안 먹으면 이 검사와 `#paywall` 이동을 함께 걷어 낸다. 판정 요약 4번).
  5. 쿠키 없는 새 브라우저 컨텍스트로 `noGenderUrl` 을 열면 `[data-gender-pick]` 과 「여성」 버튼이 없다. 성별 있는 결과 주소(`resultUrl`)는 그 컨텍스트에서도 결제 구획이 보인다(소유자 여부와 상관없는 기존 동작).
  6. `/birth` 에 「성별을 골라야 열 수 있어요」가 보이고 `/invite/[id]` 에는 없다(문구 초안 기준이며 최종 문구에 맞춘다).
  기존 콘솔 오류 검사가 새 흐름에서 생기는 오류도 센다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `lib/__tests__/genderPick.test.ts`: `genderPickView` 에 다음을 넣는다. 성별 없음+소유자는 `"pick"`. 성별 없음+소유자 아님은 `"none"`. 성별 있음(`hasLuckReport` 참)은 소유자든 아니든 `"paywall"`. 어긋난 입력(리포트 없음+성별 있음)은 `"none"`. 판별자(revert-to-red): (가) `if (s.hasLuckReport) return "paywall"` 줄을 지우거나 조건을 뒤집으면 「성별 있음 → 결제 구획」 케이스가 빨개진다. (다) `s.owner ? "pick" : "none"` 을 `s.owner ? "none" : "pick"` 으로 뒤집으면 「소유자 → 보임」과 「소유자 아님 → 없음」 두 케이스가 빨개진다. (나) `if (s.hasGender) return "none"` 줄을 지우면 어긋난 입력 케이스가 빨개진다. 워커가 줄을 뒤집어 게이트 래퍼가 red 가 되는 것을 확인하고 PR 본문에 적는다 | 단위 테스트가 성별 고르기 구획의 표시 판정을 고정한다. 성별 없음 + 소유자 → 보임, 성별 없음 + 소유자 아님 → 성별 고르기 버튼 없음, 성별 있음 → 지금처럼 결제 구획. 판정 줄을 뒤집으면 테스트가 빨개진다(revert-to-red 를 PR 본문에 적는다). |
| V1 | 3, 5 | integration | 판정 함수의 결과가 실제 화면에 닿는지 본다. 연기 테스트 [7-2]: 성별 없는 결과+소유 쿠키 브라우저에서 `[data-gender-pick]` 이 보이고 결제 확인 칸이 없다. 쿠키 없는 컨텍스트에서는 구획과 「여성」 버튼이 없다. 성별 있는 결과(`resultUrl`)는 결제 구획이 그대로 나온다(기존 [8-4]) | 단위 테스트가 성별 고르기 구획의 표시 판정을 고정한다. 성별 없음 + 소유자 → 보임, 성별 없음 + 소유자 아님 → 성별 고르기 버튼 없음, 성별 있음 → 지금처럼 결제 구획. 판정 줄을 뒤집으면 테스트가 빨개진다(revert-to-red 를 PR 본문에 적는다). |
| V2 | 1 | unit | `genderPick.test.ts`: `addGenderReading` 에 가짜 저장소를 넣는다. 소유자가 아니면 `not_owner` 이고 `getReading`·`saveReading`·`grantOwnership` 이 0회 불린다. 소유자면 (b) 새 결과의 입력이 `{ ...stored.input, gender }` 와 같고 닉네임이 같으며 옛 결과의 저장된 입력은 성별 없는 채다. `readPickRequest` 의 키는 `readingId` 와 `gender` 둘뿐이다. 폼 데이터에 `date`·`time` 칸을 끼워도 결과 입력의 생년월일은 옛 값 그대로다. 판별자: `isOwner` 검사 줄을 지우면 비소유자 케이스가 빨개진다. `{ ...stored.input, gender }` 에서 `...stored.input` 을 빼면 입력 복사 케이스가 빨개진다. `grantOwnership` 호출을 지우면 소유 쿠키 케이스가 빨개진다 | 단위 테스트가 성별 더하기 서버 동작을 고정한다. 소유자가 아니면 거절하고 저장소를 바꾸지 않는다. 소유자면 (a) 성별만 바뀌고 나머지 입력은 같거나 (b) 새 결과의 입력이 옛 입력에 성별만 더한 것과 같다. 요청 인자에 생년월일이 없다. |
| V2 | 5 | integration | 연기 테스트 [7-2]: 성별 버튼을 누를 때 서버 액션 요청 본문에 입력했던 생년월일 문자열이 없다. 소유 쿠키 브라우저에서 새 결과로 이동한다 | 단위 테스트가 성별 더하기 서버 동작을 고정한다. 소유자가 아니면 거절하고 저장소를 바꾸지 않는다. 소유자면 (a) 성별만 바뀌고 나머지 입력은 같거나 (b) 새 결과의 입력이 옛 입력에 성별만 더한 것과 같다. 요청 인자에 생년월일이 없다. |
| V3 | 3, 5 | integration | 포트원 값 없이 `corepack pnpm dev` 를 띄워 메인 세션이 `node scripts/smoke.mjs http://localhost:3000` 과 Playwright 로 [7-2] 흐름을 돈다. 성별 없이 만든 결과에 구획이 보인다. 「여성」을 누르면 생년월일을 다시 넣지 않고 새 결과(미리보기 포함 결제 구획)로 간다. 쿠키 없는 컨텍스트에서는 버튼이 없다. PC(1280)·모바일(390) 스크린샷은 메인 세션이 Playwright 로 찍어 PR 본문에 붙인다(구획 전체와 고정 바가 보이는 상태와 이동 뒤 결제 구획) | 포트원 값 없이 `corepack pnpm dev` 를 띄우고 Playwright 로 확인한다. 성별 없이 결과를 만들면 결과 화면에 성별 고르기 구획이 보인다. 성별 버튼을 누르면 생년월일을 다시 넣지 않고 상세 리포트 결제 구획(미리보기 포함)이 있는 결과 화면에 닿는다. 다른 브라우저(쿠키 없음)로 같은 결과 주소를 열면 성별 버튼이 없다. PC(1280)·모바일(390) 스크린샷을 PR 본문에 붙인다. |
| V3 | 1 | unit | V3 의 화면 동작을 정하는 판정 두 가지를 batch 1 의 `genderPick.test.ts` 가 받는다. 쿠키가 없으면 구획이 없다(`genderPickView` 가 `"none"`). 성별 버튼을 누르면 옛 입력에 성별만 더한 새 입력으로 새 결과가 생기고 생년월일은 요청에 없다(`addGenderReading`·`readPickRequest`). 브라우저 흐름 자체는 위 integration 행이 본다 | 포트원 값 없이 `corepack pnpm dev` 를 띄우고 Playwright 로 확인한다. 성별 없이 결과를 만들면 결과 화면에 성별 고르기 구획이 보인다. 성별 버튼을 누르면 생년월일을 다시 넣지 않고 상세 리포트 결제 구획(미리보기 포함)이 있는 결과 화면에 닿는다. 다른 브라우저(쿠키 없음)로 같은 결과 주소를 열면 성별 버튼이 없다. PC(1280)·모바일(390) 스크린샷을 PR 본문에 붙인다. |
| V4 | 1, 2, 3, 4, 5 | static | batch 마다 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` 가 green 이다(전체 테스트·타입 검사·`@crossfate/web` 린트·빌드). 새 서버 액션이 빌드에 잡히고 문구 키 누락은 한국어 기준 타입 검사가 잡는다 | `node scripts/smoke.mjs http://localhost:<포트>` 81/81 통과, `corepack pnpm test`·`typecheck`·`--filter @crossfate/web lint`·`build` 통과. 입력 폼의 성별 안내 문구 전문을 PR 본문에 적는다. |
| V4 | 2 | unit | `lib/__tests__/genderPickCopy.test.ts`: 새 키 7개의 한국어 값에 금지어와 연결어미 쉼표가 없고 9개 언어 값이 모두 비어 있지 않으며 한국어를 뺀 8개에 한글이 없다. 판별자: 한국어 `genderPick.lead` 에 「대운」을 넣으면 첫 케이스가 빨개지고 `en` 값 하나를 한국어로 바꾸면 세 번째 케이스가 빨개진다. 입력 폼 안내 문구의 최종 전문은 메인 세션이 PR 본문에 옮긴다 | `node scripts/smoke.mjs http://localhost:<포트>` 81/81 통과, `corepack pnpm test`·`typecheck`·`--filter @crossfate/web lint`·`build` 통과. 입력 폼의 성별 안내 문구 전문을 PR 본문에 적는다. |
| V4 | 4, 5 | integration | 메인 세션이 dev 서버를 띄워 `node scripts/smoke.mjs http://localhost:3000` 을 돈다. 기존 81개가 모두 통과하고 추가한 검사([7-2] 와 입력 폼 안내 유무)도 통과한다. 입력 폼 안내는 `/birth` 에는 있고 `/invite/[id]` 에는 없다. 결과는 「81+N/81+N」 으로 PR 본문에 적고 기존 81개가 그대로 통과했는지 따로 적는다 | `node scripts/smoke.mjs http://localhost:<포트>` 81/81 통과, `corepack pnpm test`·`typecheck`·`--filter @crossfate/web lint`·`build` 통과. 입력 폼의 성별 안내 문구 전문을 PR 본문에 적는다. |

## 5. 리스크·트레이드오프

- 리스크 1 ((b)의 중복 저장): 같은 생년월일이 결과마다 따로 저장돼 각각 3년 보관된다. 기존에도 같은 사람이 다시 입력하면 같은 일이 생기므로 처리방침의 서술(「결과는 3년 보관」)은 틀리지 않는다. 대응: 옛 결과를 지우지 않는다(task 2절). 지우기는 결과마다 소유자가 직접 한다.
- 리스크 2 (옛 결과에 구획이 남음): 옛 결과는 성별 없는 채로 남아 소유자가 다시 열면 같은 구획이 보인다. 그 화면에서 또 누르면 결과가 하나 더 생긴다. 대응: 제출 중 버튼 `disabled` 와 계산 중 화면이 연타를 막는다. 오래 열어 둔 탭의 중복은 A5 의 `created: false` 가 막는다. 서로 다른 탭에서 동시에 누르는 경우는 막지 않는다(결과가 둘 생길 뿐 해가 없다).
- 리스크 3 (새 주소): 이미 공유한 옛 링크는 성별이 없는 옛 화면을 보인다. 구획 안내(`genderPick.note`)가 「지금 보는 결과와 주소는 그대로 남아요」라고 미리 알린다. 새 결과의 공유 칸은 새 주소를 만든다.
- 리스크 4 (소유 쿠키 의존): `OWNER_SECRET` 이 없거나(미결 사안 표) 쿠키가 없는 옛 결과에서는 구획이 안 보인다. 대응: 코드로 풀 수 없다. 성별을 더하는 요청을 쿠키 없이 받으면 남의 결과로 새 결과를 만들 수 있어서 안 보이는 쪽이 안전하다. 쿠키가 없는 사람은 `/birth` 에서 성별과 함께 새로 만든다.
- 리스크 5 (서버 함수 직접 POST): 서버 액션은 화면 없이 직접 호출돼도 도착한다. 대응: 소유자 검사와 성별 검사를 UI 가 아니라 `addGenderReading` 안에 두고(배치 1) 단위 테스트가 고정한다. 소유 쿠키 서명은 결과 아이디마다 달라서 다른 결과의 쿠키로는 통과하지 못한다.
- 리스크 6 (해시 스크롤): 서버 액션 `redirect` 뒤 `#paywall` 스크롤이 안 먹을 수 있다. 대응: V3 에서 확인하고 안 되면 해시와 관련 검사를 걷어 낸다. 새 결과를 맨 위에서 여는 것은 동작에 문제가 없고 고정 바가 결제 구획을 안내한다.
- 리스크 7 (스타일 상수 추출): `Paywall` 의 클래스를 상수로 옮기다 글자가 달라지면 결제 구획 모양이 바뀐다. 대응: 한 글자도 바꾸지 않고 옮긴다. 연기 테스트 기존 81개와 두 화면(결과·궁합) 눈 확인으로 본다. 단위로 볼 판정이 없는 옮김이다.
- 리스크 8 (표시광고): 이 구획은 가격을 먼저 보여 준다. 대응: 상품 문구(`products.json`)와 가격 표기 「1,000원 (부가세 포함)」 을 그대로 쓰고 할인·한정 어휘를 더하지 않는다. 결제 전 고지(청약철회 제한·미성년자)와 확인 칸은 새 결과의 결제 구획에 그대로 있다.
- 리스크 9 (병행 task 충돌): TASK-5 가 `ui.json` 을 같이 고칠 수 있다. 새 최상위 객체와 `errors` 끝과 `birthForm` 한 줄이라 충돌 지점이 좁다. 충돌하면 rebase 로 푼다.
- 리스크 10 (연기 테스트 개수): 81 → 81+N 으로 바뀐다. 이후 task 가 「81/81」 을 기준으로 적었다면 그 숫자도 고칠 대상이다.
- 공용 심볼 fan-in: graphify skip 사유: 이 worktree 에 `.planning/graphify-out/graph.json` 이 없고 graphify MCP 는 worktree 에서 차단된다(`worktree-index-sync.md`). 수정하는 export 의 시그니처는 하나도 바뀌지 않는다. 대신 파일을 직접 읽어 호출처를 확인했다(5곳 이하). `Paywall` 은 `result/[id]/page.tsx` 와 `match/[id]/page.tsx` 2곳이 쓴다(props 그대로이고 클래스 상수만 교체). `BirthForm` 은 `birth/page.tsx` 와 `invite/[id]/page.tsx` 2곳이 쓴다(props 그대로이고 `inviterId` 유무로 줄을 나눈다). `StickyBuyBar` 는 `Paywall` 1곳과 신규 `GenderPick` 이 쓴다(파일은 고치지 않는다). `actions.ts` 는 `pickGender` 하나를 더할 뿐 기존 export 와 `FormState` 를 바꾸지 않는다. caller 0 단정은 하지 않았다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · unit apps/web/lib/__tests__/genderPick.test.ts (표시 판정 4개: 소유자 pick, 비소유자 none, 리포트 있음 paywall, 어긋난 입력 none)<br>V2 충족 · unit 같은 파일 (addGenderReading 10개: 비소유자 거절·저장소 0회, 입력 복사, 닉네임, 옛 입력 불변, 소유 쿠키, 이미 성별 있음 등. readPickRequest 2개: 키가 아이디와 성별 둘뿐)<br>V3 unit 행 충족 · unit 같은 파일 (쿠키 없으면 none, 성별만 더한 새 입력, 요청에 생년월일 없음). V3 integration 행(브라우저 흐름)은 batch 3·5 와 메인 세션 몫이라 이 batch 에서 satisfied 로 적지 않는다<br>V4 static 충족 · 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` GATE_VERIFY_RESULT=green checks=5 (설치·테스트·타입 검사·린트·빌드). 전체 473개 테스트 통과, 이 batch 추가분 16개. 연기 테스트는 batch 4·5 몫 | skip: 신규 파일 2개뿐이고 기존 export 의 시그니처·이름·props·상수를 바꾸지 않았다. 이 worktree 에 `.planning/graphify-out/graph.json` 이 없고 graphify MCP 는 worktree 에서 차단된다. 신규 심볼(`genderPickView`·`readPickRequest`·`addGenderReading`)의 호출처는 batch 3 이 만든다. 지금 caller 0 은 대조군을 못 돌려 판정 불가로 둔다 | 회차마다 뒤집은 줄을 Edit 로 바꾸고 래퍼를 돌린 뒤 Edit 로 되돌렸다. 되돌린 뒤 래퍼 green 이었고 tree 해시(e98dbf5e)가 첫 green 과 같았다.<br>R1 V1(다) `s.owner ? "pick" : "none"` 을 `"none" : "pick"` 으로 뒤집음. 판별자 `grep -c 's\.owner \? "none" : "pick"'` 0→1. red, 실패 2건: 「성별이 없는 결과를 만든 브라우저에는 성별 고르기 구획을 보인다」(expected 'none' to be 'pick'), 「성별이 없는 결과라도 링크로 들어온 사람에게는 아무것도 보이지 않는다」(expected 'pick' to be 'none')<br>R2 V1(가) `if (s.hasLuckReport) return "paywall";` 줄 삭제. 판별자 `grep -c 'hasLuckReport\) return'` 1→0. red, 실패 1건: 「상세 리포트가 있는 결과는 소유자든 아니든 결제 구획을 보인다」(expected 'none' to be 'paywall')<br>R3 V1(나) `if (s.hasGender) return "none";` 줄 삭제. 판별자 `grep -c 's\.hasGender\) return'` 1→0. red, 실패 1건: 「리포트가 없는데 성별이 있는 어긋난 결과는 소유자에게도 아무것도 보이지 않는다」(expected 'pick' to be 'none')<br>R4 V2 소유자 검사에서 `!(await deps.isOwner(request.readingId))` 제거. 판별자 `grep -c 'deps\.isOwner'` 1→0. red, 실패 1건: 「소유자가 아니면 거절하고 저장소를 한 번도 부르지 않는다」(거절 대신 `{ ok: true, id: "new-1", created: true }`). 첫 회차에는 narrate 테스트 2건이 5초 시간 초과로 함께 빨개졌으나 다른 세션의 부하 때문이었다. 같은 tree 해시로 다시 돌리자 사라졌으므로 이 변이와 무관하다<br>R5 V2 `{ ...stored.input, gender }` 를 `{ gender } as BirthInput` 으로 교체. 판별자 `grep -c '\.\.\.stored\.input'` 1→0. red 이고 래퍼 꼬리에 이름 줄이 잘려 위치로 식별했다: genderPick.test.ts:153 (「소유자가 성별을 고르면 옛 입력에 성별만 더한 새 결과가 한 번 저장된다」의 입력 비교 줄). 두 번 돌렸고 매번 narrate 시간 초과(부하)가 같이 보였지만 genderPick 쪽 실패는 153줄 하나뿐이었다<br>R6 V2 `await deps.grantOwnership(created.id);` 줄 삭제. 판별자 `grep -c 'grantOwnership\(created'` 1→0. red, 실패 1건: 「새 결과의 소유 쿠키를 새 아이디로 한 번 준다」(expected [] to deeply equal ['new-1'])<br>R7(추가) 옛 입력을 제자리에서 바꾸는 `Object.assign(stored.input, { gender })` 로 교체. 판별자 `grep -c 'Object\.assign'` 0→1. red, 실패 1건: 「새 결과를 만들어도 옛 결과의 저장된 입력에는 성별이 생기지 않는다」(옛 입력에 `gender: "female"` 이 생김). 입력 복사 케이스는 통과해서 이 케이스만 그 변이를 문다<br>마지막으로 주석 한 줄을 고친 뒤 래퍼를 다시 돌려 green 을 확인했다 | - 테스트: apps/web/lib/__tests__/genderPick.test.ts ← V1·V2·V3(unit) — 케이스 16개 / 경계값 0·단위 변환 0·판정 순서 4·null 빈값 5·화면 동작 7<br>- 테스트 이름: 제목 16개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 16개 = 케이스 16개, 모두 V·결함 종류 대응. 계획의 12~13개보다 많은 것은 시나리오마다 나눠서다(입력 복사·닉네임 있음·닉네임 없음·옛 입력 불변은 서로 다른 변이를 문다). 계획이 적은 `other` 성별 값은 `""` 와 `MALE` 이 같은 방향이라 빼고 2개만 돌린다. 「폼에 생년월일 칸을 끼워도 저장된 입력의 생년월일은 그대로」는 별도 케이스 없이 키 케이스(요청 키가 둘뿐)와 입력 복사 케이스(`{ ...stored.input, gender }` 와 같음)가 함께 받는다. 요청 키 케이스는 다섯 종류에 깔끔히 안 들어가지만 V2 「요청 인자에 생년월일이 없다」를 직접 고정하는 유일한 케이스라 남겼고 화면 동작(폼에서 서버 동작으로 들어가는 입력 경계)으로 셌다. 대체한 협력자는 소유 쿠키와 저장소 둘(함수로는 넷)이고 모듈 모킹은 0이라 상한(3 미만)을 지켰다<br>- 주석 문체: 직역·의인화·자리 0건 (genderPick.ts 주석 3곳과 테스트 이름 16개·헬퍼 주석 2곳 점검. 「결제 구획 자리」는 `자리` 를 빼고 고쳤다) |
| 2 | V4 unit 행 충족 · unit apps/web/lib/__tests__/genderPickCopy.test.ts (한국어 새 문구 7개에 금지어·연결어미 쉼표가 없다). 9개 언어의 빈 값·남은 한글은 기존 scripts/i18n/check-locale.test.mjs 가 맡는다 (재조정: 새 테스트에 처음 쓴 빈 값·한글 누출 케이스 2개를 지웠다. 같은 변이를 check-locale 이 이미 잡는다. 사유는 테스트 칸)<br>V4 static 행 충족 · 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` GATE_VERIFY_RESULT=green checks=5 (설치·테스트·타입 검사·린트·빌드). 전체 475개 테스트 통과(batch 1 까지의 473개 + 이 batch 추가분 2개). 래퍼가 tests=unset 이라 총수는 변이 회차의 vitest 요약(「Tests 2 failed | 473 passed (475)」)에서 읽었다<br>V4 integration 행(연기 테스트 81/81)은 batch 4·5 와 메인 세션 몫이라 이 batch 에서 satisfied 로 적지 않는다. V1~V3 는 이 batch 에 매핑되지 않는다 | `UiMessages`(ko/ui.json 에서 나오는 export 타입)에 키만 더했다. 기존 키 이름·모양은 그대로이고 9개 언어 파일을 타입 검사가 강제한다(typecheck green). `mcp__graphify__get_neighbors` 로 `UiMessages` 를 물으니 이웃이 포함 관계(messages.ts) 하나뿐이고 사용처 엣지가 없었다. 대조군 `getMessages` 도 같은 모양(포함 관계만)인데 실제로는 receipt.test.ts 가 부르므로 caller 0 은 근거가 못 된다. 판정 불가로 둔다. 그래프의 `UiMessages` 줄 번호(L28)가 지금 파일(55줄)과 달라 낡은 그래프로 보인다 | 회차마다 변이를 Edit 로 넣고 래퍼를 돌린 뒤 Edit 로 되돌렸다. 되돌린 뒤 판별자 0건을 확인하고 래퍼 green 을 다시 확인했다.<br>R1 V4 ko `genderPick.lead` 의 「10년 단위 흐름은」을 「대운은」으로 바꿈. 판별자 `grep -c 대운` ko/ui.json 0→1. red, 실패 1건: genderPickCopy 「한국어 문구에 대운 같은 내부어와 할인 같은 광고 어휘, 걷어낸 표현이 없다」(`genderPick.lead: 대운`). 4케이스 파일로 단독 1회, 최종 2케이스 파일로 R2 와 같이 1회 돌렸고 둘 다 이 케이스가 빨갰다<br>R2 V4 en `genderPick.title` 을 한국어 「먼저 성별을 골라 주세요」로 바꿈. 판별자 `grep -c '[가-힣]'` en/ui.json 0→1. red. 처음 쓴 genderPickCopy 한글 누출 케이스와 기존 `scripts/i18n/check-locale.test.mjs` 「en 는 기준본과 키·자리 표시·태그가 같고 한글이 남지 않는다」가 함께 빨개져 중복임을 확인했고 앞의 케이스를 지웠다. 최종 파일로 R1 과 같이 돌린 회차의 실패는 2건(check-locale 의 en 케이스, genderPickCopy 금지어 케이스)이다<br>R3 V4 ko `genderPick.note` 의 「남아요. 생년월일은」을 「남고, 생년월일은」으로 바꿈. 판별자 `grep -c '남고, '` 0→1. red, 실패 1건: genderPickCopy 「한국어 문구에서 연결어미 뒤에 쉼표를 찍지 않는다」(`genderPick.note` 에 쉼표가 잡힘)<br>R2 를 4케이스 파일로 처음 돌렸을 때 실패가 3건(genderPickCopy 2건 + check-locale 1건)이고 한 건은 래퍼 꼬리 40줄에 가려 보이지 않았다. 같은 tree 해시로 다시 돌려도 3건이라 결정적이다. 변이를 하나씩 따로 돌려 가려진 한 건이 check-locale 임을 확인했다 | - 테스트: apps/web/lib/__tests__/genderPickCopy.test.ts ← V4 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 2개 삭제 — 처음 쓴 4개 중 「모든 언어에서 문구가 비어 있지 않다」와 「한국어가 아닌 언어의 문구에는 한글이 섞이지 않는다」는 기존 check-locale.test.mjs 가 같은 변이를 이미 잡는다(코드에 `ko.trim() && !tr.trim()` 빈 값 검사와 한글 검사가 있고 R2 에서 함께 빨개졌다). 중복이라 지웠다. 계획 A9 가 「기존 테스트가 ui.json 을 보지 않는다」고 적은 것은 금지어에 한해서만 맞다. 남은 2개는 다섯 종류에 들어가지 않아 종류 합계 0 이 케이스 2개와 다르다. 한국어 금지어·연결어미 쉼표는 어느 기존 테스트도 ui.json 에서 확인하지 않는 유일한 관측점이고 AGENTS.md 「사용자 노출 문구」·conventions.md 7번 섹션과 계획 V4 가 요구하는 문구 규약 검사라 남겼다. 모킹 0<br>- 주석 문체: 직역·의인화·자리 0건 (genderPickCopy.test.ts 주석 문장 3개와 테스트 이름 2개 점검. 「기존 테스트가 금지어를 보지 않는다」를 「확인하지 않는다」로 고쳤다) |
| 3 | V4 static 충족 · 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` GATE_VERIFY_RESULT=green checks=5 (설치·테스트·타입 검사·린트·빌드). 새 서버 액션 `pickGender` 와 새 컴포넌트 `GenderPick` 이 빌드와 린트를 통과했다. 연기 테스트 81개는 메인 세션 몫이라 이 batch 에서 satisfied 로 적지 않는다<br>V1 integration 행 not-yet · 대기 — 메인 세션이 dev 서버를 띄워 브라우저로 확인. `page.tsx` 가 `genderPickView` 값에 따라 `view === "pick"` 일 때만 `GenderPick` 을, `view === "paywall"` 일 때만 기존 결제 구획을 그린다(표시 판정 자체는 batch 1 unit 이 고정). 이 워커는 dev 서버를 띄울 수 없고(검증은 게이트 래퍼만 허용) 연기 테스트 [7-2] 는 batch 5 가 만든다<br>V3 integration 행 not-yet · 같은 이유로 대기. 화면 연결은 반영했다: `pickGender` 가 소유자 검사를 `addGenderReading` 에 맡기고 성공하면 `/result/<새 아이디>#paywall` 로 `redirect`, 폼의 숨은 입력은 `readingId`·`locale` 둘뿐(생년월일 칸 없음). PC·모바일 스크린샷은 메인 몫<br>V2 는 이 batch 에 매핑되지 않는다(batch 1 unit, batch 5 integration) | 호출함: `mcp__graphify__get_neighbors` 로 `Paywall` 조회(project_path 는 worktree `.planning`). 이웃이 포함 관계(파일·Props)뿐이고 호출처 엣지가 없다. 실제 호출처는 `result/[id]/page.tsx` 와 `match/[id]/page.tsx` 둘이라(5절에서 파일을 읽어 확인) 0 은 근거가 못 된다. 판정 불가로 둔다. 시그니처 변경은 없다: `Paywall` props 는 그대로이고 `<section>` 에 `id="paywall"` 을 더하고 클래스 문자열을 `PRODUCT_SECTION_CLASS` 로 옮겼다(옮기기 전후 문자열이 같은 것을 HEAD 와 대조했다). 새 export(`pickGender`·`GenderPick`·`PRODUCT_SECTION_CLASS`)는 기존 export 를 바꾸지 않아 호환성 주석 대상이 아니다 | 해당 없음 — 새 판정이 없는 화면 연결이라 뒤집을 줄이 없다. 표시 판정(`genderPickView`)과 서버 동작(`addGenderReading`)의 변이 회차는 batch 1 R1~R7 이 맡았고 이 batch 는 그 결과를 부르기만 한다. 화면에 닿는 것은 메인 세션 연기 테스트로 확인 예정 | - 테스트: 미작성 — 새 판정이 없다. 표시 판정은 batch 1 `genderPickView` unit 이, 소유자 검사·입력 복사는 `addGenderReading` unit 이 이미 고정했다. 이 batch 의 `page.tsx` 는 그 반환값대로 그리기만 하고 `pickGender` 는 오류 코드 셋을 문구 셋으로 옮기는 대응표(`not_owner`→`notOwnerPick`, `bad_gender`→`badGender`, `not_found`→`readingGone`)와 `redirect` 뿐이다. 대응표 셋은 테스트가 고정하지 않는다<br>- 테스트 이름: 해당 없음(테스트 0개)<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 (actions.ts 주석 1건·GenderPick.tsx 주석 3건·page.tsx 주석 2건·productSection.ts 주석 1건 점검. `pickGender` 주석의 「서버 함수는 ... 도착한다」를 「서버 액션은 ... 실행된다」로, 「계산 중 화면으로 덮는다」를 「가린다」로 고쳤다) |
| 4 | V4 static 충족 · 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` GATE_VERIFY_RESULT=green checks=5 (설치·테스트·타입 검사·린트·빌드)<br>V4 integration 행 not-yet · 대기 — 사람이 dev 서버에서 `/birth` 에는 줄이 보이고 `/invite/[id]` 에는 없는 것을 확인. 이 환경에서는 dev 서버를 띄울 수 없어 코드 반영만 했다(`{!inviterId && ...}`로 궁합 상대 폼 제외) | skip: export 시그니처·props 변경 없음. `BirthForm` 은 안쪽에 JSX 한 덩어리만 더했다(호출처 `birth/page.tsx`·`invite/[id]/page.tsx` 2곳은 5절에서 파일로 확인) | 해당 없음 — 새 판정이 없는 연결(`inviterId` 유무로 줄을 가르는 JSX)이라 뒤집을 판정 줄이 없다. 화면 확인은 batch 5 의 연기 테스트가 맡는다 | - 테스트: 미작성 — 새 판정이 없다. `inviterId` 유무로 문단을 넣고 빼는 연결뿐이고 화면 확인은 batch 5 연기 테스트 [7-2] 가 받는다<br>- 테스트 이름: 해당 없음(테스트 0개)<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 (추가한 주석 없음) |
| 5 | V1 integration 행 not-yet · 미실행 — 이 환경에서 dev 서버·Playwright 를 못 띄워 `node scripts/smoke.mjs` 를 돌리지 못했다. [7-2] 에 구획 보임·쿠키 없는 컨텍스트에서 없음·성별 있는 결과의 결제 구획 유지 검사를 넣었다<br>V2 integration 행 not-yet · 미실행(같은 이유). 서버 액션 요청 본문에 `19881201` 이 없는 검사를 넣었다<br>V3 integration 행 not-yet · 미실행(같은 이유). 390 폭 넘침·버튼 높이 44 이상·여성 버튼 뒤 새 결과 이동·`#paywall` 가시 검사를 넣었다. 스크린샷은 못 찍었다<br>V4 integration 행 not-yet · 미실행. 추가한 검사는 14개라 모두 통과하면 95/95 이다(기존 81개 포함, 실행 필요). 입력 폼 안내 유무 검사 2개 포함<br>V4 static 충족 · `node --check scripts/smoke.mjs` 통과, 게이트 래퍼 GATE_VERIFY_RESULT=green checks=5. 사람이 확인할 것: 연기 테스트 95/95 와 스크린샷 | skip: 연기 스크립트 파일뿐이고 export 가 없다 | 해당 없음 — 브라우저가 있어야 도는 검사라 변이를 못 돌린다. 문법 확인만 했다 | - 테스트: scripts/smoke.mjs ← V1·V2·V3·V4 integration — 검사 14개(실행 못 함)<br>- 테스트 이름: 검사 이름 14개 대조, 직역·의인화 없음<br>- 케이스 판단: 시나리오 14개 = 검사 14개. 판정을 순수 함수로 뽑을 수 있는 것은 batch 1 이 이미 받았고 이 파일은 화면 연결 확인 몫이다. 모킹 0<br>- 주석 문체: 직역·의인화·자리 0건 (추가한 주석 4건 점검) |

## N. Notes

- 근거 기록: `.planning/epics/payment-launch/measurements/2026-10-09-payment-mobile.md` 판정 절(성별 없는 결과 두 개에서 상세 리포트 결제 구획이 없었다). 사용자 요청 원문: 「상세 결제를 유도하기에 가장 좋은 방향으로 진행하면 좋겠어」. 성별 입력을 필수로 바꾸지 않는다는 사용자 결정(2026-10-09)이 전제다.
- PR 본문에 적을 것(task 가 요구한 항목): (a)/(b) 선택과 근거(1절 A1) / 고정 바가 같은 바로 이 구획을 가리키게 한 판단(판정 요약 5번) / V1 revert-to-red 결과 / 입력 폼 성별 안내 문구 전문 / PC(1280)·모바일(390) 스크린샷 / 연기 테스트 결과(기존 81개 통과 여부와 추가 포함 총수).
- 코드로 확인한 성별의 영향 범위: 사주 `luck`·`currentLuck`(엔진) → 개인 소축 E2 → 무료 결과의 열 구간 목록(`luckChapters`)과 시기 영역 · 유료 상세 리포트(`buildLuckReport`) · 유료 궁합 풀이의 시기 문단(`timingNote`). 태국·서양·수비학 체계와 궁합 6개 항목 점수는 성별을 읽지 않는다.
- 기존 입력 폼에는 이미 성별 설명(`birthForm.genderNote`)과 `birth.hints` 의 「성별을 밝히면 10년 단위로 바뀌는 운의 흐름이 나옵니다」가 있다. 둘 다 상세 리포트를 열려면 성별이 필요하다는 점은 말하지 않는다. 새 줄은 그 한 가지만 더한다.
- 착수 지점: fc24de4
