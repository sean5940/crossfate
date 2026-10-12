<!-- template: design-doc/v1.0 -->
---
doc-type: design-doc
template-version: design-doc/v1.0
created: 2026-10-12
last-reviewed: 2026-10-12
status: active
project: crossfate
stack: null
epic-key: open-to-unlock
input-docs:
  - epics/open-to-unlock/approvals/2P-open-to-unlock-01@6f342947f0d9b720d7576fe82120d9506c022fdb.md
  - epics/open-to-unlock/approvals/DESIGN-open-to-unlock@8729b3725ceef3857d562e104f4432bc56d64b04.md
  - epics/open-to-unlock/approvals/PRD-open-to-unlock@485bfa45d07765227f34b26e1cf17d62bee7663a.md
related: []
supersedes: null
superseded-by: null
---

# open-to-unlock 승인된 상류 입력

S4a 를 기동한 tick 이 승인된 S1·S2·S3 의 승인 기록과 대상 파일에서 만든 스냅샷이다. 사람과 모델 세션은 이 파일을 고치지 않고 S4a 승인이 커밋한다. 정본은 Product 의 승인 기록이고 이 파일은 그 목록을 Source 에 옮긴 것이다.

## 1. 승인

| 단계 | 승인 ID | 승인 blob | 승인 기록 |
|---|---|---|---|
| S1 | 2P-open-to-unlock-01 | 6f342947f0d9b720d7576fe82120d9506c022fdb | epics/open-to-unlock/approvals/2P-open-to-unlock-01@6f342947f0d9b720d7576fe82120d9506c022fdb.md |
| S2 | PRD-open-to-unlock | 485bfa45d07765227f34b26e1cf17d62bee7663a | epics/open-to-unlock/approvals/PRD-open-to-unlock@485bfa45d07765227f34b26e1cf17d62bee7663a.md |
| S3 | DESIGN-open-to-unlock | 8729b3725ceef3857d562e104f4432bc56d64b04 | epics/open-to-unlock/approvals/DESIGN-open-to-unlock@8729b3725ceef3857d562e104f4432bc56d64b04.md |

## 2. S1 대상 파일

| Product 경로 | blob |
|---|---|
| epics/open-to-unlock/two-pager.md | 6f342947f0d9b720d7576fe82120d9506c022fdb |

## 3. S2 대상 파일

| Product 경로 | blob |
|---|---|
| epics/open-to-unlock/prd.md | 7fa2cc4969e1faa4f59575f338be73c5e3772a50 |
| epics/open-to-unlock/ux/analysis.md | e9c32405572fb1b5b694e484e14c9260233fb2e3 |

## 4. S3 대상 파일

