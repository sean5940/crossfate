# context TASK-6 — 통합 흐름(해요체·83건 전체, 이벤트 묶음, GA4 차단), 불러오는 중, 검사 도구, 배포 체크리스트의 ADR 절과 TC 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 원문 사본이다. 원문과 다르면 원문이 이긴다. 시그니처는 `context/TASK-0a.md` 2절, 공통 시험 규칙은 `context/TASK-0d.md` 2절, 해요체·83건 규칙은 `context/TASK-4.md` 2·3절이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0029-result-order-checkout-page-legal-edition-events.md | 487c1d343dd347867330c068c4050929a8a78813 | 2절(2.10 검사 도구 둘), 3절(2.11), 4절(2.12 공통 줄), 5절(2.13) |
| decisions/adr/0030-deployment.md | b86b43e33b64b9013115ae9d4d6d4a44ae14bb65 | 6절(2절 결정·배포 전 확인·배포·배포 뒤·판 넘어감·감시·롤백), 7절(6절 체크리스트 꼴) |
| epics/epic-20261104/test-plan.md | fcd8339cee9c2c12686aed6b3f89f6073308257b | 8절(자동 TC 원문), 9절(device_manual TC 원문) |

## 2. ADR-0029 2.10 검사 도구 둘 (원문)

- 대비 검사 도구(AC-epic-20261104-044). jsdom 은 계산된 색을 내지 않으므로 실제 브라우저로 잰다. `apps/web/scripts/qa/contrast-audit.ts` 가 Playwright(Chromium)로 개발 서버의 아홉 화면(`AUDIT_SCREENS`, 픽스처 결과·궁합·초대·영수증 주소 포함)을 `SITE_THEMES` 마다 띄워 `@axe-core/playwright` 의 `color-contrast` 규칙(WCAG 2.1 AA 1.4.3, 본문 4.5:1·큰 글자 3:1)을 돌리고 미달 요소 수를 화면·테마별로 낸다. 미달이 있으면 종료 1 이다. `SITE_THEMES` 는 지금 사이트가 내는 테마 목록이고 TASK-0a 가 확인한다(다크가 없으면 `['light']`). 두 패키지는 개발 의존성으로만 더한다. 필수 CI 체크에 넣지 않는다(브라우저 설치가 CI 시간을 늘린다). 사람이 돌려 서명하거나 인프라 트랙이 비필수 job 으로 둘지 정한다.
- 첫 화면 검사 도구(AC-epic-20261104-003·021). 같은 Playwright 바탕의 `apps/web/scripts/qa/first-view-check.ts` 가 375×667·1280×800 에서 결과 화면(유형 그림·이름)과 받은 사람 초대 화면(폼 제목·생년월일 칸)을 열어 `scrollY === 0` 과 Key 요소 테두리 상자가 화면 안인지 낸다. 쓰임은 대비 도구와 같다.

## 3. ADR-0029 2.11 불러오는 중 (원문)

- 결과(`result/[id]/loading.tsx`, ADR-0016 그대로, 문구 「결과를 불러오고 있어요」), 결제(`result/[id]/checkout/loading.tsx`·`match/[id]/checkout/loading.tsx`, 「결제 화면을 준비하고 있어요」, Key `ux.epic_20261104.04.loading_indicator`), 초대(`invite/[id]/loading.tsx`, 「초대를 불러오고 있어요」, `06.loading_indicator`), 궁합(`match/[id]/loading.tsx`, 「궁합을 불러오고 있어요」, `07.loading_indicator`)이 `PageLoadingIndicator`(네 점과 문구, `role="status"`) 하나를 그린다. 데이터 prop 이 없어 유형·결제 정보를 담을 길이 없다. Next.js 가 `loading.tsx` 를 Suspense 대체로 먼저 흘려보내므로 저장소가 늦어도 첫 응답 조각에 표시가 있다. 시험은 `streamRouteForTest` 가 저장소 읽기를 늦춘 채 그 route 를 Suspense 대체와 함께 흘려 첫 조각의 시각과 HTML 을 낸다(AC-epic-20261104-043).

S4a 메모: 문구 값은 `checkout.loading`(TASK-1), `invite.loading`(TASK-2), `match.loading`(TASK-5)이 채운다. 이 task 는 `PageLoadingIndicator` 와 `loading.tsx` 넷(결제 둘은 새 파일)을 그린다.

## 4. ADR-0029 2.12 이벤트 공통 줄 (원문)

