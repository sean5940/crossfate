<!-- template: design-doc/v1.0 -->
---
doc-type: design-doc
template-version: design-doc/v1.0
created: 2026-10-22
last-reviewed: 2026-10-22
status: active
project: crossfate
stack: null
epic-key: open-to-unlock
input-docs:
  - epics/open-to-unlock/approvals/2P-open-to-unlock-01@185047fdf942811805be806a4d43c5c7253f8148.md
  - epics/open-to-unlock/approvals/DESIGN-open-to-unlock@235233c82bb27a08a72e0fbb154e91fb0e2c2b7c.md
  - epics/open-to-unlock/approvals/PRD-open-to-unlock@dca983737f117c7a92a2bd60addd86ab4cccfa31.md
related: []
supersedes: null
superseded-by: null
---

# open-to-unlock 승인된 상류 입력

S4a 를 기동한 tick 이 승인된 S1·S2·S3 의 승인 기록과 대상 파일에서 만든 스냅샷이다. 사람과 모델 세션은 이 파일을 고치지 않고 S4a 승인이 커밋한다. 정본은 Product 의 승인 기록이고 이 파일은 그 목록을 Source 에 옮긴 것이다.

## 1. 승인

| 단계 | 승인 ID | 승인 blob | 승인 기록 |
|---|---|---|---|
| S1 | 2P-open-to-unlock-01 | 185047fdf942811805be806a4d43c5c7253f8148 | epics/open-to-unlock/approvals/2P-open-to-unlock-01@185047fdf942811805be806a4d43c5c7253f8148.md |
| S2 | PRD-open-to-unlock | dca983737f117c7a92a2bd60addd86ab4cccfa31 | epics/open-to-unlock/approvals/PRD-open-to-unlock@dca983737f117c7a92a2bd60addd86ab4cccfa31.md |
| S3 | DESIGN-open-to-unlock | 235233c82bb27a08a72e0fbb154e91fb0e2c2b7c | epics/open-to-unlock/approvals/DESIGN-open-to-unlock@235233c82bb27a08a72e0fbb154e91fb0e2c2b7c.md |

## 2. S1 대상 파일

| Product 경로 | blob |
|---|---|
| epics/open-to-unlock/two-pager.md | 185047fdf942811805be806a4d43c5c7253f8148 |

## 3. S2 대상 파일

| Product 경로 | blob |
|---|---|
| epics/open-to-unlock/prd.md | 2b8a0e825bc8ea67e48986aeab046c8eaa121228 |
| epics/open-to-unlock/ux/analysis.md | 80c71b8da0e80ea7a78bc5428af9116a5805b2d8 |

## 4. S3 대상 파일

| Product 경로 | blob |
|---|---|
| decisions/adr/0001-open-step-server-gate.md | c196dd80ca7924241f3df347bd14538a07613179 |
| decisions/adr/0002-refund-decision-by-inquiry-time.md | 083cbffdd37a0acd71cafc393ae6d6fc64ef8c12 |
| decisions/adr/0003-open-step-deployment.md | 3948d30551950b8cb1a45609b5d22c59b0ac3cda |
| decisions/adr/0004-checkout-and-contract-copy.md | b9e66e087a27c0c2a944436bb6220e08718b8a71 |
| decisions/uxdr/0001-open-step-inline-report-area.md | 05253a828451c92d2c5e9fb6a7245621ce50974f |
| decisions/uxdr/0002-open-step-notice-and-error-copy.md | 17cecc14129396cef109d8ee405cc6baacd902ed |
| decisions/uxdr/0003-anyone-opens-notice-and-checkout-copy.md | 1b7704454e80bf029932444f2c191bb9d275b6cf |
| decisions/uxdr/0004-legal-existing-clauses-open-step.md | a6335a23a8cccf348513b57f1eeabcd181f0c284 |
| epics/open-to-unlock/test-plan.md | e79faefad19b00d33e9a8ed12d1fe9d26baf1ff1 |
| epics/open-to-unlock/ux/analysis.md | 80c71b8da0e80ea7a78bc5428af9116a5805b2d8 |
| epics/open-to-unlock/ux/flows.json | a67a90110ffebebd5bf0992755d00f552315edbc |
| epics/open-to-unlock/ux/keys.md | fa1374bc6f00dd461272a54b25c42e45b87627e5 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-01.default.png | 67d3094d01729e8564e283d9e29ac38c98f0c7eb |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-01.error.png | 3d955756066b8420261c235996c281536ee77507 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-01.loading.png | 1c13e0cba3358295fbaa94f93dc22ced07088ccd |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-01.md | 0793cd1a03c41a7c9ac1a3ef54edddc38c217d9a |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-01.offline.png | 7869caf3fad4ade4a697ce329836a4d9af4f77b1 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-01.opened.png | ba03e8b6c8e79e5e4b3dcb0af2fc24e5d25d5bb9 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-02.default.png | 025c5e0e1a33124ba0ada5c0598106b874e30db8 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-02.error.png | 3c276bd6b422a60b7ea328c1111935c7c78c4fc9 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-02.loading.png | d404a8e71b8d68fd620795124d8dbf8321898c63 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-02.md | ab9b9401407f4f72a5392b067d14453ac1f76180 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-02.offline.png | b79849bbcc5f7f97e120a66d8552bc37699815d6 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-02.opened.png | ed498333405b88512690b7780869c971a865c030 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-03.default.png | 7525cd8b5a4aaa106da512df4b682836b0ecc691 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-03.md | aace97f67e489654cd4b5d5a3948c6150dffec21 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-03.terms.png | 13ffb0e130391c4086bf8e19aa0080090e6a0c16 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-04.default.png | e4981cc7d626d03148ba264ac67bb8f443f6fcb8 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-04.md | e7b493d29fcd212da30ee28ab44a5137da9656c2 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-05.default.png | c1e9cf24a0a49b0b8f010f15c48f0566e63605f7 |
| epics/open-to-unlock/ux/screens/UX-open-to-unlock-05.md | 8095170c72aac679f98f0d51cef5c9f5f115bd2e |
| epics/open-to-unlock/ux/screens/source.json | ef051bcbc65d33ed53f68932b25e73448b2d13fa |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-01.default.html | 5def612bf623ead09fe246759d0ced9a565ff29e |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-01.error.html | 0e06cf30f6513f9ba448fce0a92e8ed47adb31e6 |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-01.loading.html | c6e6f00864fc2e9cb897abad9c70692456ded76d |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-01.offline.html | 22383e0b5fd5098d13b07e2eb72b8a2a1e8f432b |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-01.opened.html | 5bcbd127e30ca4f1ac1e034d833c3f76cf666aa3 |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-02.default.html | 4edae793598686e7362acb14f437aaf967725c94 |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-02.error.html | ddd6f1eca5028701e8ccd2317949578ceb4ccf97 |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-02.loading.html | 47fa5dfe9a1304679296ea361ec8384c150404b9 |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-02.offline.html | 104c9734199f31c58526d0683c6a866b8cd7110f |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-02.opened.html | 0e12db0c33e97229a443218d5d55a71292ba185b |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-03.default.html | 0b38fb966f903a0baf8fe5fd9c86a5debaafe01c |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-03.terms.html | 157b77d2e05c4347dc373578e9afd283089f1a70 |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-04.default.html | 2e207479eedc4682033f82a6788cdd510220ae93 |
| epics/open-to-unlock/ux/screens/source/html-file/UX-open-to-unlock-05.default.html | 4c4dc35f8645eecaba09506eb14849ddad91beb7 |
| epics/open-to-unlock/ux/screens/source/html-file/screens.css | 8133de5d01abfa557be5f0001f494a778c59ca00 |
| epics/open-to-unlock/ux/screens/source/html-file/tokens.css | c187b071e6c32e72e949485a509e59c1b712e373 |

