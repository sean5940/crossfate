# epic-20261104 결제 전 안내·결과 화면 순서·해요체 문장·이벤트 배포 체크리스트

운영자가 위에서 아래로 따라가며 2절 표의 칸을 채운다. ADR-0030 2절의 배포 순서와 6절의 체크리스트 꼴을 옮겼다(원문 사본 `context/TASK-6.md` 6·7절). 꼴은 앞 선례 `.planning/epics/e2-e3-54-23/deploy-checklist.md` 를 따랐다. 근거 칸에는 「적을 것」 으로 무엇을 적을지만 안내했고 값은 아직 없다. 이 문서는 TASK-6 이 만든 처음 판이라 모든 상태가 `미확인` 이다.

## 1. 쓰는 법

- 운영 배포(`cf:deploy`)는 사용자 승인을 받은 뒤에 한다. 이 에픽에는 D1 이관이 없고 새 시크릿·새 환경 값·새 운영 스크립트도 없다.
- `wrangler` 와 `corepack pnpm` 명령은 `apps/web` 에서 실행한다. 경로는 저장소 뿌리 기준이다.
- 상태 칸에는 `확인됨`, `해당 없음`, `미확인` 셋 중 하나만 적는다. 처음에는 모두 `미확인` 이다. `해당 없음` 은 확인됨으로 세지 않는다.
- 확인 시각은 초까지, 오프셋이 붙은 ISO 8601 로 적는다(`2026-11-20T09:00:00+09:00`). `미확인` 일 때는 비워 둔다.
- 2절 표의 근거 칸에는 `|` 를 쓰지 않는다. 쓰면 칸이 밀린다.
- GA4 측정 ID 값, 접근 토큰, 결제 대행 키 값은 어디에도 적지 않는다. 넣은 곳과 시각만 적는다.
- 배포는 배포 전 확인 여덟 항목(`11/10 결제 판정 끝` ~ `법 고지 새 판 liveAt`)이 모두 `확인됨` 이고 각 확인 시각이 배포 시각보다 앞설 때만 낸다. 예외로 `지난 4주 조회 수` 는 적기만 하면 되고 수가 적어도 배포를 막지 않는다.
- 결과·궁합·초대 아이디는 이 문서에 적지 않는다. 시드 스크립트가 만든 아이디도 마찬가지다.

## 2. 항목 표