- 이름과 허용 매개변수. ADR-0024·0027 의 `AnalyticsEventParamMap` 에 다섯을 더한다: `result_section_open → { section: ResultSectionKey }`, `invite_view → { role: InviteRole }`, `invite_submit → { role: InviteRole }`, `match_share_box_view → { state: MatchShareState }`, `match_share_click → { state: MatchShareState; method: MatchShareMethod }`. `section` 은 `result_section_view`(`timing` 하나, ADR-0027)와 이름이 같으므로 허용 값을 매개변수 이름이 아니라 이벤트별로 고른다: `ANALYTICS_EVENT_PARAM_VALUES[event][param]` 이 있으면 그 값, 없으면 기존 `ANALYTICS_PARAM_VALUES[param]` 이다. `sanitizeEventParams` 는 허용 키 밖을 버리고 값이 셋 밖이면 그 이벤트를 보내지 않는다(ADR-0024). 그래서 매개변수는 `section`·`role`·`state`·`method` 밖이 실리지 않고 결과·궁합·초대 아이디와 출생 입력·닉네임은 타입에 칸이 없고 허용 값 밖이라 실릴 수 없다(REQ-epic-20261104-040). 페이지 주소의 아이디는 ADR-0024 `sanitizePageUrl` 이 이미 지운다. 그 함수의 지울 경로 조각 목록에 `invite` 를 더한다(초대 주소 `/invite/<id>`).
- 동의와 실패. 다섯 모두 ADR-0024 `trackEvent`·`trackEventThen` 을 거쳐 동의가 `granted` 일 때만 나가고 거부·미선택이면 0 이다. 두 함수는 throw 하지 않고 `trackEventThen` 은 300ms 안에 반드시 이어간다. 그래서 GA4 스크립트와 수집 요청이 막혀도 펼침·제출·공유·결제 화면 이동이 같다(REQ-epic-20261104-041). 이 에픽은 gtag 스크립트를 더하지 않는다.
- 측정 ID 와 동의 전. 측정 ID 는 빌드 환경 값 `GA4_MEASUREMENT_ID`(release.json `analytics.measurement_env`)로만 받고 코드·문서에 값을 적지 않는다. 동의 전에는 GA4 를 불러오지 않고 어떤 이벤트도 보내지 않는다(ADR-0024 2.1·2.4). 동의 전에 나야 하는 지표는 없다.
- GA4 속성 설정(운영자). 사용자 정의 측정기준 `role`·`state`·`method` 를 이벤트 범위로 더한다(`section` 은 ADR-0027 이 더했다). 주요 이벤트에 `result_section_open` 을 더한다(North Star MET-epic-20261104-01). 나머지는 ADR-0024 2.6 그대로다. 배포 전 확인 목록은 인프라 트랙이 적는다.

## 5. ADR-0029 2.13 배포 조건 (원문)

- 결과 화면 새 순서·결제 칸 이동은 11/10 결제 판정 뒤 한 배포로 낸다. 결과 화면과 결제 화면이 서로를 가리키므로 두 변경을 나눠 내지 않는다. 판정 기간 시작일은 그 배포가 운영에 선 날이고 배포 체크리스트에 적는다(hypothesis 3절).
- 법 고지 새 판 `liveAt` 은 같은 배포 PR 에서 정하고 체크리스트에 적는다(2.5).
- 롤백은 배포 하나를 되돌린다. 되돌리면 결제 화면은 옛 판 문구를 그리지만 `CHECKOUT_LEGAL_EDITIONS` 가 사라지지 않도록 되돌린 뒤에도 판 표가 남는 커밋을 쓴다(동의 기록 읽기에 쓰인다).

## 6. ADR-0030 2절 (원문)

**결정**: 배포 전 확인 여덟(11/10 결제 판정 끝, 앞 에픽 운영 열림, GA4 속성 설정, 지난 4주 조회 수, 배포할 커밋의 시험 근거, 대비·첫 화면 검사, 유형 그림 32장, 법 고지 새 판 `liveAt`) → 이 에픽 코드 전부를 담은 한 배포(배포가 끝난 시각이 `liveAt` 앞) → 배포가 끝난 시각을 D 로 적고 배포 뒤 확인 → `liveAt` 지난 뒤 판 넘어감 확인 순서로 낸다. 대비·첫 화면 검사는 새 CI job 을 두지 않고 배포할 커밋에서 사람이 돌린 결과로 배포를 막는다.

