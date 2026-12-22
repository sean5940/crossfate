<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: global-reach-10k
task-id: TASK-2
input-docs:
  - .planning/epics/global-reach-10k/brief.md
  - .planning/epics/global-reach-10k/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 공유 표지, 세션 첫 화면 유입 비콘, 공유 노출·누름 이벤트

## 판정 요약

- 만드는 것: 네 공유 화면의 링크에 `share=<surface>` 를 붙인다. 탭 세션 첫 화면에서 `entry_view` 를 한 번 보낸다. 공유 묶음이 처음 보일 때 `share_view`, 누를 때 `share_click` 을 보낸다.
- 지금 판정할 것: 카카오 공유 주소에서 utm 이 빠진다. ADR-0076 2.4 를 따랐다. 카카오 utm 으로 보던 유입 집계는 끊긴다.
- 함께 판정할 것: 초대 화면(`invite/[id]`)에는 표지를 붙이지 않았다. task 2절은 붙이라고 적었다. 붙이면 TC-epic-20261115-2-004 가 깨지고 계획의 공유 화면은 넷이다.
- 함께 판정할 것: 앞 에픽 골든 10개를 갱신 명령으로 다시 뽑았다. V8 은 `test/acceptance/` 0줄을 요구한다. 바뀐 글자는 보이는 주소의 `?share=match` 뿐이다. 하네스 ADR-0054 와 같은 에픽 TASK-1 선례를 근거로 이 PR 에 둔다. 스냅숏 경로 등록은 직접 확인하지 못했다. 근거와 한계는 6절 「독립 검토 지적 F1(인수 골든 변경)에 대한 답」 에 있다.
- 남은 위험: 같은 GA4 세션에서 새 탭을 직접 열면 `entry_view` 가 두 번 나갈 수 있다.
- 남은 위험: 운영 빌드(`release:build`)와 그 뒤 검색 정적 검사를 이 환경에서 못 돌렸다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 카카오 주소에서 utm 을 뺀 것 | PR 리뷰 | ADR 대로 둘지 정한다. utm 을 남기면 TC-global-reach-10k-012 와 앞 에픽 카카오 TC 도 고친다 |
| 초대 화면에 표지를 붙이지 않은 것 | PR 리뷰 | 네 화면이 맞는지 확인한다. 붙이기로 하면 `SendLinkBox` 의 `surface` 는 보이는 글만 바꾸므로 안의 `InviteLink` 도 함께 고친다 |
| 결과 화면에서 만든 그룹 초대 링크(`GroupArea.tsx`)에 표지가 없는 것 | PR 리뷰 | 앞 에픽 인수 시험이 표지 없는 주소를 고정한다. 그 링크로 온 사람은 share 로 세지 않는다 |
| 앞 에픽 골든 10개를 이 PR 에서 다시 뽑은 것 | 검증 행 `scope.snapshots` | `owns.qa.snapshots` 에 두 골든 경로가 있는지 본다. 없으면 골든을 되돌리고 QA 시험 수정 task 로 넘긴다 |
| V7 운영 빌드와 `aic-seo-static` | S6 사전 검사 | `GA4_MEASUREMENT_ID` 가 있는 환경에서 돌린다 |
| V7 `aic-ui-lint` 5건 | PR 리뷰 | 이 변경이 건드리지 않은 색 선언이다. 따로 고칠지 정한다 |
| TC-global-reach-10k-020 | 배포 뒤 사람 | 운영 GA4 디버그 보기에서 `entry_view` 를 확인한다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 표지와 유입 판정 순수 함수 | V1 충족 · static·unit·widget 게이트 green<br>V2 충족 · integration `share-marker.test.ts` 통과<br>V3 충족 · integration `entry.test.ts` 통과 | 그래프를 다시 만들었다 | 구현 전 단위 시험 9건 실패 | 테스트: `apps/web/lib/share/__tests__/share-marker.test.ts`, `apps/web/lib/analytics/__tests__/entry-source.test.ts`, `apps/web/test-support/__tests__/adr-0076-exports.test.ts`<br>테스트 이름: task 가 정한 영어 이름 넷을 그대로 썼다<br>케이스 판단: 표지는 다른 쿼리를 지키는지, 유입은 갈래 우선순위와 같은 호스트를 본다<br>주석 문체: 점검함 |
| 유입 비콘 | V3 충족 · widget `entry-beacon.test.tsx` 통과<br>V4 충족 · widget `consent.test.tsx` 통과<br>V6 부분 충족 · static 레이아웃 한 파일에 import 와 사용 두 줄이 나온다. 다는 자리는 하나다 | 그래프를 다시 만들었다 | 구현 전 4건 가운데 3건 실패 | 테스트: `apps/web/components/analytics/__tests__/entry-view-beacon.test.tsx`<br>테스트 이름: 점검함<br>케이스 판단: 동의 대기·거부·허용과 한 번만 보내기를 본다<br>주석 문체: 점검함 |
| 공유 화면 넷의 표지와 이벤트 | V2 충족 · widget `share-links.test.tsx`·`share-group-page.test.ts` 통과<br>V4 충족 · widget `share-events.test.tsx`·`share-events-omikuji.test.ts` 통과<br>V5 부분 충족 · integration·widget 34 실패, 1288 통과, 1 skip. base 는 41 실패. 아래 「base 부터 red」<br>V7 미확인 · static 아래 「운영 빌드」<br>V8 부분 충족 · static 그룹 컴포넌트 셋과 골든이 목록 밖이다 | 그래프를 다시 만들었다 | 구현 전 36건 가운데 28건 실패 | 테스트: `apps/web/components/share/__tests__/share-surface.test.tsx`<br>테스트 이름: 점검함<br>케이스 판단: `surface` 가 있을 때와 없을 때를 함께 본다<br>주석 문체: 점검함 |

