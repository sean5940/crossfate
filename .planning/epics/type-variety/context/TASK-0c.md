# TASK-0c 문맥 사본

- ADR-0079: `product/decisions/adr/0079-median-cuts-birth-cell.md`, git_blob `cb769b0b3b306751aeb715005553821f0004339f`(7절, N절 두 줄)

## 1. ADR-0079 7절 CI 체크 원문

이 에픽은 새 CI 체크를 만들지 않는다. ADR-0003 7절이 정의한 두 체크를 그대로 쓴다(ADR-0073 과 같은 방식). 두 체크의 `checks:` 줄은 ADR-0003 것이고 이 에픽 AC 를 잇지 않는다. 이 에픽 AC 일곱은 모두 테스트 계획의 TC 가 `verifies` 로 잇고 그 자동 TC 는 CIC-0002 에서 돈다. 이 에픽에 NFR 은 없다. workflow 에는 CIC-0002 의 artifact 올리기 한 단계만 더한다.

- CIC-0001 로컬 게이트(job `.github/workflows/ci.yml#cic-0001-local-gates`, job name `CIC-0001 local gates`)
- 필수 여부: 필수(머지를 막는다)
- 명령(로컬 게이트 `gates` 와 같은 순서·문자열):
  1. `corepack pnpm install --frozen-lockfile --prefer-offline`
  2. `corepack pnpm test --exclude '**/acceptance/**'`
  3. `corepack pnpm typecheck`
  4. `corepack pnpm --filter @crossfate/web lint`
  5. `corepack pnpm build`
- 테스트 명령은 인수 시험(`**/acceptance/**`)을 뺀다. 가르는 값·자기 칸·글 엮기의 단위 시험(`packages/**` 옆 시험, 금지 낱말·20자 겹침·글자 수)과 다시 뽑은 골든 시험은 이 체크 안에서 돈다. `dump-type-variety-base.test.ts` 는 이 명령에서 건너뛰어진다(2.7).
- 시크릿: 쓰지 않는다.

- CIC-0002 인수 테스트(job `.github/workflows/ci.yml#cic-0002-acceptance`, job name `CIC-0002 acceptance`)
- 필수 여부: 비필수(job id 에 acceptance 가 들어 필수 체크에서 빠진다)
- 명령: `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`
- 실패해도 리포트를 올린다: `actions/upload-artifact@v4`, `if: always()`, artifact 이름 `ultra-acceptance-report`, 파일 `acceptance-report.json`. 같은 job 이 영향 보고 `apps/web/test-results/type-variety-impact.json` 을 `if: always()` 로 artifact `type-variety-impact` 에 올린다(2.6, 운영자 확인 자료). 이 단계가 이 에픽이 workflow 에 더하는 유일한 줄이다.
- 이 에픽의 자동 TC 는 모두 `test/acceptance/type-variety/` 아래에 Vitest `it()` 로 둔다. 그래서 이 명령이 돌린다. 대상은 점검 표본 B 분포(32 유형·실효 유형 수·가장 큰 유형·영역 비율, 바꾸기 전 대비), 재생성 두 번 바이트 비교·`--check`·영향 보고·공개 주소 목록, 경계 표·입춘 띠 대조·두 번 부르기·자기 칸 뺀 유형 키, 4,392칸 이름·핵심 글·겹침·잇는 문장, 기준 문장·입춘 문장·금지 낱말, 개인 결과 페이지의 칸 글·구획·이벤트 매개변수, 공유 링크·두 프로세스 결정성이다. 바꾸기 전 덤프는 `fixtures/` 에 둔다. 시험은 ADR-0073 의 `blockNetwork()` 아래에서 돈다.
- 시크릿: 쓰지 않는다.

## 2. ADR-0079 N절에서 이 task 가 따르는 줄(원문)

- 로컬 게이트 맞춤: 필요 없다. 로컬 게이트 테스트 명령이 이미 `--exclude '**/acceptance/**'` 로 인수 시험을 뺀다. 저장소 루트에서 그대로 돌 게이트 명령은 7절 CIC-0001 의 다섯 줄이다.
- CI 체크 목록 출처: Source `ultra.config.json`(`/Users/green5940/Source/.sdlc/crossfate/.worktrees/epic-type-variety/ultra.config.json`)의 `gates` 다. 템플릿 값이 아니다.

## 3. 지금 workflow 의 모습

에픽 시작 커밋 `3454320c` 의 `cic-0002-acceptance` job 은 `upload acceptance report` 단계로 끝난다. `if: always()`, `actions/upload-artifact@v4`, `name: ultra-acceptance-report`, `path: acceptance-report.json`, `if-no-files-found: ignore`, `retention-days: 14` 다. 새 단계는 이 뒤에 같은 꼴로 둔다.