- 배포 전 확인. 여덟 다 확인됨이어야 배포한다.
  1. 11/10 결제 판정 끝: 11/10 결제 판정(A-epic-20261104-21)이 기록됐다. 판정을 낸 에픽과 판정 기록 경로, 그 시각을 적는다. 오늘이 2026-11-10 KST 를 지났다는 것만으로는 확인됨이 아니다.
  2. 앞 에픽 운영 열림: epic-20261102 의 분석 동의 배너·`[data-sdlc-consent=accept]` 허용 단추·처리방침 GA4 항목이 운영에 있고 운영 빌드 환경에 `GA4_MEASUREMENT_ID` 가 있다(ADR-0025 배포 뒤 확인). e2-e3-54-23 의 시기 특징·`luck-deep` 진입·이벤트가 운영에 서 있다(ADR-0028 「운영 배포(D)」). 두 체크리스트의 운영 배포(D)와 배포 뒤 확인 상태를 옮겨 적는다. e2-e3-54-23 판정 기간 안에 이 에픽을 내면 그 에픽의 결과 화면 순서가 바뀐다. 그 처리는 N절 상류 확인 요청의 답대로 하고 답과 겹친 기간을 적는다.
  3. GA4 속성 설정: 운영 속성에 사용자 정의 측정기준 `role`·`state`·`method` 셋을 이벤트 범위로 더했고(`section` 은 e2-e3-54-23 이 더했다), 주요 이벤트에 `result_section_open` 을 더했다(analytics-spec 2절, ADR-0029 2.12). `purchase_button_click` 은 앞 에픽부터 주요 이벤트다. 데이터 보관 기간이 판정 기간 상한보다 길다(ADR-0024 2.6 의 14개월). 처리방침 GA4 처리 항목 글이 이 에픽 이벤트를 담는지는 ADR-0029 N절의 상류 확인 요청 답대로 확인하고, 답이 글을 고치는 것이면 고친 글이 배포할 커밋(또는 앞선 운영 배포)에 들어 있다.
  4. 지난 4주 결과 페이지 조회 수: 운영자가 Cloudflare Web Analytics 에서 배포 전 28일 동안 `/result/*`·`/en/result/*` 페이지뷰를 읽어 적는다(hypothesis 3절, A-epic-20261104-06). 같은 기간 `/invite/*`·`/match/*` 페이지뷰도 함께 적는다(MET-epic-20261104-03·04 의 60 세션 표본 가늠). 주 38 결과 세션에 못 미칠 것으로 보이면 PO 에게 알린다. 배포를 막지는 않는다.
  5. 배포할 커밋의 시험 근거: 배포할 커밋에서 CIC-0001 이 green 이고, CIC-0002 리포트(`ultra-acceptance-report`)나 같은 커밋의 로컬 실행에서 이 에픽 must AC 의 자동 TC 결과를 적는다. 특히 결제 진행 불변(AC-epic-20261104-019·020), 결과 계산 불변(AC-epic-20261104-031), 법 고지 뜻 대조(AC-epic-20261104-016), 동의 판 읽기(AC-epic-20261104-018), 이벤트 매개변수(AC-epic-20261104-041), GA4 차단 시 동작(AC-epic-20261104-042), 다른 에픽 시험 맞춤(AC-epic-20261104-032)이 green 이어야 한다. 하나라도 red 면 배포하지 않는다. 바꾸기 전 판과 견주는 기준 파일(`CHECKOUT_REQUEST_BASELINE_PATH`·`FORM_FIELD_BASELINE_PATH`·골든 `selection-base.json` 의 바꾸기 전 판)의 출처 커밋이 epic root 가 갈라진 main 커밋인지 적는다.
  6. 대비·첫 화면 검사: 배포할 커밋을 개발 서버로 띄우고 픽스처를 시드한 뒤 `apps/web/scripts/qa/contrast-audit.ts` 와 `apps/web/scripts/qa/first-view-check.ts` 를 돌린다(ADR-0029 2.10). 대비 미달 요소가 화면·테마마다 0 이고(AC-epic-20261104-044), 결과 화면·받은 사람 초대 화면이 375×667·1280×800 에서 `scrollY` 0·Key 요소가 화면 안이다(AC-epic-20261104-003·021). 두 스크립트의 종료 코드와 출력 요약, Chromium 판, 실행 장비를 적는다. 하나라도 실패면 배포하지 않는다. `apps/web/scripts/qa/haeyo-check.ts`(AC-epic-20261104-028)도 같은 커밋에서 돌려 종료 코드를 적는다.
  7. 유형 그림 32장: `type-emblems.sha256.json` 에 32 유형이 다 있고 SVG 가 파스텔 토큰 색만 쓴다(AC-epic-20261104-034 TC 결과). 32장이 다 준비되지 않았으면 그림 부분을 이 배포에서 빼지 않고 배포 전체를 기다린다(UXDR-0022 Negative). 그림만 따로 늦게 내면 공유 이미지·결과 화면·궁합 카드 그림이 섞인 판이 운영에 서기 때문이다. 기다림이 길어지면 N절 상류 확인 요청대로 PO 에게 묻는다.
  8. 법 고지 새 판 `liveAt`: 배포 PR 이 정한 `HAEYO_EDITION_LIVE_AT` 값(오프셋이 붙은 ISO 8601)을 적는다. 배포 예정 시각보다 최소 1시간 뒤로 잡는다. 지금 판 `open-to-unlock` 의 `liveAt` 이 ADR-0003 체크리스트의 「새 코드가 선 시각」 과 같은지 적는다.
