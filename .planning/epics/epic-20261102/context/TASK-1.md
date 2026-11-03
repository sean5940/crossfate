# epic-20261102 설계 사본 — 화면 명세 3절 「보이는 문구」 원문

S4a 생산 세션이 S4b 워커용으로 옮긴 사본이다. S4b 워커는 Product 를 읽지 못한다. 원문과 다르면 원문이 이긴다. 화면 명세의 상태별 명세·Key 표는 `brief.md` 5절에 있다. TASK-1·3·4·6·7 이 문구 파일 값으로, TASK-0b·0d 가 테스트 안 기대 상수로 쓴다(테스트 계획 1절 「문구」).

## 1. 출처

| Product 경로 | git blob | 입력 사본 sha256 |
|---|---|---|
| epics/epic-20261102/ux/screens/UX-epic-20261102-01.md | b08c13b34d47b2bdb1ee81aff4ea228b94fe37d7 | 9100cd087d41e63abbd288169afd4a12a17d15839cf4e1fac23fcd5ec8a9da04 |
| epics/epic-20261102/ux/screens/UX-epic-20261102-02.md | e65beeda79c770bbf35d95c33088caaa73ffeef6 | 14ce4d490ff9d5af240ffae8fb81b7f268231084fa5d6b2de03a7be9820b4fac |
| epics/epic-20261102/ux/screens/UX-epic-20261102-03.md | dc1d2aa8ed451ad179684b3cc91bdf6676ae6b3e | d0d00ae311314514239665e75a5dd9e313359b73c55e520655380afe2c865202 |
| epics/epic-20261102/ux/screens/UX-epic-20261102-04.md | 93c72d49759973bfd3375995b1b7baf0df45c60f | 11e7e815a2f805f6d1e7bbada577c8712b8e3da538d6594db6c533c35d77929d |
| epics/epic-20261102/ux/screens/UX-epic-20261102-05.md | fffb1ee95bb95b1ce2497c8e0720105fa7be388f | 0e6f3bdb7fe6ce29d8cfcad2efafe487226d084e714d44ff80dcebaac80cdd89 |
| epics/epic-20261102/ux/screens/UX-epic-20261102-06.md | 856fcbd02b8a95ade115e44b37e56c483b4fbe36 | 7497d0fddbcc03eafde2c3daf2879e66e75ad9e819d1ce9cdfa6b37d84461463 |

## 2. UX-epic-20261102-01 대시보드형 메인

| 자리 | 문구 |
|---|---|
| 소개 제목(ko) | 생년월일 하나로 네 가지 운세를 겹쳐 봐요 |
| 소개 제목(en) | Four readings from one birth date |
| 시작 안내(ko) | 어느 운세든 생년월일 입력으로 시작해요. 설치나 가입은 없어요. |
| 시작 안내(en) | Every reading starts with your birth date. No app, no sign-up. |
| 결과 수 줄(ko, 틀) | 지금까지 <N>번 운세를 봤어요 |
| 결과 수 줄(ko, 예시) | 지금까지 1,235번 운세를 봤어요 |
| 결과 수 줄(en, 틀) | Fortunes read so far: <N> |
| 결과 수 줄(en, 예시) | Fortunes read so far: 1,235 |
| 개인 운세 이름(ko) | 개인 운세 |
| 개인 운세 설명(ko) | 네 가지 풀이를 겹쳐 내 운세를 봐요 |
| 그룹 운세 이름(ko) | 그룹 운세 |
| 그룹 운세 설명(ko) | 동료·친구와 초대 링크 하나로 함께 봐요 |
| 궁합 이름(ko) | 궁합 |
| 궁합 설명(ko) | 둘이서 봐요. 상대는 링크로 생년월일만 넣어요 |
| 개인 운세 이름(en) | Personal fortune |
| 개인 운세 설명(en) | Your fortune from four readings, side by side |
| 궁합 이름(en) | Compatibility |
| 궁합 설명(en) | For two. Your partner only adds a birth date from your link |

## 3. UX-epic-20261102-02 생년월일 입력과 시작 표시