| Product 경로 | blob |
|---|---|
| decisions/adr/0001-open-step-server-gate.md | 9428c5ba18deb3fefbdb6ed68612b7c2d734e597 |
| decisions/adr/0002-refund-decision-by-inquiry-time.md | fff21bb4db71dafed870e989a4bea977f06e10a0 |
| decisions/adr/0003-open-step-deployment.md | a5ef01dd8927ce5b34d2f24b8f04300a2476a802 |
| decisions/uxdr/0001-open-step-inline-report-area.md | cf37f9b8dc7588e152d2231a07dc0a63f21ae52f |
| decisions/uxdr/0002-open-step-notice-and-error-copy.md | 7243ab197f49aa653057f52e927565de43311fe2 |
| epics/open-to-unlock/test-plan.md | de0f7646a1a04ef8b17e6f886980caac338a6f8a |
| epics/open-to-unlock/ux/analysis.md | e9c32405572fb1b5b694e484e14c9260233fb2e3 |
| epics/open-to-unlock/ux/flows.json | 7a86621fe1d554c43e0a36942602470d3dc52be8 |
| epics/open-to-unlock/ux/keys.md | e6d6a83a7168f4b81abb45afaa1d5b7d19e2295b |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-01.default.png | f44e00487e991bf35c00820f350a11f166cb4565 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-01.error.png | bfc62bd8a148330188766a2ca6379cfd83c7c889 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-01.loading.png | f3aa168fe3e05f921f5c0c2d3e78294923358589 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-01.md | f71fe9fdf75d026cbc5027c8d157d781cb3500a1 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-01.offline.png | 958200f7c0ece9a4a691278397f9c7b06713d918 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-01.opened.png | ba03e8b6c8e79e5e4b3dcb0af2fc24e5d25d5bb9 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-02.default.png | f7b4eabf3f5f3ee16fb63db5112e38050dda3c56 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-02.error.png | bb08066342e9e0dc5d91d40969ff08b482bbc78c |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-02.loading.png | 8cbed899eb462bd38de5734f48de423ba2823a42 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-02.md | db4c791f6a11b45eacbeb9e0b235c59300c19692 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-02.offline.png | a715d0f5f57491cb5e3f8aa3c2a6ee14093ed8df |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-02.opened.png | 50a7f59e63440c1cd9c64cd609ff5b469f01317b |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-03.default.png | c5c91ccd3a44075289c69132016356ac5752adc0 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-03.md | a4e1e935a2b388e293df74a28b470812362f97e6 |
| epics/open-to-unlock/ux/screens/source.json | ef051bcbc65d33ed53f68932b25e73448b2d13fa |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-01.default.html | 116458a5624d6bdaff647f0aeeb9a99b221c92a2 |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-01.error.html | f84cc8d0c7cad3051aa208e2395c23a87717e11a |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-01.loading.html | f323e4494fff5a7333d73f040f21bb87a2b00346 |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-01.offline.html | 01b662dc2deb04cf2b64de43bfcdcc96fc654fbb |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-01.opened.html | 5bcbd127e30ca4f1ac1e034d833c3f76cf666aa3 |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-02.default.html | fcff7ae8b276af729d9076df4ee70e91b367df25 |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-02.error.html | dcebffafd0c7a7b9d7e034b6d68bef445a1da61b |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-02.loading.html | 2fd2077477fe6679e7fd73aceba291e7daf5a2eb |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-02.offline.html | 5d8ece965d376ffdc93e33e9252b6f50ea11aea8 |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-02.opened.html | 822df4930ee5f051fa06a85817d3ce75b775ac99 |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-03.default.html | f302e64fdeab68c1af5f0e51ac2613d6966466df |
| epics/open-to-unlock/ux/screens/source/html-file/screens.css | b4e8ea6001924bebf40a3e07af3123bbca87d05d |
| epics/open-to-unlock/ux/screens/source/html-file/tokens.css | c187b071e6c32e72e949485a509e59c1b712e373 |

## 5. UX 요지

승인된 S3 묶음의 화면 명세·UX Key 레지스트리·UXDR 에서 원문을 옮긴 사본이다. S4b 워커는 Product 를 읽지 못하므로 UI 배치와 요소를 이 절과 대조한다. 정본은 출처 파일이고 인용 줄(`> `)은 원문 그대로다. 발췌 하나는 30줄에서 자른다.

### 5.1 UX-open-to-unlock-01 결과 페이지 luck-deep 리포트 자리

- 출처: `epics/open-to-unlock/ux/screens/UX-open-to-unlock-01.md` (승인 blob `f71fe9fdf75d026cbc5027c8d157d781cb3500a1`)
- decided-by: UXDR-0001, UXDR-0002
- `na:` 상태: empty

상태별 명세 `default` 원문:

> 열기 전 표시다(REQ-open-to-unlock-001·002·003, AC-open-to-unlock-001·003·004).
>
> - 리포트 자리 안에 위에서 아래로 리포트 제목, `목차` 머리말, 목차 목록, 열기 전 안내 문구, 열어보기 버튼이 이 읽기 순서로 놓인다. 안내 문구는 버튼 바로 앞 형제 요소다.
> - 목차 목록은 그 구매자의 리포트가 담을 섹션 제목을 본문과 같은 순서·같은 문자열·같은 개수로 보인다. 목차 항목은 누를 수 없는 정적 목록(`ol`/`li`)이고 링크나 버튼 모양을 쓰지 않는다.
> - 섹션 본문 문장은 화면에도 응답 HTML 에도 없다. 숨김 처리(`display:none`·접힘 등)로 담아 두지 않는다(REQ-open-to-unlock-009, AC-open-to-unlock-012·026).
> - 안내 문구는 본문 크기(`--font-size-body`) 굵은 글씨로 색 띠가 있는 칸에 두어 작은 회색 각주가 되지 않게 한다(UXDR-0002).
> - 확인 창·동의 칸은 두지 않는다(PRD 5절).

상태별 명세 `loading` 원문:

> 열어보기를 누른 뒤 응답을 받기 전이다(REQ-open-to-unlock-008, AC-open-to-unlock-011).
>
> - 열어보기 버튼 자리에 같은 버튼이 비활성(`disabled`, `aria-busy="true"`)으로 남고 안에 진행 표시와 `여는 중…` 문구가 보인다. 진행 문구는 `role="status"` 로 스크린 리더에 알린다.
> - 목차와 안내 문구는 그대로 둔다.
> - 비활성 버튼을 더 눌러도 열어보기 요청을 더 보내지 않는다. 요청은 누른 순간 한 번만 나간다.
> - 저장 성공 응답을 받은 뒤에만 opened 로 바뀐다. 응답 전에 본문을 미리 보이는 낙관적 표시는 하지 않는다(REQ-open-to-unlock-004).

상태별 명세 `error` 원문:

> 열람 시각 저장에 실패했거나 서버가 오류로 답한 경우다(REQ-open-to-unlock-007, AC-open-to-unlock-009).
>
> - 본문 없이 default 의 목차·안내 문구·열어보기 버튼이 그대로 남는다. 버튼은 다시 누를 수 있다.
> - 버튼 바로 아래에 오류 문구 `리포트를 열지 못했어요. 열어보기를 다시 눌러 주세요.` 가 `role="alert"` 로 나타난다. 안내 문구와 버튼 사이에는 끼우지 않는다(AC-open-to-unlock-004 의 순서를 지킨다).
> - 다시 누르면 loading 으로 가고 오류 문구는 사라진다.
> - 오류 문구는 환불 가능을 암시하지 않는다(UXDR-0002).

상태별 명세 `offline` 원문:

> 브라우저가 오프라인이거나 요청이 서버에 닿지 못한 경우다(REQ-open-to-unlock-007, AC-open-to-unlock-010).
>
> - 표시는 error 와 같고 오류 문구만 `인터넷에 연결되어 있지 않아 리포트를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.` 로 바뀐다.
> - 문구는 요청이 네트워크 오류로 끝났을 때 쓴다. 서버가 응답했으면 error 문구를 쓴다.
> - 연결이 돌아와도 자동으로 다시 보내지 않는다. 구매자가 버튼을 다시 눌러야 연다(누르는 때 제공이 시작된다는 고지와 맞춘다).

상태별 명세 `opened` 원문:

> 연 뒤 표시다(REQ-open-to-unlock-004·005·006, AC-open-to-unlock-005·006·007·008).
>
> - 리포트 자리 안에 리포트 제목과 섹션마다 섹션 제목·섹션 본문이 보인다. 목차 머리말·목차 목록·열기 전 안내 문구·열어보기 버튼은 없다.
> - 방금 연 경우 같은 리포트 자리가 페이지 이동 없이 본문으로 바뀌고 초점이 첫 섹션 제목(`tabindex="-1"`)으로 옮겨진다.
> - 다시 방문하거나 두 번째 요청이 온 경우도 사용자에게는 같은 표시다. 열람 시각이 이미 있었는지는 화면에 드러내지 않는다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.open_to_unlock.01.report_area | luck-deep 리포트 자리 컨테이너. 열기 전·연 뒤 표시가 이 안에서 바뀐다 |
| uxkey:ux.open_to_unlock.01.report_title | 리포트 제목 |
| uxkey:ux.open_to_unlock.01.toc_heading | 목차 머리말. 열기 전에만 있다 |
| uxkey:ux.open_to_unlock.01.toc | 목차 목록. 열기 전에만 있고 누를 수 없다 |
| uxkey:ux.open_to_unlock.01.toc_item | 목차 항목. 섹션마다 하나이고 본문 섹션 제목과 순서·문자열이 같다 |
| uxkey:ux.open_to_unlock.01.pre_open_notice | 열기 전 안내 문구. 문서 순서에서 열어보기 버튼 앞 |
| uxkey:ux.open_to_unlock.01.open_button | 열어보기 버튼. loading 동안 비활성 |
| uxkey:ux.open_to_unlock.01.open_progress | 진행 중 표시. loading 에만 있고 열어보기 버튼 안에 있다 |
| uxkey:ux.open_to_unlock.01.open_error | 열지 못했다는 오류 문구. error·offline 에만 있다 |
| uxkey:ux.open_to_unlock.01.section_title | 본문 섹션 제목. 연 뒤에만 있다 |
| uxkey:ux.open_to_unlock.01.section_body | 본문 섹션 문장. 연 뒤에만 있고 열기 전 응답에는 없다 |

### 5.2 UX-open-to-unlock-02 궁합 페이지 match-deep 리포트 자리

- 출처: `epics/open-to-unlock/ux/screens/UX-open-to-unlock-02.md` (승인 blob `db4c791f6a11b45eacbeb9e0b235c59300c19692`)
- decided-by: UXDR-0001, UXDR-0002
- `na:` 상태: empty

상태별 명세 `default` 원문:

> 열기 전 표시다(REQ-open-to-unlock-001·002·003, AC-open-to-unlock-002·003·004).
>
> - 리포트 자리 안에 위에서 아래로 리포트 제목, `목차` 머리말, 목차 목록, 열기 전 안내 문구, 열어보기 버튼이 이 읽기 순서로 놓인다. 안내 문구는 버튼 바로 앞 형제 요소다.
> - 목차 목록은 그 구매자의 match-deep 리포트가 담을 섹션 제목을 본문과 같은 순서·같은 문자열·같은 개수로 보인다. 목차 항목은 누를 수 없는 정적 목록(`ol`/`li`)이고 링크나 버튼 모양을 쓰지 않는다.
> - 섹션 본문 문장은 화면에도 응답 HTML 에도 없다. 숨김 처리(`display:none`·접힘 등)로 담아 두지 않는다(REQ-open-to-unlock-009, AC-open-to-unlock-012·026).
> - 안내 문구는 본문 크기(`--font-size-body`) 굵은 글씨로 색 띠가 있는 칸에 두어 작은 회색 각주가 되지 않게 한다(UXDR-0002).
> - 확인 창·동의 칸은 두지 않는다(PRD 5절).

상태별 명세 `loading` 원문:

> 열어보기를 누른 뒤 응답을 받기 전이다(REQ-open-to-unlock-008, AC-open-to-unlock-011).
>
> - 열어보기 버튼 자리에 같은 버튼이 비활성(`disabled`, `aria-busy="true"`)으로 남고 안에 진행 표시와 `여는 중…` 문구가 보인다. 진행 문구는 `role="status"` 로 스크린 리더에 알린다.
> - 목차와 안내 문구는 그대로 둔다.
> - 비활성 버튼을 더 눌러도 열어보기 요청을 더 보내지 않는다. 요청은 누른 순간 한 번만 나간다.
> - 저장 성공 응답을 받은 뒤에만 opened 로 바뀐다. 응답 전에 본문을 미리 보이는 낙관적 표시는 하지 않는다(REQ-open-to-unlock-004).

상태별 명세 `error` 원문:

> 열람 시각 저장에 실패했거나 서버가 오류로 답한 경우다(REQ-open-to-unlock-007, AC-open-to-unlock-009).
>
> - 본문 없이 default 의 목차·안내 문구·열어보기 버튼이 그대로 남는다. 버튼은 다시 누를 수 있다.
> - 버튼 바로 아래에 오류 문구 `리포트를 열지 못했어요. 열어보기를 다시 눌러 주세요.` 가 `role="alert"` 로 나타난다. 안내 문구와 버튼 사이에는 끼우지 않는다(AC-open-to-unlock-004 의 순서를 지킨다).
> - 다시 누르면 loading 으로 가고 오류 문구는 사라진다.
> - 오류 문구는 환불 가능을 암시하지 않는다(UXDR-0002).

상태별 명세 `offline` 원문:

> 브라우저가 오프라인이거나 요청이 서버에 닿지 못한 경우다(REQ-open-to-unlock-007, AC-open-to-unlock-010).
>
> - 표시는 error 와 같고 오류 문구만 `인터넷에 연결되어 있지 않아 리포트를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.` 로 바뀐다.
> - 문구는 요청이 네트워크 오류로 끝났을 때 쓴다. 서버가 응답했으면 error 문구를 쓴다.
> - 연결이 돌아와도 자동으로 다시 보내지 않는다. 구매자가 버튼을 다시 눌러야 연다(누르는 때 제공이 시작된다는 고지와 맞춘다).

상태별 명세 `opened` 원문:

> 연 뒤 표시다(REQ-open-to-unlock-004·005·006, AC-open-to-unlock-005·006·007·008).
>
> - 리포트 자리 안에 리포트 제목과 섹션마다 섹션 제목·섹션 본문이 보인다. 목차 머리말·목차 목록·열기 전 안내 문구·열어보기 버튼은 없다.
> - 방금 연 경우 같은 리포트 자리가 페이지 이동 없이 본문으로 바뀌고 초점이 첫 섹션 제목(`tabindex="-1"`)으로 옮겨진다.
> - 다시 방문하거나 두 번째 요청이 온 경우도 사용자에게는 같은 표시다. 열람 시각이 이미 있었는지는 화면에 드러내지 않는다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.open_to_unlock.02.report_area | match-deep 리포트 자리 컨테이너. 열기 전·연 뒤 표시가 이 안에서 바뀐다 |
| uxkey:ux.open_to_unlock.02.report_title | 리포트 제목 |
| uxkey:ux.open_to_unlock.02.toc_heading | 목차 머리말. 열기 전에만 있다 |
| uxkey:ux.open_to_unlock.02.toc | 목차 목록. 열기 전에만 있고 누를 수 없다 |
| uxkey:ux.open_to_unlock.02.toc_item | 목차 항목. 섹션마다 하나이고 본문 섹션 제목과 순서·문자열이 같다 |
| uxkey:ux.open_to_unlock.02.pre_open_notice | 열기 전 안내 문구. 문서 순서에서 열어보기 버튼 앞 |
| uxkey:ux.open_to_unlock.02.open_button | 열어보기 버튼. loading 동안 비활성 |
| uxkey:ux.open_to_unlock.02.open_progress | 진행 중 표시. loading 에만 있고 열어보기 버튼 안에 있다 |
| uxkey:ux.open_to_unlock.02.open_error | 열지 못했다는 오류 문구. error·offline 에만 있다 |
| uxkey:ux.open_to_unlock.02.section_title | 본문 섹션 제목. 연 뒤에만 있다 |
| uxkey:ux.open_to_unlock.02.section_body | 본문 섹션 문장. 연 뒤에만 있고 열기 전 응답에는 없다 |

### 5.3 UX-open-to-unlock-03 약관·환불 정책 페이지

- 출처: `epics/open-to-unlock/ux/screens/UX-open-to-unlock-03.md` (승인 blob `a4e1e935a2b388e293df74a28b470812362f97e6`)
- decided-by: UXDR-0002
- `na:` 상태: loading, empty, error, offline