## 5. UX 요지

승인된 S3 묶음의 화면 명세·UX Key 레지스트리·UXDR 에서 원문을 옮긴 사본이다. S4b 워커는 Product 를 읽지 못하므로 UI 배치와 요소를 이 절과 대조한다. 정본은 출처 파일이고 인용 줄(`> `)은 원문 그대로다. 발췌 하나는 30줄에서 자른다.

### 5.1 UX-open-to-unlock-01 결과 페이지 luck-deep 리포트 자리

- 출처: `epics/open-to-unlock/ux/screens/UX-open-to-unlock-01.md` (승인 blob `0793cd1a03c41a7c9ac1a3ef54edddc38c217d9a`)
- decided-by: UXDR-0001, UXDR-0002, UXDR-0003
- `na:` 상태: empty

상태별 명세 `default` 원문:

> 열기 전 표시다(REQ-open-to-unlock-001·002·003·022, AC-open-to-unlock-001·003·004·032).
>
> - 리포트 자리 안에 위에서 아래로 리포트 제목, `목차` 머리말, 목차 목록, 열기 전 안내 문구, 누구나 열기 고지, 열어보기 버튼이 이 읽기 순서로 놓인다. 두 문구 모두 버튼과 같은 리포트 자리 안, 문서 순서에서 버튼보다 앞이다. 누구나 열기 고지는 버튼 바로 앞 형제 요소다(UXDR-0003).
> - 안내 문구는 "열면 어떻게 되나"(단순 변심으로는 환불 불가, 누르는 순간 제공 시작)를, 누구나 열기 고지는 "누가 열 수 있나"(링크를 가진 누구나, 누가 열든 그때부터 환불 불가)를 말한다. AC 가 각 요소를 따로 찾도록 두 요소로 둔다.
> - 목차 목록은 그 리포트가 담을 섹션 제목을 본문과 같은 순서·같은 문자열·같은 개수로 보인다. 목차 항목은 누를 수 없는 정적 목록(`ol`/`li`)이고 링크나 버튼 모양을 쓰지 않는다.
> - 섹션 본문 문장은 화면에도 응답 HTML 에도 없다. 숨김 처리(`display:none`·접힘 등)로 담아 두지 않는다(REQ-open-to-unlock-009, AC-open-to-unlock-012·026).
> - 두 문구는 본문 크기(`--font-size-body`) 굵은 글씨로 색 띠가 있는 칸에 두어 작은 회색 각주가 되지 않게 한다(UXDR-0002).
> - 확인 창·동의 칸·구매자 확인 입력(결제자 이름 등)은 두지 않는다(PRD 5절).

상태별 명세 `loading` 원문:

> 열어보기를 누른 뒤 응답을 받기 전이다(REQ-open-to-unlock-008, AC-open-to-unlock-011).
>
> - 열어보기 버튼 자리에 같은 버튼이 비활성(`disabled`, `aria-busy="true"`)으로 남고 안에 진행 표시와 `여는 중…` 문구가 보인다. 진행 문구는 `role="status"` 로 스크린 리더에 알린다.
> - 목차·안내 문구·누구나 열기 고지는 그대로 둔다.
> - 비활성 버튼을 더 눌러도 열어보기 요청을 더 보내지 않는다. 요청은 누른 순간 한 번만 나간다.
> - 저장 성공 응답을 받은 뒤에만 opened 로 바뀐다. 응답 전에 본문을 미리 보이는 낙관적 표시는 하지 않는다(REQ-open-to-unlock-004).

상태별 명세 `error` 원문:

> 열람 시각 저장에 실패했거나 서버가 오류로 답한 경우다(REQ-open-to-unlock-007, AC-open-to-unlock-009).
>
> - 본문 없이 default 의 목차·안내 문구·누구나 열기 고지·열어보기 버튼이 그대로 남는다. 버튼은 다시 누를 수 있다.
> - 버튼 바로 아래에 오류 문구 `리포트를 열지 못했어요. 열어보기를 다시 눌러 주세요.` 가 `role="alert"` 로 나타난다. 두 문구와 버튼 사이에는 끼우지 않는다(AC-open-to-unlock-004·032 의 순서를 지킨다).
> - 다시 누르면 loading 으로 가고 오류 문구는 사라진다.
> - 오류 문구는 환불 가능을 암시하지 않는다(UXDR-0002).

상태별 명세 `offline` 원문:

> 브라우저가 오프라인이거나 요청이 서버에 닿지 못한 경우다(REQ-open-to-unlock-007, AC-open-to-unlock-010).
>
> - 표시는 error 와 같고 오류 문구만 `인터넷에 연결되어 있지 않아 리포트를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.` 로 바뀐다.
> - 문구는 요청이 네트워크 오류로 끝났을 때 쓴다. 서버가 응답했으면 error 문구를 쓴다.
> - 연결이 돌아와도 자동으로 다시 보내지 않는다. 버튼을 다시 눌러야 연다(누르는 때 제공이 시작된다는 고지와 맞춘다).

상태별 명세 `opened` 원문:

> 연 뒤 표시다(REQ-open-to-unlock-004·005·006·021, AC-open-to-unlock-005·006·007·008·031).
>
> - 리포트 자리 안에 리포트 제목과 섹션마다 섹션 제목·섹션 본문이 보인다. 목차 머리말·목차 목록·열기 전 안내 문구·누구나 열기 고지·열어보기 버튼은 없다.
> - 방금 연 경우 같은 리포트 자리가 페이지 이동 없이 본문으로 바뀌고 초점이 첫 섹션 제목(`tabindex="-1"`)으로 옮겨진다.
> - 다시 방문하거나 두 번째 요청이 온 경우, 다른 사람이 먼저 연 경우도 사용자에게는 같은 표시다. 열람 시각이 이미 있었는지, 누가 언제 열었는지는 화면에 드러내지 않는다(analysis.md N절).