| 항목 | 상태 | 확인 시각 | 근거 |
|---|---|---|---|
| 11/10 결제 판정 끝 | 미확인 | | 적을 것: 11/10 결제 판정(A-epic-20261104-21)을 낸 에픽 key, 판정 기록 경로, 판정 시각. 오늘이 2026-11-10 KST 를 지났다는 것만으로는 확인됨이 아니다 |
| 앞 에픽 운영 열림 | 미확인 | | 적을 것: epic-20261102 와 e2-e3-54-23 체크리스트의 운영 배포(D) 시각과 배포 뒤 확인 상태. 운영에 분석 동의 배너와 허용 단추 `[data-sdlc-consent=accept]` 와 처리방침 GA4 항목이 있고 운영 빌드 환경에 `GA4_MEASUREMENT_ID` 가 있는지(값은 적지 않는다). e2-e3-54-23 판정 기간과 겹친 기간과 ADR-0029 N절 상류 확인 요청의 답 |
| GA4 속성 설정 | 미확인 | | 적을 것: 운영 속성에 이벤트 범위로 더한 사용자 정의 측정기준 셋(`role`·`state`·`method`), 주요 이벤트에 더한 `result_section_open`, 데이터 보관 기간(판정 기간 상한보다 길어야 한다. 14개월), 처리방침 GA4 항목 글이 이 에픽 이벤트를 담는지 확인한 결과(ADR-0029 N절 답과 함께) |
| 지난 4주 조회 수 | 미확인 | | 적을 것: Cloudflare Web Analytics 에서 읽은 기간(배포 전 28일, 시작·끝 날짜), `/result/*` 와 `/en/result/*` 페이지뷰와 주 평균, 같은 기간 `/invite/*`·`/match/*` 페이지뷰. 주 38 결과 세션에 못 미칠 것으로 보이면 PO 에게 알린 날짜. 배포를 막지 않는다 |
| 배포할 커밋의 시험 근거 | 미확인 | | 적을 것: 배포 커밋 sha, CIC-0001 run 주소, CIC-0002 run 주소(artifact `ultra-acceptance-report`)나 같은 커밋의 로컬 실행 시각, AC-epic-20261104-016·018·019·020·031·032·041·042 의 TC 결과. 기준 파일 셋의 출처 커밋: 골든 `test/acceptance/epic-20261104/__golden__` 의 `checkout-request.json`·`checkout-status.json`·`form-fields.json`·`form-errors.json`·`sales-off.json`·`selection-base.before.json` 여섯의 `source_commit` 은 `7eb590993818c204759a955237370c9e41740fcd`, `selection-base.before.json` 의 `baseCommit` 은 `3bb78658fa9c3be9df4037008d1269176c3657e7` 다. 기준 파일 경로 상수는 `CHECKOUT_REQUEST_BASELINE_PATH`(`test-support/epic-20261104/checkout.ts`)와 `FORM_FIELD_BASELINE_PATH`(`forms.ts`)다. 이 커밋이 epic root 가 갈라진 main 커밋과 같은지는 `git merge-base origin/main origin/epic/epic-20261104` 출력과 견줘 적는다 |
| 대비·첫 화면 검사 | 미확인 | | 적을 것: 배포 커밋 sha, `contrast-audit.ts` 종료 코드와 화면·테마별 미달 수, `first-view-check.ts` 종료 코드와 화면·크기별 scrollY·화면 안 여부, `haeyo-check.ts` 종료 코드, Chromium 판, 실행 장비. 개발 서버를 `FORTUNE_CALENDAR_PHASES=week,year,group` 로 띄우고 `corepack pnpm exec node apps/web/scripts/qa/seed-fixtures.ts` 출력(JSON)을 파일에 받아 `--seed` 로 넘긴다. 실행 명령: `corepack pnpm exec node apps/web/scripts/qa/contrast-audit.ts --seed <시드 출력 파일>` 과 `corepack pnpm exec node apps/web/scripts/qa/first-view-check.ts --seed <시드 출력 파일>` 과 `corepack pnpm exec node apps/web/scripts/qa/haeyo-check.ts`. `@axe-core/playwright` 가 없으면 `corepack pnpm add -D -w @axe-core/playwright` 를 먼저 돌린다. 시드 출력 JSON 에 소유 쿠키가 들어 있으니 저장소 밖(예: /tmp)에 둔다. 하나라도 실패면 배포하지 않는다 |
| 유형 그림 32장 | 미확인 | | 적을 것: `type-emblems.sha256.json` 의 유형 수(32), AC-epic-20261104-034 TC 결과. 32장이 다 준비되지 않았으면 그림 부분만 빼지 않고 배포 전체를 기다린다 |
| 법 고지 새 판 liveAt | 미확인 | | 적을 것: 배포 PR 이 정한 `HAEYO_EDITION_LIVE_AT` 값(오프셋이 붙은 ISO 8601)과 배포 예정 시각(최소 1시간 앞이어야 한다). 지금 자리값은 `2026-12-31T23:00:00+09:00`(`apps/web/components/open-step/legal-editions.ts`)이고 실제 값은 배포 PR 이 정한다. 지금 판 `open-to-unlock` 의 `liveAt` 이 ADR-0003 체크리스트의 「새 코드가 선 시각」 과 같은지 |
| 운영 배포(D) | 미확인 | | 적을 것: 배포 커밋 sha, 운영 배포 기록(Cloudflare Workers 배포 목록)에서 읽은 배포가 끝난 시각(= D, 오프셋이 붙은 ISO 8601), D 가 `liveAt` 앞인지. D 가 `liveAt` 보다 늦으면 판 넘어감이 배포 시각에 일어나므로 배포를 멈추고 `liveAt` 을 뒤로 고친 PR 을 먼저 낸다 |
| 배포 뒤 확인 | 미확인 | | 적을 것(D 뒤 1시간 안, `liveAt` 앞): GA4 실시간 보고서에 보인 이벤트 여덟(`result_view`·`result_section_open`·`checkout_view`·`purchase_button_click`·`invite_view`·`invite_submit`·`match_share_box_view`·`match_share_click`), 결과 화면에서 `checkout_view` 가 나지 않았는지, 수집 요청(`/g/collect`) 문자열에 결과·궁합·초대 아이디와 생년월일·출생 시각·출생지·닉네임이 없는지, 거절한 브라우저의 수집 요청 수(0). 결제 화면에서 제한 사실 문장·동의 칸·결제 버튼이 이웃해 있고 아직 옛 판 문구인지. 결과·궁합 공유 이미지 주소가 1200×630 이미지로 오고 파스텔 그림이 있는지. 한국어 영수증(열기 전 픽스처 구매) 청약철회 칸에 옛 문구가 없는지. 배포 뒤 첫 주 서버 로그 수(결과·결제·초대·궁합 페이지와 공유 이미지 5xx, 결제 폼 제출 실패, 초대 제출 실패) |
| 판 넘어감 확인 | 미확인 | | 적을 것(`liveAt` 뒤 1시간 안): 운영 결제 화면을 새로 열어 제한 사실·동의 칸·접힘 문장이 해요체 새 판인지 확인한 시각. 운영 저장소에서 `liveAt` 앞뒤 30분 안의 동의 체크 건수(ADR-0029 2.5 판 경계 틈) |
| 판정 기간 감시(H) | 미확인 | | 적을 것: 주별 환불 다툼 문의 수(결제 전 안내를 보지 못했다며 환불을 다투는 문의. 단순 환불 요청·결제 오류 문의는 따로 적고 세지 않는다). 계기 문의가 있으면 그 시각(= H)과 PO 에게 알린 날짜와 되돌린 배포. 없으면 0 건을 적는다. 주마다 `result_view` 세션 대비 `result_section_open`·`checkout_view`(`luck-deep`) 세션 비율. `checkout_view` 세션이 `result_view` 150 세션까지 0 이면 PO 에게 알린다 |
| 롤백 | 미확인 | | 적을 것: 사유, 롤백 PR(`legal-editions.ts` 의 판 표와 `consentEditionAt` 을 남긴 것), 더한 판 id·`liveAt`(결제 화면 문구까지 옛 판으로 돌릴 때만), 롤백 배포가 끝난 시각, PO 에게 알린 날짜. 머지 커밋 전체를 revert 하지 않는다. 판정 기간 끝까지 없으면 `해당 없음` |

