# auto-deploy-s6 첫 자동 배포 전 준비 체크리스트

운영자가 위에서 아래로 따라가며 2절 표의 칸을 채운다. ADR-0043 2.11 의 준비 (1)~(4)와 첫 자동 배포 확인을 옮겼다. 꼴은 앞 선례 `.planning/epics/e2-e3-54-23/deploy-checklist.md` 를 따랐다. 준비는 원격 자격이 필요해서 워커가 하지 못한다. 운영자나 대화 세션이 한 번 한다.

## 1. 쓰는 법

- `wrangler` 와 `corepack pnpm` 명령은 `apps/web` 에서 실행한다.
- 상태 칸에는 `확인됨`, `해당 없음`, `미확인` 셋 중 하나만 적는다. 처음에는 모두 `미확인` 이다. `해당 없음` 은 확인됨으로 세지 않는다.
- 확인 시각은 초까지, 오프셋이 붙은 ISO 8601 로 적는다(`2026-11-20T09:00:00+09:00`).
- 근거 칸에는 `|` 를 쓰지 않는다. 쓰면 칸이 밀린다.
- API 토큰 값, 계정 id 값, 시크릿 값은 어디에도 적지 않는다. 넣은 곳과 시각만 적는다.
- 준비 둘째(미리보기 D1 id·미리보기 주소)가 비어 있는 동안 S6 첫 실행은 미리보기 단계에서 멈춘다. 그것이 안전한 쪽이다.

## 2. 항목 표

| 항목 | 상태 | 확인 시각 | 근거 |
|---|---|---|---|
| 준비 1 API 토큰·계정 id | 확인 | 2026-11-20 09:11 KST | S6 첫 실행의 사전 점검 단계가 통과했다(실행기 기록 `doctor` 단계 끝 시각 00:11:36Z). 원래 적을 것: 무인 세션이 쓰는 Cloudflare API 토큰에 Workers 쓰기와 D1 쓰기 권한이 있는지, 계정 id 가 등록부 자리에 있는지(값은 적지 않는다). `corepack pnpm --filter @crossfate/web release:doctor` 가 `deploy_doctor ok` 를 낸 시각 |
| 준비 2 미리보기 D1·주소 | 확인 | 2026-11-20 09:30 KST | 미리보기 D1(`crossfate-preview-db`)을 만들고 id 와 `previewOrigin`(`https://crossfate-preview.green5940.workers.dev`)을 채운 PR 이 이 변경이다. 이관 0001~0012 를 적용했고 Worker `crossfate-preview` 를 첫 배포했다(버전 5f68144d, `/`·`/omikuji`·`/en` 200). 원래 적을 것: 미리보기 D1 을 만든 시각. `apps/web/wrangler.jsonc` `env.preview` 의 `database_id`(자리 표시 `REPLACE_WITH_PREVIEW_D1_ID`)와 `apps/web/release.config.json` 의 `previewOrigin`·`d1.preview` 를 채워 머지한 PR 번호 |
| 준비 3 미리보기 시크릿 | 부분 확인 | 2026-11-20 09:32 KST | 시험 값으로 `PAYMENT_MODE=dev`·`OWNER_SECRET`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES` 넷만 넣었다(`wrangler secret list --env preview` 로 이름 확인). 운영의 나머지 시크릿(포트원·사이트 인증·달력 단계)은 넣지 않았다. 결제는 개발용 어댑터를 쓴다. 원래 적을 것: 미리보기 Worker(`crossfate-preview`)에 운영 Worker 와 같은 이름의 시크릿을 시험 값으로 넣은 시각. `wrangler secret list --env preview` 로 이름만 대조한 결과 |
| 준비 4 Time Travel 창 | 미확인 | | 적을 것: 운영 D1 의 Time Travel 보존 기간(일)과 그것을 읽은 시각 |
| 첫 자동 배포 확인 | 미확인 | | 적을 것: 이 에픽 root 가 main 에 병합된 뒤 S6 첫 차례가 운영 반영까지 끝난 시각. Product `epics/auto-deploy-s6/release-report.md` 의 시각 셋(병합 커밋·미리보기 스모크 통과·운영 반영 끝)과 사람 승인 기록 수 0. 운영 활성 배포가 그 병합 커밋의 판인지. 운영 주소 `/` 가 5xx 없이 열리는지(TC-auto-deploy-s6-014 서명) |

## 3. 순서

1. 준비 1~4 를 차례로 한다. 앞 항목이 `확인됨` 이 아니면 다음으로 가지 않는다.
2. 준비 1~4 가 모두 `확인됨` 이고 에픽 root 가 main 에 병합되면 S6 가 첫 차례를 돈다.
3. 첫 차례가 끝나면 `첫 자동 배포 확인` 을 채운다.

## 4. 되돌리기

- 자동 배포 자체를 끄려면 release.json `target` 을 `none` 으로 돌린다. 그러면 사용자 승인 배포로 돌아간다.
- 한 배포의 코드는 `wrangler rollback` 으로 앞 버전에 돌린다.
- 운영 D1 은 배포 리포트의 북마크 값으로 사람이 되감는다. 실행기는 D1 을 스스로 되감지 않는다.