| UXKEY | 설명 |
|---|---|
| uxkey:ux.open_to_unlock.01.report_area | luck-deep 리포트 자리 컨테이너. 열기 전·연 뒤 표시가 이 안에서 바뀐다 |
| uxkey:ux.open_to_unlock.01.report_title | 리포트 제목 |
| uxkey:ux.open_to_unlock.01.toc_heading | 목차 머리말. 열기 전에만 있다 |
| uxkey:ux.open_to_unlock.01.toc | 목차 목록. 열기 전에만 있고 누를 수 없다 |
| uxkey:ux.open_to_unlock.01.toc_item | 목차 항목. 섹션마다 하나이고 본문 섹션 제목과 순서·문자열이 같다 |
| uxkey:ux.open_to_unlock.01.pre_open_notice | 열기 전 안내 문구. "단순 변심" 을 담고 문서 순서에서 열어보기 버튼 앞 |
| uxkey:ux.open_to_unlock.01.anyone_opens_notice | 누구나 열기 고지. 어느 브라우저에서나 열기 전에 있고 문서 순서에서 열어보기 버튼 바로 앞 |
| uxkey:ux.open_to_unlock.01.open_button | 열어보기 버튼. 어느 브라우저에서나 같고 loading 동안 비활성 |
| uxkey:ux.open_to_unlock.01.open_progress | 진행 중 표시. loading 에만 있고 열어보기 버튼 안에 있다 |
| uxkey:ux.open_to_unlock.01.open_error | 열지 못했다는 오류 문구. error·offline 에만 있다 |
| uxkey:ux.open_to_unlock.01.section_title | 본문 섹션 제목. 연 뒤에만 있다 |
| uxkey:ux.open_to_unlock.01.section_body | 본문 섹션 문장. 연 뒤에만 있고 열기 전 응답에는 없다 |

### 5.2 UX-open-to-unlock-02 궁합 페이지 match-deep 리포트 자리와 궁합 유료 항목

- 출처: `epics/open-to-unlock/ux/screens/UX-open-to-unlock-02.md` (승인 blob `ab9b9401407f4f72a5392b067d14453ac1f76180`)
- decided-by: UXDR-0001, UXDR-0002, UXDR-0003
- `na:` 상태: empty

상태별 명세 `default` 원문:

> 열기 전 표시다(REQ-open-to-unlock-001·002·003·022·023, AC-open-to-unlock-002·003·004·032·033).
>
> - 리포트 자리 안에 위에서 아래로 리포트 제목, `목차` 머리말, 목차 목록, 열기 전 안내 문구, 누구나 열기 고지, 열어보기 버튼이 이 읽기 순서로 놓인다. 두 문구 모두 버튼과 같은 리포트 자리 안, 문서 순서에서 버튼보다 앞이다. 누구나 열기 고지는 버튼 바로 앞 형제 요소다(UXDR-0003).
> - 목차 목록은 그 match-deep 리포트가 담을 섹션 제목을 본문과 같은 순서·같은 문자열·같은 개수로 보인다. 목차 항목은 누를 수 없는 정적 목록(`ol`/`li`)이고 링크나 버튼 모양을 쓰지 않는다.
> - 궁합 유료 항목(`match_paid_items` 와 그 안의 궁합 점수·카드·조언)은 화면에도 응답 HTML 에도 없다. 숨김 처리로 담아 두지 않고 그 자리에 자리표시나 잠금 표시도 두지 않는다(analysis.md N절). 궁합 유료 항목 밖의 기존 궁합 영역은 그대로 보인다.
> - 섹션 본문 문장은 화면에도 응답 HTML 에도 없다. 숨김 처리(`display:none`·접힘 등)로 담아 두지 않는다(REQ-open-to-unlock-009, AC-open-to-unlock-012·026).
> - 두 문구는 본문 크기(`--font-size-body`) 굵은 글씨로 색 띠가 있는 칸에 두어 작은 회색 각주가 되지 않게 한다(UXDR-0002).
> - 확인 창·동의 칸·구매자 확인 입력(결제자 이름 등)은 두지 않는다(PRD 5절).

상태별 명세 `loading` 원문:

> 열어보기를 누른 뒤 응답을 받기 전이다(REQ-open-to-unlock-008, AC-open-to-unlock-011).
>
> - 열어보기 버튼 자리에 같은 버튼이 비활성(`disabled`, `aria-busy="true"`)으로 남고 안에 진행 표시와 `여는 중…` 문구가 보인다. 진행 문구는 `role="status"` 로 스크린 리더에 알린다.
> - 목차·안내 문구·누구나 열기 고지는 그대로 둔다. 궁합 유료 항목은 계속 없다.
> - 비활성 버튼을 더 눌러도 열어보기 요청을 더 보내지 않는다. 요청은 누른 순간 한 번만 나간다.
> - 저장 성공 응답을 받은 뒤에만 opened 로 바뀐다. 응답 전에 본문이나 궁합 유료 항목을 미리 보이는 낙관적 표시는 하지 않는다(REQ-open-to-unlock-004).

상태별 명세 `error` 원문:

> 열람 시각 저장에 실패했거나 서버가 오류로 답한 경우다(REQ-open-to-unlock-007·023, AC-open-to-unlock-009).
>
> - 본문 없이 default 의 목차·안내 문구·누구나 열기 고지·열어보기 버튼이 그대로 남는다. 버튼은 다시 누를 수 있다. 궁합 유료 항목은 계속 없다.
> - 버튼 바로 아래에 오류 문구 `리포트를 열지 못했어요. 열어보기를 다시 눌러 주세요.` 가 `role="alert"` 로 나타난다. 두 문구와 버튼 사이에는 끼우지 않는다(AC-open-to-unlock-004·032 의 순서를 지킨다).
> - 다시 누르면 loading 으로 가고 오류 문구는 사라진다.
> - 오류 문구는 환불 가능을 암시하지 않는다(UXDR-0002).

상태별 명세 `offline` 원문:

> 브라우저가 오프라인이거나 요청이 서버에 닿지 못한 경우다(REQ-open-to-unlock-007·023, AC-open-to-unlock-010).
>
> - 표시는 error 와 같고 오류 문구만 `인터넷에 연결되어 있지 않아 리포트를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.` 로 바뀐다. 궁합 유료 항목은 계속 없다.
> - 문구는 요청이 네트워크 오류로 끝났을 때 쓴다. 서버가 응답했으면 error 문구를 쓴다.
> - 연결이 돌아와도 자동으로 다시 보내지 않는다. 버튼을 다시 눌러야 연다(누르는 때 제공이 시작된다는 고지와 맞춘다).

상태별 명세 `opened` 원문:

> 연 뒤 표시다(REQ-open-to-unlock-004·005·006·021·023, AC-open-to-unlock-005·006·007·008·031·033).
>
> - 기존 궁합 영역 아래, 리포트 자리 위에 궁합 유료 항목이 보인다: 궁합 점수, 강점 카드, 부딪힘 카드, 조언. 기존 구현(S4b)이 이 항목들을 두던 자리와 모양을 그대로 쓰고 이 에픽은 열기 전에 내보내지 않는 것만 더한다. 시안의 배치는 위치를 보이려는 것이다.
> - 리포트 자리 안에 리포트 제목과 섹션마다 섹션 제목·섹션 본문이 보인다. 목차 머리말·목차 목록·열기 전 안내 문구·누구나 열기 고지·열어보기 버튼은 없다.
> - 방금 연 경우 리포트 본문과 궁합 유료 항목이 페이지 이동 없이 함께 나타나고 초점이 첫 섹션 제목(`tabindex="-1"`)으로 옮겨진다. 같은 자리에서 바꿀지 페이지 데이터를 다시 받아 그릴지는 엔지니어 트랙(ADR)이 정한다. 어느 쪽이든 주소는 바뀌지 않고 둘이 따로 나타나는 중간 화면이 보이지 않아야 한다.
> - 다시 방문하거나 두 번째 요청이 온 경우, 다른 사람(궁합 상대 포함)이 먼저 연 경우도 사용자에게는 같은 표시다. 열람 시각이 이미 있었는지, 누가 언제 열었는지는 화면에 드러내지 않는다(analysis.md N절).