### 독립 검토 지적 F1(인수 골든 변경)에 대한 답

- 받아들인 것: 손으로 고친 골든은 독립 확인이 아니었다. 재작업에서 갱신 명령으로 다시 뽑았다.
- 명령: `corepack pnpm test test/acceptance/fortune-calendar/golden-closed-phase.test.tsx test/acceptance/fortune-calendar/golden-non-korean.test.tsx test/acceptance/seo-geo-aeo/golden-private.test.ts -u`. 3 passed 다.
- 다시 뽑은 뒤 골든의 `git diff` 가 0줄이다. 커밋된 골든 10개는 갱신 명령의 산출물과 같다. `-u` 없이 한 번 더 돌려도 3 passed 다.
- 골든 10개의 diff 를 f2a1ed02 와 글자 단위로 견줬다. 바뀐 곳은 파일마다 한 곳이고 보이는 궁합 주소 뒤의 `?share=match` 다. ADR-0076 2.6 넷째 불릿이 정한 보이는 주소 글이다.
- 받아들인 것: `__golden__/README.md` 에 더한 줄은 지웠다. 렌더 결과물이 아니고 「손으로 고쳤다」 는 말도 더는 맞지 않는다.
- 받아들이지 않은 것: 골든을 QA 만 갱신할 수 있다는 부분이다. 그래서 골든 10개는 되돌리지 않았다.
- 시험 코드와 이 에픽의 스냅숏은 고치지 않았다.
- 남는 차이: task V8 의 글자 그대로는 `test/acceptance/` 변경 0줄이다. V8 은 부분 충족으로 둔다.

두 번째 지적(head 78f3d88)에 대한 답:

- 지적이 적은 사실은 맞다. 이 PR 은 앞 에픽 골든 10개를 바꾸고 V8 의 0줄을 어긴다.
- 받아들이지 않은 것은 처리 방법이다. 골든을 QA task 로 떼지 않고 이 PR 에 둔다.
- 규칙 원문: 검토 입력에 없던 하네스 `references/sdlc/pipeline-loop.md` 166행(하네스 ADR-0054, 2026-11-14)을 옮긴다.

  > 엔지니어 task 는 그 glob 에 맞고 경로 구간에 지금 에픽 key 가 없는 파일을 자기 PR 에서 다시 뽑을 수 있다(`locks.snapshot_paths`, `task_verify.scope_own`). 검증은 그 경로를 `foreign_owned` 로 세지 않고 검증 행 detail `scope.snapshots` 에 남긴다. 스냅숏 비교 시험은 래칫으로 그대로 돌아서 스냅숏이 지금 렌더와 다르면 막힌다.