| 자리 | 문구 |
|---|---|
| 그룹 시작 제목(ko) | 그룹 운세를 시작해요 |
| 그룹 시작 안내(ko) | 먼저 내 생년월일을 넣어요. 결과가 나오면 그룹 만들기 자리로 바로 가요. |
| 궁합 시작 제목(ko) | 궁합을 시작해요 |
| 궁합 시작 안내(ko) | 먼저 내 생년월일을 넣어요. 결과가 나오면 궁합 초대 자리로 바로 가요. |
| 궁합 시작 제목(en) | Start a compatibility reading |
| 궁합 시작 안내(en) | First, add your birth date. Your result opens right at the invite step. |

## 4. UX-epic-20261102-03 개인 결과의 시작 자리

이 에픽이 더하는 문구만 적는다. 기존 그룹 자리 문구는 UX-fortune-calendar-05 3절이 정본이다.

| 자리 | 문구 |
|---|---|
| 그룹 시작 자리 제목(ko) | 여기서 그룹 운세를 시작해요 |
| 궁합 시작 자리 제목(ko) | 여기서 궁합을 시작해요 |
| 궁합 시작 자리 제목(en) | Start your compatibility reading here |

## 5. UX-epic-20261102-04 결제 화면

결제 화면의 존댓말(`~습니다`)을 따른다. 상품 제공 방법·청약철회 안내 첫 문장·누구나 열기 고지·제한 사실 문장·동의 칸 문구·결제 버튼은 UX-open-to-unlock-04(UXDR-0003)의 지금 글이다. 이 에픽은 청약철회 안내를 두 문장으로 나눠 둘째 문장을 제한 사실 문장으로 접힘 밖에 둘 뿐 글자를 바꾸지 않는다(REQ-epic-20261102-013). 아래는 ko 정본이고 다른 결제 로케일은 지금 그 로케일 글을 같은 자리에 둔다.

| 자리 | 문구 |
|---|---|
| 접힘 제목(닫힘) | 결제 전 안내 더 보기 |
| 접힘 제목(열림) | 결제 전 안내 접기 |
| 접힌 본문 소제목 1 | 상품 제공 방법 |
| 접힌 본문 문단 1 | 결제가 확인되면 이 화면에 리포트 목차와 열어보기 버튼이 보입니다. 열어보기를 눌러야 리포트 본문이 열리며, 그때 리포트 제공이 시작됩니다. |
| 접힌 본문 소제목 2 | 청약철회 안내 |
| 접힌 본문 문단 2 | 열어보기를 누르기 전에는 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 문의하시면 결제 금액 전액을 환불해 드립니다. |
| 접힌 본문 소제목 3 | 누가 열 수 있나요 |
| 접힌 본문 문단 3 | 결제가 확인되면 이 결과 링크를 가진 사람은 누구나 어느 브라우저에서나 열어보기를 누를 수 있으며, 누가 열든 그때부터 단순 변심으로는 환불할 수 없습니다. |
| 환불 정책 링크 | 환불 정책 보기 |
| 제한 사실 문장 | 열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다. |
| 동의 칸 문구(지금 글) | 열어보기를 누르면 리포트 제공이 시작되며, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의합니다. |
| 결제 버튼(지금 글) | 결제하기 |

## 6. UX-epic-20261102-05 분석 쿠키 동의 배너와 쿠키 설정 링크

배너 말투는 해요체이고 꾸밈 없이 사실만 말한다. 버튼은 누르면 일어날 일을 말하고 「확인」 단독을 쓰지 않는다.

| 자리 | 문구 |
|---|---|
| 설명(ko) | 어떤 기능이 많이 쓰이는지 세려고 Google Analytics 쿠키를 써요. 허용할 때만 켜져요. |
| 처리방침 링크(ko) | 개인정보처리방침에서 자세히 보기 |
| 허용 버튼(ko) | 분석 쿠키 허용 |
| 거부 버튼(ko) | 허용 안 함 |
| 쿠키 설정 링크(ko) | 쿠키 설정 |
| 설명(en) | We use Google Analytics cookies to count which features get used. They only turn on if you allow them. |
| 처리방침 링크(en) | Details in our privacy policy |
| 허용 버튼(en) | Allow analytics |
| 거부 버튼(en) | Don't allow |
| 쿠키 설정 링크(en) | Cookie settings |

영역 이름(`aria-label`, 보이지 않음): ko 「분석 쿠키 동의」, en 「Analytics cookie consent」.

## 7. UX-epic-20261102-06 개인정보처리방침 Google Analytics 항목

시안의 시행일 2026년 11월 16일은 예시 값이다. 실제 값은 이 절이 운영에 나가는 날이고 엔지니어가 배포 판에서 정한다. 그 값만 바꾸고 나머지 글은 아래 그대로 둔다.