상태별 명세 `default` 원문:

> 기존 약관·환불 정책 본문에 `유료 리포트 열어보기와 환불` 절이 더해지고 그 아래 세 문장이 각각 한 문단으로 보인다(AC-open-to-unlock-020).
>
> 1. 열어보기를 누르는 때 디지털 콘텐츠 제공이 시작되고 그 뒤 청약철회를 할 수 없다.
> 2. 열지 않은 리포트는 결제 확인 시각부터 168시간 이내 문의로 전액 환불된다. 기간은 문의 접수 시각으로 판단하고(REQ-open-to-unlock-020) 문의 뒤 환불 처리 전에 열면 환불되지 않는다(REQ-open-to-unlock-010, AC-open-to-unlock-028).
> 3. 열기 전에는 목차(섹션 제목)를 보인다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.open_to_unlock.03.open_terms | 약관·환불 정책의 열어보기와 환불 절 컨테이너 |
| uxkey:ux.open_to_unlock.03.open_terms_heading | 열어보기와 환불 절 제목 |
| uxkey:ux.open_to_unlock.03.clause_open_start | 열어보기를 누르는 때 제공이 시작되고 그 뒤 청약철회를 할 수 없다는 문장 |
| uxkey:ux.open_to_unlock.03.clause_refund_window | 열기 전 결제 확인 뒤 168시간 이내 문의로 전액 환불된다는 문장 |
| uxkey:ux.open_to_unlock.03.clause_toc_preview | 열기 전에 목차를 보인다는 문장 |

### 5.4 UXDR-0001: 열어보기 단계를 리포트 자리 안의 상태 전환으로 둔다

- 출처: `decisions/uxdr/0001-open-step-inline-report-area.md` (승인 blob `cf37f9b8dc7588e152d2231a07dc0a63f21ae52f`)

Decision 절 원문:

> **결정**: 열어보기 단계는 새 페이지나 대화 상자 없이 기존 결과·궁합 페이지의 리포트 자리 안에서 열기 전 → 여는 중 → 연 뒤로 바뀌는 상태 전환으로 두고, 저장 성공 응답을 받은 뒤에만 본문으로 바꾼다.
>
> 부연:
>
> - 리포트 자리 하나(`report_area`)가 모든 상태를 품는다. 열기 전 표시의 읽기 순서는 리포트 제목 → `목차` 머리말 → 목차 목록 → 열기 전 안내 문구 → 열어보기 버튼이다. 안내 문구는 버튼 바로 앞 형제 요소다(AC-open-to-unlock-004).
> - 목차는 누를 수 없는 정적 번호 목록(`ol`)이다. 누르면 본문으로 가는 것처럼 보이지 않게 링크·버튼 모양을 쓰지 않는다.
> - 여는 중에는 열어보기 버튼을 같은 자리에 비활성(`disabled`, `aria-busy`)으로 두고 안에 진행 표시와 문구를 넣는다. 버튼을 다른 요소로 바꾸지 않아 자리가 흔들리지 않고 테스트도 같은 Key 로 비활성을 확인한다(AC-open-to-unlock-011).
> - 저장 실패·서버 오류(error)와 네트워크 실패(offline)는 같은 열기 전 표시에 오류 문구를 버튼 아래 더한다. 버튼은 다시 누를 수 있다. 연결이 돌아와도 자동 재전송하지 않는다(누르는 순간 제공이 시작된다는 고지와 맞춘다).
> - 연 뒤에는 목차·안내·버튼을 걷고 섹션 제목·본문을 보인다. 방금 연 경우 초점을 첫 섹션 제목으로 옮긴다.
> - 화면 명세는 열기 전 표시를 필수 다섯 상태로, 연 뒤 표시를 추가 상태 `opened` 로 적는다. 흐름 그래프에는 열어보기 버튼의 같은 화면 replace 간선을 둔다.
> - 결제 확인 전·환불된 구매의 표시는 바꾸지 않는다(PRD 5절).
> - 열어보기 단계 운영 배포 전에 결제가 확인된 구매(테스트 결제와 실구매)는 배포 때 열람 시각이 배포 시각으로 채워져(REQ-open-to-unlock-014, Q-open-to-unlock-18) 연 뒤 표시로 바로 보인다. 새 표시 상태나 따로 보일 공지를 두지 않는다.