- 배포. 이 에픽 코드 전부(결과 화면 순서·안내 카드·고정 구매 막대, 결제 화면, 법 고지 판 표, 영수증, 생년월일·초대 폼, 잠긴 궁합 상자, 화면 문장, 파스텔 그림·공유 이미지·홈 카드, 불러오는 중 표시, 이벤트 다섯)를 한 배포로 낸다. 이관이 없다. 배포가 끝난 시각을 운영 배포 기록에서 읽어 D 로 적는다(오프셋이 붙은 ISO 8601). D 가 판정 기간의 시작이다(hypothesis 3절). D 가 `HAEYO_EDITION_LIVE_AT` 보다 늦으면 판 넘어감이 배포 시각에 일어나므로, 배포가 늦어질 것 같으면 배포를 멈추고 `liveAt` 을 뒤로 고친 PR 을 먼저 낸다.
- 배포 뒤 확인(D 뒤 1시간 안, `liveAt` 앞).
  - 분석 동의를 수락한 새 브라우저로 결과를 하나 만든다. 결과 화면 첫 화면에 유형 그림·이름이 있고, 안내 카드에 결제 칸이 없으며, 접힌 구획 하나를 펼친다. 안내 카드로 luck-deep 결제 화면을 열어 제한 사실 문장·동의 칸·결제 버튼이 이웃해 있고 아직 옛 판 문구(합니다체)인지 본다. 동의 칸을 채우고 결제 버튼을 누른다(결제창이 열리면 닫는다). 궁합 초대를 만들어 다른 브라우저로 받은 사람 초대 화면을 열고 생년월일을 제출한다. 잠긴 궁합 화면에서 보내기 상자까지 내려 링크 복사를 누른다.
  - GA4 실시간 보고서에 `result_view`·`result_section_open`·`checkout_view`·`purchase_button_click`·`invite_view`·`invite_submit`·`match_share_box_view`·`match_share_click` 이 보이는지, 결과 화면에서는 `checkout_view` 가 나지 않았는지, 수집 요청(`/g/collect`) 문자열에 결과·궁합·초대 아이디와 생년월일·출생 시각·출생지·닉네임이 없는지 적는다. 거절한 브라우저로 같은 흐름을 돌아 수집 요청이 0건인지 적는다.
  - 결과·궁합 공유 이미지 주소가 1200×630 이미지로 오고 파스텔 그림이 있는지, 한국어 영수증(열기 전 픽스처 구매) 청약철회 칸에 옛 문구가 없는지 적는다.
- 판 넘어감 확인(`liveAt` 뒤 1시간 안). 운영 결제 화면을 새로 열어 제한 사실·동의 칸·접힘 문장이 해요체 새 판인지 적는다. 운영 저장소에서 `liveAt` 앞뒤 30분 안의 동의 체크 건수를 읽어 적는다(ADR-0029 2.5 판 경계 틈, ADR-0004 와 같다). 체크 시각과 판 읽기는 저장 형식을 바꾸지 않으므로 다른 저장소 작업이 없다.
- 판정 기간 중 감시. 결제 전 안내를 보지 못했다며 환불을 다투는 문의가 한 건이라도 오면(hypothesis 3절 조기 중단, NFR-epic-20261104-02) 그 시각을 H 로 적고 PO 에게 알리며 결제 화면 배치를 되돌리는 배포를 낸다(아래 롤백). MET-epic-20261104-02 는 H 까지만 센다. 운영 문의 창구 기록을 주마다 세어 체크리스트에 적는다(AC-epic-20261104-045 의 근거).
- 롤백. 저장소 변경이 없어 코드 되돌림에 데이터 정리가 없다. 다만 법 고지 판 표는 동의 기록을 읽는 데 쓰이므로 머지 커밋 전체를 revert 하지 않는다. 롤백 PR 은 화면 변경을 되돌리되 `apps/web/components/open-step/legal-editions.ts` 의 판 표와 `consentEditionAt` 을 남긴다. 결제 화면 문구까지 옛 판으로 돌려야 하면 판 표 끝에 옛 문구 판을 롤백 배포 예정 시각 뒤 `liveAt` 으로 더한다(판 id 는 배포 PR 이 정한다). 롤백 배포가 끝난 시각을 적고 PO 에게 알린다. 결과 화면 순서를 되돌리면 판정 기간이 끝난다. 다시 낼지와 판정 기간을 다시 셀지는 S7 판정 세션과 PO 가 정한다. GA4 이벤트만 끄려면 운영 빌드 환경에서 `GA4_MEASUREMENT_ID` 를 지우고 다시 빌드한다(ADR-0024 `measurementIdFromEnv` 가 null). 이것은 앞 에픽들의 판정 이벤트도 함께 끄므로 그 판정 기간과 겹치면 PO 에게 먼저 알린다.
- 실패 관측. 결과·결제·초대·궁합 페이지와 공유 이미지 route 의 5xx, 결제 폼 제출(`unlockReport`) 실패 로그, 초대 제출 실패 로그를 기존 서버 로그로 보고 배포 뒤 첫 주에 그 수를 적는다. 이벤트가 오지 않는 것은 GA4 실시간 보고서와 주간 이벤트 수로 보고, 주마다 `result_view` 세션 대비 `result_section_open`·`checkout_view`(`luck-deep`) 세션 비율을 적는다. `checkout_view` 세션이 `result_view` 150 세션까지 0 이면 hypothesis 3절 조기 중단 첫 문장이므로 PO 에게 알린다.
- 실행 환경. 웹은 기존 Next.js 운영 환경 그대로다. 새 운영 스크립트·새 시크릿·새 환경 값이 없다. `contrast-audit.ts`·`first-view-check.ts`·`haeyo-check.ts` 는 저장소를 쓰지 않는 개발용 스크립트이고 운영에서 돌리지 않는다. Playwright·`@axe-core/playwright` 는 개발 의존성이고 운영 빌드 산출물에 들지 않는다. 측정 ID 는 빌드 환경 값이고 비밀이 아니지만 문서에 값을 적지 않는다.
- 배포 체크리스트: Source `.planning/epics/epic-20261104/deploy-checklist.md`(경로는 ADR-0003·0020·0025·0028 과 같은 가정). 항목마다 상태(확인됨·해당 없음·미확인), 확인 시각(오프셋이 붙은 ISO 8601), 근거 칸을 둔다. 항목은 6절에 적었다.