| UXKEY | 설명 |
|---|---|
| uxkey:ux.open_to_unlock.02.report_area | match-deep 리포트 자리 컨테이너. 열기 전·연 뒤 표시가 이 안에서 바뀐다 |
| uxkey:ux.open_to_unlock.02.report_title | 리포트 제목 |
| uxkey:ux.open_to_unlock.02.toc_heading | 목차 머리말. 열기 전에만 있다 |
| uxkey:ux.open_to_unlock.02.toc | 목차 목록. 열기 전에만 있고 누를 수 없다 |
| uxkey:ux.open_to_unlock.02.toc_item | 목차 항목. 섹션마다 하나이고 본문 섹션 제목과 순서·문자열이 같다 |
| uxkey:ux.open_to_unlock.02.pre_open_notice | 열기 전 안내 문구. "단순 변심" 을 담고 문서 순서에서 열어보기 버튼 앞 |
| uxkey:ux.open_to_unlock.02.anyone_opens_notice | 누구나 열기 고지. 어느 브라우저에서나 열기 전에 있고 문서 순서에서 열어보기 버튼 바로 앞 |
| uxkey:ux.open_to_unlock.02.open_button | 열어보기 버튼. 어느 브라우저에서나 같고 loading 동안 비활성 |
| uxkey:ux.open_to_unlock.02.open_progress | 진행 중 표시. loading 에만 있고 열어보기 버튼 안에 있다 |
| uxkey:ux.open_to_unlock.02.open_error | 열지 못했다는 오류 문구. error·offline 에만 있다 |
| uxkey:ux.open_to_unlock.02.section_title | 본문 섹션 제목. 연 뒤에만 있다 |
| uxkey:ux.open_to_unlock.02.section_body | 본문 섹션 문장. 연 뒤에만 있고 열기 전 응답에는 없다 |
| uxkey:ux.open_to_unlock.02.match_paid_items | 궁합 유료 항목 컨테이너. 연 뒤에만 있고 열기 전 응답에는 없다 |
| uxkey:ux.open_to_unlock.02.match_score | 궁합 점수 표시. 연 뒤에만 있고 열기 전 응답에는 없다 |
| uxkey:ux.open_to_unlock.02.match_card | 강점·부딪힘 카드. 카드마다 하나이고 연 뒤에만 있다 |
| uxkey:ux.open_to_unlock.02.match_card_label | 카드 이름(강점·부딪힘). 카드 안 |
| uxkey:ux.open_to_unlock.02.match_card_text | 카드 문장. 카드 안이고 열기 전 응답에는 없다 |
| uxkey:ux.open_to_unlock.02.match_advice_heading | 조언 머리말. 연 뒤에만 있다 |
| uxkey:ux.open_to_unlock.02.match_advice | 조언 문장. 연 뒤에만 있고 열기 전 응답에는 없다 |

### 5.3 UX-open-to-unlock-03 약관·환불 정책 페이지

- 출처: `epics/open-to-unlock/ux/screens/UX-open-to-unlock-03.md` (승인 blob `aace97f67e489654cd4b5d5a3948c6150dffec21`)
- decided-by: UXDR-0002, UXDR-0004
- `na:` 상태: loading, empty, error, offline

상태별 명세 `default` 원문:

> 환불 정책 페이지. 읽기 순서는 기존 조항 「리포트가 열리는 때」 → 「청약철회가 제한되는 경우」 → 새 절 `유료 리포트 열어보기와 환불` → 그 밖의 기존 조항 → 페이지 아래 기존 「이전 판」 접힘이다. 「이전 판」 앞까지가 지금 판 본문이다. 새 절은 기존 환불 조항 바로 뒤에 둔다. 정확한 자리는 약관 개정(payment-launch TASK-5)과 함께 정한다.
>
> 고친 기존 조항(AC-open-to-unlock-041):
>
> - 「리포트가 열리는 때」: 결제가 확인된 뒤 열어보기를 눌러야 열리고 열어보기를 누르는 때 제공이 시작된다는 문장으로 바꾼다.
> - 「청약철회가 제한되는 경우」: 단순 변심 청약철회 제한의 때를 열어보기를 눌러 연 뒤로 적는다. 운영 약관이 이 문장 뒤에 붙여 온 법 조항 괄호는 문장 안 마침표 앞에 둔다(Q-open-to-unlock-33).
>
> 새 절은 세 문장을 각각 한 문단으로 보인다(AC-open-to-unlock-020).
>
> 1. 열어보기를 누르는 때 디지털 콘텐츠 제공이 시작되고 그 뒤 단순 변심으로는 청약철회를 할 수 없다.
> 2. 열지 않은 리포트는 결제 확인 날짜의 다음 날을 1일로 쳐서 7일째 날이 끝날 때(한국 시각 23:59:59)까지 문의하면 전액 환불된다. 기간은 문의 접수 시각으로 판단하고(REQ-open-to-unlock-020) 문의 뒤 환불 처리 전에 열면 환불되지 않는다(REQ-open-to-unlock-010, AC-open-to-unlock-028).
> 3. 열기 전에는 목차(섹션 제목)를 보인다.
>
> 지금 판 본문(기존 조항 포함, 「이전 판」 접힘 제외)에 아래가 없다(AC-open-to-unlock-020·041).
>
> - "168시간" 을 환불 기간으로 적은 문장. 기존 조항에 남은 것은 새 절 문장 2 와 같은 날 단위 표현으로 바꾼다(UXDR-0004).
> - 결제가 끝나면 리포트가 열리거나 제공이 시작된다는 문장, 결제가 끝나면 단순 변심 청약철회가 제한된다는 문장.
>
> 「이전 판」 접힘(기존 요소): 기존 페이지의 자리·접힘 제목·여닫기 동작·판 날짜 표시를 그대로 둔다. 처음에 닫혀 있는지 열려 있는지도 기존 동작 그대로이고 시안은 닫힌 모양으로 그렸다. 안의 지난 판 약관 글은 고치지 않는다(Q-open-to-unlock-31). 이 에픽이 접힘에 더하는 것은 시험이 지금 판 본문과 가를 수 있게 다는 Key 둘뿐이다(4절).

상태별 명세 `terms` 원문:

> 이용약관 페이지(추가 상태). 기존 조항 「유료 콘텐츠」 의 두 문장을 고친다(AC-open-to-unlock-041). 리포트가 어떤 디지털 콘텐츠인지 적은 문장은 결제가 확인된 뒤 열어보기를 눌러야 화면에 열린다고 적고, 제공 시작과 청약철회 제한을 적은 문장은 그 때를 열어보기를 누르는 때와 연 뒤로 적는다. 같은 조항의 다른 문장과 그 밖의 조항은 바꾸지 않는다. "168시간" 을 환불 기간으로 적은 표현이 이 페이지의 지금 판 본문에 남아 있으면 default 와 같게 바꾼다. 페이지 아래 기존 「이전 판」 접힘은 default 와 같이 그대로 두고 안의 지난 판 글을 고치지 않는다.
>
> 새 절 `유료 리포트 열어보기와 환불` 은 환불 정책 페이지에만 둔다. 이용약관의 고친 문장이 제공 시작과 청약철회 제한의 때를 열어보기 기준으로 말하므로 두 페이지가 맞서지 않는다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.open_to_unlock.03.open_terms | 약관·환불 정책의 열어보기와 환불 절 컨테이너 |
| uxkey:ux.open_to_unlock.03.open_terms_heading | 열어보기와 환불 절 제목 |
| uxkey:ux.open_to_unlock.03.clause_open_start | 열어보기를 누르는 때 제공이 시작되고 그 뒤 단순 변심으로는 청약철회를 할 수 없다는 문장 |
| uxkey:ux.open_to_unlock.03.clause_refund_window | 열기 전 결제 확인 날짜 다음 날부터 세어 7일째 날이 끝날 때까지 문의로 전액 환불된다는 문장 |
| uxkey:ux.open_to_unlock.03.clause_toc_preview | 열기 전에 목차를 보인다는 문장 |
| uxkey:ux.open_to_unlock.03.refund_clause_open_timing | 환불 정책 기존 조항 「리포트가 열리는 때」 의 고친 문장. 열어보기를 눌러야 열리고 그때 제공 시작 |
| uxkey:ux.open_to_unlock.03.refund_clause_withdrawal_limit | 환불 정책 기존 조항 「청약철회가 제한되는 경우」 의 고친 문장. 연 뒤 단순 변심 청약철회 제한 |
| uxkey:ux.open_to_unlock.03.terms_clause_content_kind | 이용약관 기존 조항 「유료 콘텐츠」 의 고친 콘텐츠 문장. 열어보기를 눌러야 화면에 열린다 |
| uxkey:ux.open_to_unlock.03.terms_clause_withdrawal_limit | 이용약관 기존 조항 「유료 콘텐츠」 의 고친 청약철회 제한 문장. 누르는 때 제공 시작, 연 뒤 제한 |
| uxkey:ux.open_to_unlock.03.previous_versions | 두 페이지 아래의 기존 「이전 판」 접힘 컨테이너. 이 요소와 그 안은 지금 판 본문이 아니고 이 에픽이 고치지 않는다 |
| uxkey:ux.open_to_unlock.03.previous_versions_label | 기존 「이전 판」 접힘 제목. 누르면 여닫는다 |

### 5.4 UX-open-to-unlock-04 결제 화면(luck-deep·match-deep)

- 출처: `epics/open-to-unlock/ux/screens/UX-open-to-unlock-04.md` (승인 blob `e7b493d29fcd212da30ee28ab44a5137da9656c2`)
- decided-by: UXDR-0003
- `na:` 상태: loading, empty, error, offline

상태별 명세 `default` 원문:

> 결제 버튼을 누르기 전의 결제 화면이다(REQ-open-to-unlock-024·026·028, AC-open-to-unlock-034·036·040).
>
> - 기존 상품 정보·가격 영역 아래에 위에서 아래로 상품 제공 방법, 청약철회 안내, 누구나 열기 고지, 결제 확인 칸, 결제 버튼이 이 읽기 순서로 놓인다. 누구나 열기 고지는 문서 순서에서 결제 버튼보다 앞이고 청약철회 안내 바로 뒤에 둔다(UXDR-0003).
> - 상품 제공 방법은 결제가 확인되면 이 화면에 목차와 열어보기 버튼이 보이고 열어보기를 눌러야 본문이 열린다고 적는다. "결제하면 바로 이 화면에서 볼 수 있습니다" 는 없다.
> - 청약철회 안내는 열기 전에는 환불 기간 안 문의로 전액 환불되고 연 뒤에는 단순 변심으로 환불할 수 없다고 적는다. 환불 기간은 약관(UX-open-to-unlock-03)과 같은 날 단위 표현이다. "결제해 리포트가 열린 뒤에는" 은 없다.
> - 누구나 열기 고지는 결제가 확인되면 결과 링크를 가진 사람은 누구나 어느 브라우저에서나 열어보기를 누를 수 있고 누가 열든 그때부터 단순 변심으로는 환불할 수 없다고 적는다. 체크 칸이 아니라 문구다. 결제한 브라우저에서만 열 수 있다는 문구는 없다(AC-open-to-unlock-036).
> - 결제 확인 칸은 기존 체크 칸 하나의 문구만 바꾼다: 열어보기를 누르면 제공이 시작되고 그 뒤 단순 변심으로는 청약철회를 할 수 없다는 데 동의한다. 새 동의 칸을 더하지 않는다(PRD 5절).
> - 결제 확인 칸의 체크 동작과 체크 시각 기록은 기존 그대로다. 문구 판(옛 문구·새 문구)을 화면에 보이는 표시, 결제 때 함께 보내는 숨은 값(`input type="hidden"`·`data-*` 등), 문구 판을 고르는 요소를 더하지 않는다(REQ-open-to-unlock-028, AC-open-to-unlock-040). 어느 문구에 동의했는지는 체크 시각을 새 결제 화면 문구가 운영에 선 시각과 견줘 가리고 그 시각과 판독 규칙은 배포 체크리스트 줄이라 화면이 없다(AC-open-to-unlock-039).
> - 결제 버튼 이름은 `결제하기` 다. "열어보기"·"열기" 가 들어가지 않는다. "결제하고 열어보기" 는 없다.
> - 청약철회 안내·누구나 열기 고지·결제 확인 칸 문구는 본문 크기(`--font-size-body`) 이상으로 두고 각주 크기로 줄이지 않는다. 청약철회 안내와 누구나 열기 고지는 리포트 자리의 두 문구와 같은 색 띠 칸을 쓴다(UXDR-0002·0003).

| UXKEY | 설명 |
|---|---|
| uxkey:ux.open_to_unlock.04.delivery_method | 결제 화면 상품 제공 방법. 결제 뒤 목차와 열어보기 버튼이 보이고 열어보기를 눌러야 본문이 열린다 |
| uxkey:ux.open_to_unlock.04.withdrawal_notice | 결제 화면 청약철회 안내. 열기 전 환불 기간 안 문의로 전액 환불, 연 뒤 단순 변심으로 환불 불가 |
| uxkey:ux.open_to_unlock.04.anyone_opens_notice | 결제 화면 누구나 열기 고지. 문서 순서에서 결제 버튼 앞 |
| uxkey:ux.open_to_unlock.04.consent_checkbox | 기존 결제 확인 칸 체크. 동작은 기존 그대로 |
| uxkey:ux.open_to_unlock.04.consent_label | 결제 확인 칸 문구. 열어보기를 누르면 제공이 시작되고 그 뒤 단순 변심으로 청약철회 불가에 동의 |
| uxkey:ux.open_to_unlock.04.pay_button | 결제 버튼. 이름에 "열어보기"·"열기" 가 없다 |

### 5.5 UX-open-to-unlock-05 계약 내용 화면(luck-deep·match-deep 구매)

- 출처: `epics/open-to-unlock/ux/screens/UX-open-to-unlock-05.md` (승인 blob `8095170c72aac679f98f0d51cef5c9f5f115bd2e`)
- decided-by: UXDR-0003
- `na:` 상태: loading, empty, error, offline