### 5.5 UXDR-0002: 열기 전 안내·오류·약관 문구와 안내 문구의 눈에 띄는 표시

- 출처: `decisions/uxdr/0002-open-step-notice-and-error-copy.md` (승인 blob `7243ab197f49aa653057f52e927565de43311fe2`)

Decision 절 원문:

> **결정**: 화면 명세의 한국어 문구를 정본으로 두고, 열기 전 안내 문구는 본문 크기 굵은 글씨의 색 띠 칸에 버튼 바로 앞에 두며, 오류 문구는 다시 누르라는 행동만 말하고 열람 여부나 환불을 말하지 않는다.
>
> 부연:
>
> | 자리 | 문구 | 이유 |
> |---|---|---|
> | 열기 전 안내 문구 | 열어보면 환불할 수 없어요. 열어보기를 누르는 순간 리포트 제공이 시작돼요. | 결과(환불 불가)를 먼저 말하고 언제부터인지(누르는 순간)를 잇는다. 약관 첫 문장과 같은 뜻이다 |
> | 열어보기 버튼 | 열어보기 | PRD 용어 open_button 과 같다. 안내 문구가 버튼 이름을 그대로 불러 무엇을 누르면 되는지 잇는다 |
> | 진행 중 표시 | 여는 중… | 버튼 안 짧은 문구 |
> | 오류 문구(error) | 리포트를 열지 못했어요. 열어보기를 다시 눌러 주세요. | "열지 못했다"는 화면 결과만 말한다. 저장 여부를 단정하지 않고 환불을 말하지 않는다 |
> | 오류 문구(offline) | 인터넷에 연결되어 있지 않아 리포트를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요. | 고칠 행동(연결 확인)을 더한다. 네트워크 오류로 끝난 요청에만 쓴다 |
> | 약관 절 제목 | 유료 리포트 열어보기와 환불 | |
> | 약관 문장 1 | 유료 리포트는 열어보기를 누르는 때 디지털 콘텐츠 제공이 시작되며, 그 뒤에는 청약철회(환불)를 할 수 없습니다. | REQ-open-to-unlock-016 첫째 |
> | 약관 문장 2 | 열어보기를 누르지 않은 리포트는 결제 확인 시각부터 168시간(7일) 이내에 문의하시면 결제 금액 전액을 환불해 드립니다. 기간은 문의를 접수한 시각을 기준으로 판단하며, 문의한 뒤 환불 처리 전에 열어보기를 누르면 환불되지 않습니다. | REQ-open-to-unlock-016 둘째. 판정 시각은 REQ-open-to-unlock-020. 끝 구절은 문의 뒤에 연 결제를 거절하는 REQ-open-to-unlock-010·AC-open-to-unlock-028 과 맞춘다 |
> | 약관 문장 3 | 열어보기를 누르기 전에는 리포트의 목차(섹션 제목)를 미리 보여 드립니다. | REQ-open-to-unlock-016 셋째 |
>
> - 안내 문구 표시: 글자 크기는 본문 크기(`--font-size-body`) 이상, 굵게, 왼쪽 색 띠와 옅은 배경의 칸. 글자색과 배경의 대비는 WCAG AA(4.5:1) 이상이다. 작은 회색 각주나 접힘으로 두지 않는다.
> - 오류 문구는 `role="alert"` 로 나타날 때 읽히고, 진행 중 문구는 `role="status"` 로 알린다.
> - 다른 언어(`[locale]`)의 문구는 같은 뜻으로 옮긴다. 이 결정은 한국어만 정한다.