## 7. ADR-0030 6절 체크리스트 꼴 (원문)

```text
.planning/epics/epic-20261104/deploy-checklist.md   // Source 저장소. 경로는 가정
  항목: 11/10 결제 판정 끝 | 앞 에픽 운영 열림 | GA4 속성 설정 | 지난 4주 조회 수 | 배포할 커밋의 시험 근거 | 대비·첫 화면 검사 | 유형 그림 32장 | 법 고지 새 판 liveAt | 운영 배포(D) | 배포 뒤 확인 | 판 넘어감 확인 | 판정 기간 감시(H) | 롤백
  칸: 상태(확인됨 | 해당 없음 | 미확인), 확인 시각(ISO 8601 + 오프셋), 근거
  11/10 결제 판정 끝 근거: 판정을 낸 에픽 key, 판정 기록 경로, 판정 시각
  앞 에픽 운영 열림 근거: epic-20261102·e2-e3-54-23 체크리스트의 운영 배포(D) 시각과 배포 뒤 확인 상태, e2-e3-54-23 판정 기간과 겹친 기간(N절 답과 함께)
  GA4 속성 설정 근거: 더한 사용자 정의 측정기준 셋(role·state·method), 주요 이벤트(result_section_open 더함), 데이터 보관 기간, 처리방침 GA4 항목 글 확인(ADR-0029 N절 답과 함께)
  지난 4주 조회 수 근거: Cloudflare Web Analytics 기간, /result/* 와 /en/result/* 페이지뷰와 주 평균, /invite/*·/match/* 페이지뷰
  배포할 커밋의 시험 근거: 배포 커밋 sha, CIC-0001 run 주소, CIC-0002 run 주소나 로컬 실행 시각, AC-epic-20261104-016·018·019·020·031·032·041·042 TC 결과, 기준 파일 셋의 출처 커밋
  대비·첫 화면 검사 근거: 배포 커밋 sha, contrast-audit 종료 코드와 화면·테마별 미달 수, first-view-check 종료 코드와 화면·크기별 scrollY·화면 안 여부, haeyo-check 종료 코드, Chromium 판, 실행 장비
  유형 그림 32장 근거: type-emblems.sha256.json 의 유형 수(32), AC-epic-20261104-034 TC 결과
  법 고지 새 판 liveAt 근거: HAEYO_EDITION_LIVE_AT 값, 배포 예정 시각, open-to-unlock 판 liveAt 과 ADR-0003 체크리스트 값이 같은지
  운영 배포(D) 근거: 배포 커밋 sha, 운영 배포 기록에서 읽은 배포가 끝난 시각(= D), D < liveAt 인지
  배포 뒤 확인 근거: GA4 실시간 이벤트 여덟, 결과 화면 checkout_view 없음, 수집 요청에 아이디·출생 입력·닉네임 없음, 거절 브라우저 수집 요청 0, 결제 화면 옛 판 문구와 세 요소 이웃, 공유 이미지 둘, 영수증 청약철회 칸, 첫 주 서버 로그 수(5xx·결제 제출 실패·초대 제출 실패)
  판 넘어감 확인 근거: liveAt 뒤 결제 화면 새 판 문구 확인 시각, liveAt 앞뒤 30분 동의 체크 건수
  판정 기간 감시(H) 근거: 주별 환불 다툼 문의 수, 계기 문의가 있으면 그 시각(= H)과 되돌린 배포. 없으면 0 건 기록
  롤백 근거: 사유, 롤백 PR(판 표를 남긴 것), 더한 판 id·liveAt(있으면), 롤백 배포가 끝난 시각. 없으면 해당 없음
```

## 8. 테스트 계획 자동 TC 원문 (이 task 가 tested-by 로 받는 여섯)

### TC-epic-20261104-030 약관 본문 밖 한국어 화면 문장에 합니다체 종결이 없다
verifies: AC-epic-20261104-028; oracle: integration