상태별 명세 `default` 원문:

> 계약 내용 화면에서 제공 방법 칸에 아래 3절 문구가 보인다(REQ-open-to-unlock-025, AC-open-to-unlock-035).
>
> - 결제 뒤 목차와 열어보기 버튼이 보이고, 열어보기를 눌러야 본문이 열리며, 그때 제공이 시작된다는 세 가지를 담는다.
> - 결제하면 바로 볼 수 있다는 뜻의 문구는 없다.
> - 누구나 열기 고지는 REQ-open-to-unlock-025 가 요구하지 않아 더하지 않는다(analysis.md N절).

| UXKEY | 설명 |
|---|---|
| uxkey:ux.open_to_unlock.05.delivery_method_label | 계약 내용 화면 제공 방법 칸 이름 |
| uxkey:ux.open_to_unlock.05.delivery_method | 계약 내용 화면 제공 방법 칸 문구. 결제 뒤 목차와 열어보기 버튼, 열어보기를 눌러야 본문이 열리고 그때 제공 시작 |

### 5.6 UXDR-0001: 열어보기 단계를 리포트 자리 안의 상태 전환으로 둔다

- 출처: `decisions/uxdr/0001-open-step-inline-report-area.md` (승인 blob `05253a828451c92d2c5e9fb6a7245621ce50974f`)

Decision 절 원문:

> **결정**: 열어보기 단계는 새 페이지나 대화 상자 없이 기존 결과·궁합 페이지의 리포트 자리 안에서 열기 전 → 여는 중 → 연 뒤로 바뀌는 상태 전환으로 두고, 저장 성공 응답을 받은 뒤에만 본문으로 바꾼다.
>
> 부연:
>
> - 리포트 자리 하나(`report_area`)가 모든 상태를 품는다. 열기 전 표시의 읽기 순서는 리포트 제목 → `목차` 머리말 → 목차 목록 → 열기 전 안내 문구 → 누구나 열기 고지 → 열어보기 버튼이다. 두 문구 모두 버튼과 같은 리포트 자리 안에서 버튼보다 앞이다(AC-open-to-unlock-004·032, UXDR-0003).
> - 리포트 자리의 표시는 구매 기록으로만 정한다. 요청한 브라우저가 결제한 브라우저인지, 누르는 사람이 구매자인지로 표시나 동작을 가르지 않는다(REQ-open-to-unlock-021, Q-open-to-unlock-25). 구매자 확인 입력도 두지 않는다(PRD 5절).
> - 궁합 유료 항목은 열기 전 표시(default·loading·error·offline)에서 화면과 응답 HTML 에 담지 않고 자리표시도 두지 않는다. 연 뒤 표시(opened)에서 기존 자리에 리포트 본문과 함께 나타난다. 궁합 유료 항목 밖의 기존 궁합 영역은 바꾸지 않는다(REQ-open-to-unlock-023).
> - 목차는 누를 수 없는 정적 번호 목록(`ol`)이다. 누르면 본문으로 가는 것처럼 보이지 않게 링크·버튼 모양을 쓰지 않는다.
> - 여는 중에는 열어보기 버튼을 같은 자리에 비활성(`disabled`, `aria-busy`)으로 두고 안에 진행 표시와 문구를 넣는다. 버튼을 다른 요소로 바꾸지 않아 자리가 흔들리지 않고 테스트도 같은 Key 로 비활성을 확인한다(AC-open-to-unlock-011).
> - 저장 실패·서버 오류(error)와 네트워크 실패(offline)는 같은 열기 전 표시에 오류 문구를 버튼 아래 더한다. 버튼은 다시 누를 수 있다. 연결이 돌아와도 자동 재전송하지 않는다(누르는 순간 제공이 시작된다는 고지와 맞춘다).
> - 연 뒤에는 목차·안내·고지·버튼을 걷고 섹션 제목·본문을 보인다. 방금 연 경우 초점을 첫 섹션 제목으로 옮긴다. 다른 사람이 먼저 연 뒤 열기 전 화면에 남아 있던 브라우저에서 누르면 그대로 성공해 연 뒤로 바뀐다(REQ-open-to-unlock-005). 누가 언제 열었는지는 보이지 않는다.
> - 화면 명세는 열기 전 표시를 필수 다섯 상태로, 연 뒤 표시를 추가 상태 `opened` 로 적는다. 흐름 그래프에는 열어보기 버튼의 같은 화면 replace 간선을 둔다.
> - 결제 확인 전·환불된 구매의 표시는 바꾸지 않는다(PRD 5절).
> - 열어보기 단계 운영 배포 전에 결제가 확인된 구매(테스트 결제와 실구매)는 배포 때 열람 시각이 배포 시각으로 채워져(REQ-open-to-unlock-014, Q-open-to-unlock-18) 연 뒤 표시로 바로 보인다. 새 표시 상태나 따로 보일 공지를 두지 않는다.

### 5.7 UXDR-0002: 열기 전 안내·오류·약관 문구와 안내 문구의 눈에 띄는 표시

- 출처: `decisions/uxdr/0002-open-step-notice-and-error-copy.md` (승인 blob `17cecc14129396cef109d8ee405cc6baacd902ed`)

Decision 절 원문:

> **결정**: 화면 명세의 한국어 문구를 정본으로 두고, 열기 전 안내 문구는 본문 크기 굵은 글씨의 색 띠 칸에 버튼 바로 앞에 두며, 오류 문구는 다시 누르라는 행동만 말하고 열람 여부나 환불을 말하지 않는다.
>
> 부연:
>
> | 자리 | 문구 | 이유 |
> |---|---|---|
> | 열기 전 안내 문구 | 열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 리포트 제공이 시작돼요. | 결과(단순 변심 환불 불가)를 먼저 말하고 언제부터인지(누르는 순간)를 잇는다. 약관 첫 문장과 같은 뜻이다. "단순 변심으로는" 은 하자 등 다른 사유의 청약철회까지 막는 것처럼 읽히지 않게 한다 |
> | 열어보기 버튼 | 열어보기 | PRD 용어 open_button 과 같다. 안내 문구가 버튼 이름을 그대로 불러 무엇을 누르면 되는지 잇는다 |
> | 진행 중 표시 | 여는 중… | 버튼 안 짧은 문구 |
> | 오류 문구(error) | 리포트를 열지 못했어요. 열어보기를 다시 눌러 주세요. | "열지 못했다"는 화면 결과만 말한다. 저장 여부를 단정하지 않고 환불을 말하지 않는다 |
> | 오류 문구(offline) | 인터넷에 연결되어 있지 않아 리포트를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요. | 고칠 행동(연결 확인)을 더한다. 네트워크 오류로 끝난 요청에만 쓴다 |
> | 약관 절 제목 | 유료 리포트 열어보기와 환불 | |
> | 약관 문장 1 | 유료 리포트는 열어보기를 누르는 때 디지털 콘텐츠 제공이 시작되며, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없습니다. | REQ-open-to-unlock-016 첫째 |
> | 약관 문장 2 | 열어보기를 누르지 않은 리포트는 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 문의하시면 결제 금액 전액을 환불해 드립니다. 기간은 문의를 접수한 시각을 기준으로 판단하며, 문의한 뒤 환불 처리 전에 열어보기를 누르면 환불되지 않습니다. | REQ-open-to-unlock-016 둘째. 날 단위 기간은 PRD 용어집 환불 기간. "168시간" 을 쓰지 않는다(AC-open-to-unlock-020). 판정 시각은 REQ-open-to-unlock-020. 끝 구절은 문의 뒤에 연 결제를 거절하는 REQ-open-to-unlock-010·AC-open-to-unlock-028 과 맞춘다 |
> | 약관 문장 3 | 열어보기를 누르기 전에는 리포트의 목차(섹션 제목)를 미리 보여 드립니다. | REQ-open-to-unlock-016 셋째 |
>
> - 안내 문구 표시: 글자 크기는 본문 크기(`--font-size-body`) 이상, 굵게, 왼쪽 색 띠와 옅은 배경의 칸. 글자색과 배경의 대비는 WCAG AA(4.5:1) 이상이다. 작은 회색 각주나 접힘으로 두지 않는다.
> - 오류 문구는 `role="alert"` 로 나타날 때 읽히고, 진행 중 문구는 `role="status"` 로 알린다.
> - 리포트 자리 문구(안내 문구·버튼·진행 중 표시·오류 문구)는 다른 언어(`[locale]`)로 같은 뜻으로 옮긴다. 이 결정은 한국어만 정한다.
> - 약관 절 제목과 약관 문장 1~3 은 한국 약관 판(KR.ko)에만 둔다. 다른 나라 약관 판은 이 에픽에서 고치지 않는다(Q-open-to-unlock-34, UXDR-0004 2절). 문구를 담는 파일은 `apps/web/i18n/legal/KR.ko.json` 옆 별도 파일 둘(`open-step-terms.json`·`open-step-legal.json`)이고 파일 자리는 ADR-0003 이 정한다(Q-open-to-unlock-36 답 "별도 파일 둘").