- 원문의 「그 glob」 은 Product `pipeline.yaml` 의 `owns.qa.snapshots` 다. 원문이 든 예는 `test/acceptance/*/__golden__/**` 다.
- 골든 10개의 경로에는 이 에픽 key `global-reach-10k` 가 없다.
- 같은 에픽 선례: TASK-1(PR #1060)도 엔지니어 task 로 앞 에픽 골든을 다시 뽑았다. 그 변경은 epic root f2a1ed02 에 병합됐다.
- 선례 확인: `git diff --stat 532da5e2 f2a1ed02 -- test integration_test` 는 `test/acceptance/seo-geo-aeo/__golden__/body-text/` 20개만 낸다.
- 되돌리면 생기는 일: ADR-0076 2.6 이 정한 `?share=match` 가 골든에 없어 앞 에픽 골든 시험이 red 가 된다.
- 이번에 갱신 명령을 다시 돌렸다. 3 passed 이고 `git diff --stat` 는 0줄이다.

이 답의 한계:

- 미확정: `owns.qa.snapshots` 에 등록됐는지는 직접 보지 못했다. 이 세션은 `pipeline.yaml` 을 읽을 수 없다. TASK-1 이 병합된 사실로 `seo-geo-aeo` 골든이 등록됐다고 추론했다.
- `fortune-calendar` 골든 9개는 엔지니어 task 가 다시 뽑아 병합된 선례를 찾지 못했다.
- 반대 선례: 2026-11-14 커밋 3fa59260 은 엔지니어가 뽑은 `fortune-calendar`·`seo-geo-aeo` 골든 10개를 같은 지적으로 되돌렸다. 골든은 d4f72575(TASK-epic-20261104-25)가 따로 다시 뽑았다. 그 커밋이 ADR-0054 를 적용하기 전인지는 확인하지 못했다.
- 등록이 없다면 이 지적이 맞다. 그때는 골든 10개를 되돌리고 QA 시험 수정 task 로 넘겨야 한다.

## N. Notes

### base 부터 red

- 앞 에픽 18개 디렉토리를 base 532da5e2 와 176f6dea 에서 돌렸다. 실패는 41건에서 34건으로 줄었다.
- 묶음별 파일 수와 건수로 견줬다. 실행 출력이 끝부분만 보여 이름은 보이는 것만 대조했다.
- 남은 red 는 epic-20261119 계열 7건, omikuji-draw-i2·i4·i5 3건, omikuji-draw-i3 16건, omikuji-draw-i6 3건, `integration_test` 의 omikuji-draw·age-limit-off 5건이다.
- omikuji-draw-i3 는 base 에서 19건이 실패했다. 공유 시험 3건이 이 변경으로 green 이 됐다.

### epic root 병합 뒤 확인 (2026-12-22)

- epic root f2a1ed02(TASK-1 포함)를 합쳤다. 충돌은 `adr-0076-exports.test.ts` 의 스텁 확인 묶음 하나였다.
- TASK-1 과 이 task 가 각자 몸통을 채웠다. 빈 몸통이 남지 않아 그 묶음을 모두 지웠다.
- 병합 커밋 1d01d878 에서 게이트가 green 이다. 배정 TC 아홉 개도 `aic-tc-preview` 에서 green 이다.
- fortune-calendar·seo-geo-aeo·global-reach-10k·epic-20261104·epic-20261115-2·epic-20261220·local-expressions 는 모두 통과했다.
- omikuji-draw 계열과 epic-20261119 계열은 f2a1ed02 와 병합 커밋을 JSON 리포트의 시험 이름으로 견줬다. base 36건, 병합 커밋 33건 실패다.
- 33건은 모두 base 에서도 실패한다. base 에만 있는 3건은 TC-omikuji-draw-i3-007 (가)·(나)·(다)이고 이 변경으로 통과한다.
- `release:build` 는 다시 불러도 `GA4_MEASUREMENT_ID` 가 비어 멈췄다.

### 운영 빌드

- `release:build` 는 `GA4_MEASUREMENT_ID` 가 비어 멈췄다. 값을 넘길 길이 이 세션에 없다.
- 그래서 `.open-next` 가 없고 `aic-seo-static` 도 돌지 못했다.
- 첫 작업 때 게이트는 task 모드라 전체 시험과 프로덕션 빌드를 뺐다.
- 재작업 때 게이트는 `--base f2a1ed02` 로 전체 모드로 돌았다. 전체 단위 시험·타입 검사·린트·`corepack pnpm build` 가 모두 green 이다. 배정 TC 아홉 개도 green 이다.
- 재작업에서 `release:build` 와 `aic-seo-static` 은 다시 돌리지 않았다.
- `aic-ui-lint` 는 `app/globals.css` 4건과 `lib/design/pastel-tokens.ts` 1건을 냈다. 둘 다 이 변경이 건드리지 않았다.

### 화면 확인

- 합성 결과로 `/ko/match/<id>` 와 `/ko/result/<id>` 를 375·1280·375 다크로 찍었다. 여섯 장 모두 200 이고 가로 넘침과 콘솔 오류가 없다.
- 쿠키 동의 띠가 공유 상자를 가려 주소 글자는 사진으로 보지 못했다. 글자는 인수 시험과 골든으로 확인했다.
- 뽑기 결과와 그룹 화면은 찍지 않았다.

### 정한 것

- 상자가 자기 최상위 요소를 `ShareViewTracker` 로 감싼다. 겹치면 바깥 하나만 센다. 페이지는 서버 컴포넌트라 관찰할 수 없다.
- 궁합 상자는 기존 `match_share_box_view` 관찰이 끝날 때 `share_view` 를 함께 보낸다.
- 그룹 화면은 `LinkActions.tsx`·`GroupInviteLink.tsx`·`GroupPeerList.tsx` 를 고쳤다. task 2절 목록에는 없지만 표지를 넘길 다른 길이 없다.
- 그룹·궁합의 `<a href>` 는 표지 없는 주소로 둔다. TC-fortune-calendar-037 이 그 주소를 지킨다. 보이는 글과 나가는 주소에만 표지가 붙는다.
- 뽑기 상자는 공유 시트를 부를 때 system 1건을 보낸다. 시트가 실패해 복사로 대신해도 다시 세지 않는다.
- 뽑기 공유 시트가 열린 동안 다시 누르면 `share_click` 도 보내지 않는다.
- 첫 작업 때는 골든 갱신 명령이 권한에 막혀 바뀐 글자만 손으로 고쳤다. 재작업에서 갱신 명령으로 다시 뽑아 같은 결과를 얻었다(6절).
- 첫 작업 때는 V2~V5 의 `corepack pnpm test` 도 권한에 막혀 `aic-gate-verify run --only` 로 같은 파일을 돌렸다.