- 전제: `listKoreanScreenSentences()`, `LEGAL_BODY_SOURCES`, `HAEYO_ALLOWLIST`.
- 동작: 판정 견본을 먼저 본다: `findFormalEndings('환불할 수 없습니다.')`·`('확인하십시오.')`·`('이것이 결과입니다.')`·`('괜찮습니까?')` 는 1건씩, `('환불할 수 없어요.')`·`('합니다체 설명을 읽어요.')`·`('「습니다」 꼴')` 은 0건이다. 그다음 목록 전체에 `findFormalEndings` 를 부르고 허용 목록에 든 항목을 뺀다.
- 관측 결과: 견본 판정이 위와 같다. 목록이 비지 않았고, `CHECKOUT_LEGAL_MESSAGES_HAEYO_KO` 두 상품 글과 `RECEIPT_WITHDRAWAL_KO`·`RECEIPT_DELIVERY_METHOD_KO`, `getFormPrivacyMessages('ko').summary` 가 목록에 들어 있으며, `LEGAL_BODY_SOURCES` 의 출처는 들어 있지 않다. 허용 목록을 뺀 위반이 0건이다(위반이 있으면 `source:key matched` 를 실패 메시지에 싣는다). 허용 목록 항목마다 `reason` 이 비지 않았고, 모든 항목의 출처가 법 고지 옛 판(`CHECKOUT_LEGAL_EDITIONS` 의 `open-to-unlock` 판, 동의 기록 읽기와 뜻 대조에만 쓰인다)이거나 이 계획 N절 5 의 승인 목록에 있다(지금 승인 목록은 비어 있다).

### TC-epic-20261104-031 83건 목록의 지적된 문장이 화면에 그대로 보이는 건이 0이다
verifies: AC-epic-20261104-029; oracle: integration

- 전제: `loadCopyReview83()`. 행마다 그 화면의 픽스처(결과·궁합·초대·영수증은 1절 픽스처, 나머지는 `route`).
- 동작: 목록 길이와 `id` 중복, `screen` 이 `ScreenId` 안인지 본다. 행마다 `screenTextForTest(screen, { locale, subjectId, route })` 를 불러 공백을 접은 글에 공백을 접은 `before` 가 있는지 본다.
- 관측 결과: 행이 83개이고 `id` 가 서로 다르며 모든 `before` 가 비지 않았다. `before` 가 그대로 보이는 행이 0이다(있으면 그 `id` 를 실패 메시지에 싣는다). 거짓 통과를 막으려고 `screenTextForTest('result', …)` 글에 `type_name` 글이 들어 있는지 먼저 단언한다.

### TC-epic-20261104-043 checkout_view 는 결제 화면에서만 나가고 result_view·purchase_button_click 정의는 그대로다
verifies: AC-epic-20261104-040; oracle: widget; observes: EVT-epic-20261104-02, EVT-epic-20261104-03, EVT-epic-20261104-04

- 전제: GA4 대역(동의 `granted`). 판매가 열린 `ko`. P1 결과(사지 않음)와 잠긴 궁합. 결제창 여는 쪽은 결제 대행 대역.
- 동작: 결과 화면과 잠긴 궁합 화면을 jsdom 에 렌더한다. `03.guide_button` 의 `href` 로 `checkoutPageElement({ product: 'luck-deep', subjectId, locale: 'ko', now: T_NEW })` 를 렌더한다. 동의 칸을 채우고 `pay_button` 을 누른다. `ANALYTICS_EVENT_PARAMS` 의 세 이벤트 항목을 읽는다.
- 관측 결과: 결과 화면과 궁합 화면 렌더 동안 `checkout_view` 가 0건이다. 결과 화면 렌더에서 `result_view` 가 1건이고 사용자 정의 매개변수 키가 `type_key`·`type_changed` 다. 결제 화면 렌더에서 `checkout_view` 가 `product`=`luck-deep` 로 1건이다. 결제 버튼 누름에서 `purchase_button_click` 이 `product`=`luck-deep` 로 1건이고 결제 대행 대역 호출보다 먼저다. `ANALYTICS_EVENT_PARAMS.result_view` 가 `['type_key', 'type_changed']`, `checkout_view`·`purchase_button_click` 이 `['product']` 이고 `ANALYTICS_PARAM_VALUES.product` 가 `['luck-deep', 'match-deep']` 이다(epic-20261102·e2-e3-54-23 지표 이벤트 명세 값).

### TC-epic-20261104-044 새 이벤트 다섯에 허용한 넷 밖의 매개변수와 식별자·입력 값이 없고 거부하면 0건이다
verifies: AC-epic-20261104-041; oracle: widget; observes: EVT-epic-20261104-01, EVT-epic-20261104-05, EVT-epic-20261104-06, EVT-epic-20261104-07, EVT-epic-20261104-08