### 5.8 UXDR-0003: 누구나 열기 고지와 결제·계약 내용 화면 문구

- 출처: `decisions/uxdr/0003-anyone-opens-notice-and-checkout-copy.md` (승인 blob `1b7704454e80bf029932444f2c191bb9d275b6cf`)

Decision 절 원문:

> **결정**: 누구나 열기 고지를 결제 화면에서는 청약철회 안내 바로 뒤·결제 확인 칸 앞에, 열기 전 리포트 자리에서는 열기 전 안내 문구 바로 뒤·열어보기 버튼 바로 앞에 안내 문구와 같은 색 띠 칸으로 따로 두고, 결제·계약 내용 화면의 다섯 요소는 "결제 → 목차와 열어보기 버튼 → 열어보기를 눌러야 열림·그때 제공 시작 → 그 뒤 단순 변심 환불 불가" 를 같은 순서로 말하는 문구로 바꾼다.
>
> 부연:
>
> | 화면 | 자리 | 문구 | 이유 |
> |---|---|---|---|
> | UX-open-to-unlock-01·02 | 누구나 열기 고지 | 이 결과 링크를 가진 사람은 누구나 열 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요. | REQ-open-to-unlock-022 의 뜻을 그대로 옮긴다. 리포트 자리의 다른 문구와 같은 `~요` 말투 |
> | UX-open-to-unlock-04 | 상품 제공 방법 | 결제가 확인되면 이 화면에 리포트 목차와 열어보기 버튼이 보입니다. 열어보기를 눌러야 리포트 본문이 열리며, 그때 리포트 제공이 시작됩니다. | 지목된 "결제하면 바로 이 화면에서 볼 수 있습니다" 를 바꾼다. "이 화면" 은 REQ-open-to-unlock-024 의 표현 |
> | UX-open-to-unlock-04 | 청약철회 안내 | 열어보기를 누르기 전에는 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 문의하시면 결제 금액 전액을 환불해 드립니다. 열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다. | 지목된 "결제해 리포트가 열린 뒤에는" 을 바꾼다. 환불 기간은 약관 문장 2(UXDR-0002)와 같은 날 단위 표현 |
> | UX-open-to-unlock-04 | 누구나 열기 고지 | 결제가 확인되면 이 결과 링크를 가진 사람은 누구나 어느 브라우저에서나 열어보기를 누를 수 있으며, 누가 열든 그때부터 단순 변심으로는 환불할 수 없습니다. | REQ-open-to-unlock-026. 결제 전 시점이라 "결제가 확인되면" 과 "어느 브라우저에서나" 를 더한다 |
> | UX-open-to-unlock-04 | 결제 확인 칸 | 열어보기를 누르면 리포트 제공이 시작되며, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의합니다. | 기존 칸 하나의 문구만 바꾼다. 동의 대상을 "결제" 가 아니라 "열어보기를 누르는 때" 로 옮긴다 |
> | UX-open-to-unlock-04 | 결제 버튼 | 결제하기 | 지목된 "결제하고 열어보기" 를 바꾼다. 결제만 하고 리포트를 열지 않는다고 읽힌다(AC-open-to-unlock-034) |
> | UX-open-to-unlock-05 | 제공 방법 칸 | 결제가 확인되면 리포트 화면에 목차와 열어보기 버튼이 보이며, 열어보기를 눌러야 리포트 본문이 열립니다. 열어보기를 누르는 때 리포트 제공이 시작됩니다. | REQ-open-to-unlock-025. 계약 내용 화면은 리포트가 보이는 화면이 아니라 "리포트 화면에" 라고 한다. 상품 이름을 말하지 않아 luck-deep·match-deep 에 같이 쓴다 |
>
> - 결제 화면의 읽기 순서: 기존 상품 정보·가격 → 상품 제공 방법 → 청약철회 안내 → 누구나 열기 고지 → 결제 확인 칸 → 결제 버튼. 결제 확인 칸에 동의하기 전에 두 고지를 읽게 한다. 고지는 문서 순서에서 결제 버튼보다 앞이다(AC-open-to-unlock-036).
> - 리포트 자리의 읽기 순서: 목차 → 열기 전 안내 문구 → 누구나 열기 고지 → 열어보기 버튼. 안내 문구(열면 어떻게 되나)와 고지(누가 열 수 있나)를 한 단락으로 합치지 않고 따로 둔다. AC-open-to-unlock-004·032 가 각 요소를 따로 찾고, 버튼 바로 앞에 "누가 열든" 이 오도록 해 다른 사람이 누르기 직전에 읽게 한다.
> - 결제 화면과 계약 내용 화면은 기존 화면의 존댓말(`~습니다`)을 따르고 리포트 자리는 기존 리포트의 `~요` 말투를 따른다.
> - 청약철회 안내와 누구나 열기 고지는 리포트 자리의 두 문구와 같은 색 띠 칸(본문 크기, 굵게, 대비 4.5:1 이상)으로 둔다. 결제 확인 칸 문구도 본문 크기다. 어느 것도 각주 크기로 줄이지 않는다(UXDR-0002 와 같은 기준).
> - 결제한 브라우저에서만 열 수 있다거나 결제한 사람만 열 수 있다는 문구는 어느 화면에도 두지 않는다(AC-open-to-unlock-032·036).
> - 결제 확인 칸은 문구만 바꾸고 체크 동작과 체크 시각 기록은 그대로 둔다. 문구 판 표시나 결제 때 함께 보내는 문구 판 값을 더하지 않는다(REQ-open-to-unlock-028, AC-open-to-unlock-040).
> - 다른 언어(`[locale]`)의 문구는 같은 뜻으로 옮긴다. 이 결정은 한국어만 정한다.