| 자리 | 문구 |
|---|---|
| 절 제목(ko) | Google Analytics(분석 쿠키) |
| 개정 시행일(ko, 틀) | 개정 시행일: <YYYY>년 <M>월 <D>일 |
| 개정 시행일(ko, 예시) | 개정 시행일: 2026년 11월 16일 |
| 소제목 1(ko) | 처리 항목 |
| 처리 항목(ko) | 분석 쿠키를 허용한 브라우저의 쿠키 식별자(_ga), 본 페이지 주소, 메인 보기·기능 카드 누름·결제 화면 보기·결제 버튼 누름 기록과 그 값(화면 꼴, 고른 카드, 상품), 브라우저·기기 종류, 나라와 도시 수준의 대략적인 접속 위치를 처리합니다. 생년월일·출생 시각·출생지·이름·연락처·결과 아이디는 보내지 않습니다. |
| 소제목 2(ko) | 처리 목적 |
| 처리 목적(ko) | 어떤 기능이 얼마나 쓰이는지와 결제 화면에서 결제 버튼까지 가는 비율을 세어 화면을 고치는 데 씁니다. |
| 소제목 3(ko) | 보유 기간 |
| 보유 기간(ko) | Google Analytics 는 수집한 날부터 14개월 뒤 기록을 지웁니다. 브라우저의 _ga 쿠키는 마지막 방문부터 2년 뒤 만료되며, 허용을 철회하면 바로 지웁니다. |
| 소제목 4(ko) | 국외 이전 |
| 받는 자 이름표(ko) | 받는 자 |
| 받는 자(ko) | Google LLC |
| 나라 이름표(ko) | 나라 |
| 나라(ko) | 미국 |
| 이전 항목 이름표(ko) | 이전 항목 |
| 이전 항목(ko) | 위 처리 항목과 같습니다. |
| 이전 시기와 방법 이름표(ko) | 이전 시기와 방법 |
| 이전 시기와 방법(ko) | 허용한 뒤 페이지를 보거나 버튼을 누를 때마다 인터넷으로 보냅니다. |
| 소제목 5(ko) | 거부와 철회 방법 |
| 거부와 철회 방법(ko) | 분석 쿠키를 허용하지 않아도 모든 기능을 똑같이 쓸 수 있습니다. 허용한 뒤에도 쿠키 설정에서 「허용 안 함」을 고르면 수집이 멈추고 이 사이트의 _ga 쿠키를 지웁니다. |
| 쿠키 설정 링크(ko) | 쿠키 설정 열기 |
| 절 제목(en) | Google Analytics (analytics cookies) |
| 개정 시행일(en, 틀) | Effective date of this revision: <Month> <D>, <YYYY> |
| 개정 시행일(en, 예시) | Effective date of this revision: November 16, 2026 |
| 소제목 1(en) | What we process |
| 처리 항목(en) | If you allow analytics cookies, we process a cookie ID (_ga), the page address, records of viewing the home page, tapping a feature card, viewing the checkout page and tapping the pay button with their values (layout, card, product), browser and device type, and approximate location at country and city level. We do not send your birth date, birth time, birthplace, name, contact details or result ID. |
| 소제목 2(en) | Why |
| 처리 목적(en) | To count how much each feature is used and how many checkout views reach the pay button, so we can improve these pages. |
| 소제목 3(en) | How long we keep it |
| 보유 기간(en) | Google Analytics deletes the records 14 months after collection. The _ga cookie in your browser expires 2 years after your last visit, and we delete it as soon as you withdraw consent. |
| 소제목 4(en) | Transfer abroad |
| 받는 자 이름표(en) | Recipient |
| 받는 자(en) | Google LLC |
| 나라 이름표(en) | Country |
| 나라(en) | United States |
| 이전 항목 이름표(en) | What is transferred |
| 이전 항목(en) | The same items listed above. |
| 이전 시기와 방법 이름표(en) | When and how |
| 이전 시기와 방법(en) | Sent over the internet each time you view a page or tap a button after allowing. |
| 소제목 5(en) | How to refuse or withdraw |
| 거부와 철회 방법(en) | You can use every feature the same way without allowing analytics cookies. After allowing, choose “Don't allow” in cookie settings to stop collection and delete this site's _ga cookie. |
| 쿠키 설정 링크(en) | Open cookie settings |