- 전제: P1(생년월일·출생 시각·출생지·닉네임 모두 있음)으로 만든 결과, 그 결과의 초대, 잠긴 궁합. GA4 대역 동의 `granted` 판과 `denied` 판.
- 동작: TC-epic-20261104-040·041·042 의 흐름을 이 픽스처로 다시 돈다. `granted` 판에서 대역의 모든 호출을 `JSON.stringify` 로 이은 문자열(매개변수 값과 `page_location`·`page_referrer` 포함)을 만든다. `denied` 판으로 같은 흐름을 돈다. 견본으로 `sanitizeEventParams('invite_view', { role: 'guest', result_id: 'x' } as never)` 와 `('match_share_click', { state: 'locked', method: 'fax' } as never)` 를 부른다.
- 관측 결과: `granted` 판에서 새 다섯 이벤트가 각 1건 이상이고, 그 사용자 정의 매개변수 키가 모두 `section`·`role`·`state`·`method` 안이다. 이은 문자열에 `1990-05-17`·`19900517`·`08:30`·`서울`·`별빛테스트`·결과 id·궁합 id·초대 id 가 0번 나온다. `denied` 판에서 대역 이벤트 호출과 gtag.js 요청이 0건이다. 견본에서 앞은 `{ role: 'guest' }`(허용 밖 키를 버림), 뒤는 null(값이 셋 밖이면 보내지 않음)이다.

### TC-epic-20261104-045 GA4 를 막아도 펼침·초대 제출·링크 복사·결제 화면 이동이 된다
verifies: AC-epic-20261104-042; oracle: widget

- 전제: GA4 대역을 동의 `granted`·측정 ID `G-TEST1234` 에 gtag.js 요청을 실패시키고 수집 호출이 throw 하는 차단 판으로 놓는다(N절 2). `window` 의 `error`·`unhandledrejection` 수를 센다. 공유 대역, `location.assign` 기록 대역.
- 동작: 결과 화면에서 접힌 구획을 펼친다. 받은 사람 초대 화면에서 P2 값으로 제출한다. 잠긴 궁합 화면에서 `share_copy` 를 누른다. 결과 화면의 `03.guide_button` 을 누르고(기본 이동 여부와 `href` 기록) 그 주소로 결제 화면을 렌더한다.
- 관측 결과: 구획 본문이 보인다. 궁합이 저장소에 1건 생기고 `location.assign` 이 300ms 안에 궁합 주소로 불린다(가짜 타이머로 300ms 를 넘기지 않고 확인). 클립보드에 궁합 주소가 들어 있다. `guide_button` 누름이 막히지 않았고 그 주소의 결제 화면에 `04.checkout_block` 이 있다. `error`·`unhandledrejection` 이 0건이다. 거짓 통과를 막으려고 차단 판에서 대역이 gtag.js 요청을 1건 이상 실패로 기록했는지 먼저 단언한다(측정 ID 가 null 이면 이 TC 가 아무것도 보지 않는다).

### TC-epic-20261104-046 데이터가 2초 늦어도 1초 안에 로딩 표시가 보인다
verifies: AC-epic-20261104-043; oracle: integration

- 전제: `streamRouteForTest({ route, locale: 'ko', subjectId, storeDelayMs: 2000 })` 를 `result`(P1 결과), `checkout`(luck-deep·match-deep), `invite`(초대), `match`(잠긴 궁합)로 부른다. 파일 안 시간 제한을 15초로 둔다.
- 동작: 각 결과의 `firstChunkAtMs`·`firstChunkHtml`·`fullHtml` 을 읽는다.
- 관측 결과: 다섯 호출 모두 `firstChunkAtMs` 가 1000 미만이다. 첫 조각에 그 route 의 로딩 Key(`ux.result_expectation_gap.01.loading_indicator`, `04.loading_indicator`, `06.loading_indicator`, `07.loading_indicator`) 요소가 `role="status"` 와 함께 있고 그 글이 각 「결과를 불러오고 있어요」·「결제 화면을 준비하고 있어요」·「초대를 불러오고 있어요」·「궁합을 불러오고 있어요」 다. 첫 조각에 유형 이름·가격·결과 id 가 없다. `fullHtml` 에는 그 화면의 본문 Key(`result_body`·`04.checkout_block`·`06.invite_form`·`07.type_cards`)가 있다(늦은 데이터가 끝내 그려진다).

## 9. device_manual TC 원문 (S5 서명, 이 task V 가 준비를 맡는 넷)

### TC-epic-20261104-003 결과 화면과 받은 사람 초대 화면의 첫 화면에 유형 그림·이름과 생년월일 칸이 든다
verifies: AC-epic-20261104-003, AC-epic-20261104-021; oracle: device_manual