### 5.9 UXDR-0004: 약관·환불 정책 기존 조항의 열어보기 기준 문구

- 출처: `decisions/uxdr/0004-legal-existing-clauses-open-step.md` (승인 blob `a6335a23a8cccf348513b57f1eeabcd181f0c284`)

Decision 절 원문:

> **결정**: 기존 조항 네 자리의 문장 다섯은 문장 자리와 조항 제목을 그대로 두고 "결제가 끝나면/결제와 동시에" 를 "결제가 확인된 뒤 열어보기를 눌러야 / 열어보기를 누르는 때 / 열어보기를 눌러 리포트를 연 뒤" 로 바꾼 문장으로 갈고, 기존 조항의 "168시간" 표현은 새 절 문장 2 와 같은 날 단위 구절로 간다.
>
> 부연:
>
> | 페이지·조항 | 지금 문장 | 고친 문장 | 이유 |
> |---|---|---|---|
> | 환불 정책 「리포트가 열리는 때」 | 리포트는 결제가 끝나는 즉시 열립니다. 결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다. | 리포트는 결제가 확인된 뒤 리포트 화면에서 열어보기를 눌러야 열립니다. 열어보기를 누르는 때 디지털 콘텐츠 제공이 시작된 것으로 봅니다. | 조항 제목이 묻는 "언제 열리나" 에 열어보기로 답한다. 둘째 문장은 기존 문장의 법률 표현("제공이 시작된 것으로 봅니다")을 두고 때만 바꾼다 |
> | 환불 정책 「청약철회가 제한되는 경우」 | 결제가 끝나면 단순 변심에 의한 청약철회가 제한됩니다 | 열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호). | 제한의 때를 연 뒤로 옮긴다. "단순 변심에 의한" 한정은 기존 그대로. 운영 약관이 문장 뒤에 붙여 온 법 조항 괄호를 마침표 앞에 넣어 마침표가 한 번만 찍히게 한다(Q-open-to-unlock-33) |
> | 이용약관 「유료 콘텐츠」 | 리포트는 결제가 끝나는 즉시 화면에 열리는 디지털 콘텐츠입니다 | 리포트는 결제가 확인된 뒤 열어보기를 눌러야 화면에 열리는 디지털 콘텐츠입니다. | 콘텐츠 정의 문장의 꼴을 두고 열리는 조건만 바꾼다 |
> | 이용약관 「유료 콘텐츠」 | 리포트는 결제와 동시에 제공이 시작되므로 단순 변심에 의한 청약철회가 제한됩니다 | 리포트는 열어보기를 누르는 때 제공이 시작되므로, 열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다. | 제공 시작의 때와 제한의 때를 둘 다 열어보기 기준으로 적는다. "연 뒤에는" 을 넣어 열기 전 환불(새 절 문장 2)과 맞서지 않게 한다 |
> | 두 페이지의 "168시간" 표현 | (결제 확인 시각부터) 168시간 | 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 | 새 절 문장 2·결제 화면 청약철회 안내(UXDR-0003)와 같은 날 단위 표현. 문장의 나머지는 기존 그대로 둔다 |
>
> - 새 절 `유료 리포트 열어보기와 환불` 은 환불 정책 페이지에만 둔다(UX-open-to-unlock-03 default). 이용약관은 고친 「유료 콘텐츠」 두 문장이 같은 기준을 말하므로 새 절을 겹쳐 두지 않는다(UX-open-to-unlock-03 terms).
> - 고친 문장은 기존 조항 자리에 그대로 둔다. 조항을 지우고 새 절로 몰아 두지 않는다. 기존 조항 번호나 제목을 가리키는 다른 문서·화면이 있어도 깨지지 않는다.
> - 새 절과 고친 조항은 한 배포에 함께 낸다. 새 절만 먼저 내면 한 페이지가 맞서는 두 기준을 적는다.
> - 고치지 않는 문장과 조항은 배포하는 때 운영에 서 있는 페이지의 것을 그대로 둔다. 약관만 먼저 내는 배포도 지금 운영에 선 main 에서 따므로(Q-open-to-unlock-30 답) 그 전에 운영에 나간 이 두 페이지의 변경은 되돌려지지 않는다. 배포 가지와 그 확인은 ADR-0003 이 정한다.
> - 고치는 범위는 두 페이지의 지금 판 본문이다. 페이지 아래 기존 「이전 판」 접힘은 자리·접힘 제목·여닫기 동작·판 날짜 표시와 안의 지난 판 글을 모두 그대로 둔다(Q-open-to-unlock-31 답 "지난 판 그대로"). 지난 판 글의 옛 문장과 "168시간" 은 그 판의 기록이라 고치지 않는다. 이 에픽은 시험이 지금 판 본문을 가를 수 있게 접힘과 접힘 제목에 Key(`ux.open_to_unlock.03.previous_versions`·`ux.open_to_unlock.03.previous_versions_label`)만 단다.
> - "누르는 사람" 을 한정하지 않는다(REQ-open-to-unlock-021). 누구나 열 수 있다는 것을 약관에 따로 적을지는 지침 대조(REQ-open-to-unlock-018)가 본다.
> - 고친 문장 뒤에 운영 약관이 법 조항 괄호를 붙여 온 자리는 그 괄호를 확정 문장 안 마침표 앞에 넣어 확정한다. 지금 그런 자리는 환불 정책 「청약철회가 제한되는 경우」 의 "(전자상거래법 제17조 제2항 제5호)" 하나다(Q-open-to-unlock-33 답 "확정 문장에 괄호 넣기"). 구현은 확정 문장 뒤에 괄호를 따로 붙이지 않는다.
> - 말투는 기존 약관의 `~습니다` 를 따른다.
> - 고치는 약관 판은 한국 약관 판(KR.ko) 하나다. 이 판의 열어보기 문구를 담는 파일은 `apps/web/i18n/legal/KR.ko.json` 옆 별도 파일 둘(`open-step-terms.json`·`open-step-legal.json`)이고 파일 자리와 배포 확인 명령은 ADR-0003 이 정한다(Q-open-to-unlock-36 답 "별도 파일 둘"). 다른 나라 약관 판(`apps/web/i18n/legal/<국가>.<언어>.json`, KR.ko 밖 판)은 이 에픽에서 고치지 않고 번역도 하지 않는다. 그 판은 그 나라 법에 맞춰 따로 쓰는 판이라(ADR-0004) 열어보기 기준으로 바꾸는 일은 그 나라 판 작업으로 미룬다(Q-open-to-unlock-34 답 "한국 약관만 고침"). 다른 판은 배포하는 때 운영에 선 것을 그대로 둔다. REQ-open-to-unlock-016·AC-open-to-unlock-020·041 도 KR.ko 판 페이지만 보므로(Q-open-to-unlock-35 답 "한국 판만 본다") 다른 판에 다섯 문장이나 "168시간" 이 남아도 요구를 어기지 않는다.