## 3. 배포 순서

위에서 아래로 한 단계씩 한다. 앞 단계의 항목이 `확인됨` 이 아니면 다음으로 가지 않는다.

1. 배포 전 확인 여덟. 항목: `11/10 결제 판정 끝` ~ `법 고지 새 판 liveAt`. 하나라도 `확인됨` 이 아니면 배포하지 않는다(`지난 4주 조회 수` 만 적기만 하면 된다).
2. 운영 배포. 이 에픽 코드 전부(결과 화면 순서·안내 카드·고정 구매 막대, 결제 화면, 법 고지 판 표, 영수증, 생년월일·초대 폼, 잠긴 궁합 상자, 화면 문장, 파스텔 그림·공유 이미지·홈 카드, 불러오는 중 표시, 이벤트 다섯)를 한 배포로 낸다. 배포가 끝난 시각을 D 로 적는다. 항목: `운영 배포(D)`.
3. 배포 뒤 확인. D 뒤 1시간 안에 한다. 항목: `배포 뒤 확인`.
4. 판 넘어감 확인. `liveAt` 뒤 1시간 안에 한다. 항목: `판 넘어감 확인`.
5. 판정 기간 감시. 환불 다툼 문의가 한 건이라도 오면 그 시각을 H 로 적고 결제 화면 배치를 되돌리는 배포를 낸다. 항목: `판정 기간 감시(H)`.
6. 장애가 나면 롤백한다. 항목: `롤백`.