- 전제: S5 시험 대상 커밋을 개발 서버로 띄우고 픽스처 시드 스크립트로 P1·P2 결과와 P1 이 만든 초대를 넣는다. Chromium 판과 실행 장비를 적는다.
- 동작: `first-view-check.ts` 로 `FIRST_VIEW_SIZES`(375×667·1280×800)마다 ① P1·P2 결과 화면(`/result/<id>`, 다른 브라우저 쿠키)에서 Key `ux.result_expectation_gap.01.type_image`·`type_name`, ② 초대 화면(`/invite/<id>`, 소유 쿠키 없음)에서 `06.form_title`·`06.birth_field` 를 잰다. 같은 화면을 브라우저로 직접 열어 눈으로 한 번 본다.
- 관측 결과: 여덟 측정 모두 `scrollY` 가 0 이고 `inViewport` 의 두 Key 가 모두 true 다. 초대 화면 `06.form_title` 글이 「내 생년월일」 이다. 스크립트 종료 코드 0 과 측정표를 서명에 붙인다. 하나라도 false 면 실패다.

### TC-epic-20261104-034 앞 에픽 인수 시험 묶음·smoke·결과 문장 골든 시험이 새 판에서 실패 0 이다
verifies: AC-epic-20261104-032, AC-epic-20261104-016; oracle: device_manual

- 전제: S5 시험 대상 커밋. 그 커밋의 CIC-0002 리포트(`ultra-acceptance-report`)나 같은 커밋의 로컬 인수 시험 실행 결과, 같은 커밋에서 돌린 smoke 시험과 골든 시험(CIC-0001 2 의 비인수 시험) 결과.
- 동작: 리포트에서 epic-20261102·result-expectation-gap·fortune-calendar·open-to-unlock·e2-e3-54-23 인수 시험 파일의 결과를 모으고, smoke 시험과 `selection-base.json` 골든 시험 결과를 본다. 이 에픽이 고친 앞 에픽 시험 파일 목록(ADR-0029 N절에 TASK-0a 가 적은 것)과 그 diff 를 본다.
- 관측 결과: 다섯 에픽 인수 시험의 실패가 0건이고 건너뜀(skip·todo)이 바꾸기 전 커밋보다 늘지 않았다. open-to-unlock 법정 문장 목록 시험이 그 안에서 통과한다. smoke·골든 시험 실패가 0건이다. 고친 단언은 문장·순서·Key 기대값만 바뀌었고 TC-ID 앞머리와 단언이 보는 AC 는 그대로이며, N절 3 의 CR 이 필요한 단언은 그 CR 이 승인된 뒤에 고쳤다. 새 필수 칸(ADR-0029 2.9 「기존 타입에 더하는 필수 칸과 인수 테스트」) 때문에 통째 비교(`toEqual`·`toStrictEqual`·스냅숏)를 칸 견줌(`toMatchObject`)으로 바꾼 단언은 바꾸기 전 비교가 보던 칸을 하나도 빼지 않았고 기대값이 같다(diff 에서 칸마다 대조한다). 리포트 run 주소나 로컬 실행 시각을 서명에 붙인다.

### TC-epic-20261104-047 아홉 화면을 테마마다 대비 검사하면 미달 글자가 0개다
verifies: AC-epic-20261104-044, NFR-epic-20261104-01; oracle: device_manual

- 측정 방법: S5 시험 대상 커밋을 개발 서버로 띄우고 픽스처를 시드한다. `contrast-audit.ts` 로 `AUDIT_SCREENS`(홈·생년월일·결과·결제 luck-deep·결제 match-deep·받은 사람 초대·잠긴 궁합·유형 해설·그룹·영수증)를 `SITE_THEMES` 마다 띄워 axe `color-contrast` 규칙을 돌린다. 먼저 `AUDIT_SCREENS` 가 아홉 화면을 모두 덮는지(결제는 두 상품)와 `SITE_THEMES` 가 사이트가 내는 테마 목록과 같은지(다크 테마가 있으면 포함) 적는다. 결과 화면은 처음 접힌 구획 하나를 펼친 판도 한 번 잰다. Chromium 판, 실행 장비, 종료 코드를 적는다.
- 기준값: 화면·테마마다 `violations` 가 0 이고 종료 코드가 0 이다. 미달이 있으면 그 노드 목록을 붙이고 실패다. 측정표 전체를 서명에 붙인다.

### TC-epic-20261104-048 판정 기간 동안 결제 전 안내를 못 봤다는 환불 다툼 문의가 0건이다
verifies: AC-epic-20261104-045, NFR-epic-20261104-02; oracle: device_manual; phase: post_deploy

- 측정 방법: ADR-0030 배포 체크리스트의 운영 배포(D)부터 판정 기간 끝(S7 판정일)까지 운영 문의 창구 기록을 주마다 세어 체크리스트 「판정 기간 감시(H)」 칸에 적은 값을 모은다. 결제 전 안내(가격·제한 사실·동의 칸)를 보지 못했다며 환불을 다투는 문의를 센다. 단순 환불 요청·결제 오류 문의는 따로 적고 세지 않는다.
- 기준값: 0건이다. 한 건이라도 있으면 그 시각(H)과 되돌린 배포를 적고 실패로 서명한다.
