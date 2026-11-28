# TASK-1 설계 사본 (ADR-0054 7절 CIC-0002)

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-1 이 따르는 ADR 절의 사본이다. 인용 줄(`> `)은 원문 그대로다. TC-004·009 원문은 `context/TASK-0d.md` 2절이다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0054-fortune-first-order-two-column.md | 8bb53b1fafcaea8aa0849dce6200638466105bd7 |
| epics/result-expectation-gap-2/test-plan.md | 022665cb17063ea8f8393480c5e6fe7b128140ce |

## 1. ADR-0054 7절 CIC-0002 (원문)

> - CIC-0002 인수 테스트(job `.github/workflows/ci.yml#cic-0002-acceptance`, job name `CIC-0002 acceptance`)
>   - 필수 여부: 비필수. job id 와 이름에 acceptance 가 들어 `ci_required.py` 의 `ACCEPTANCE_RE` 가 필수 체크에서 뺀다.
>   - 명령(이 순서로 한 job 에서):
>     1. `corepack pnpm install --frozen-lockfile --prefer-offline`
>     2. `corepack pnpm --filter @crossfate/web exec playwright install --with-deps chromium`(이 증분이 더하는 단계)
>     3. `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`
>     4. 업로드 단계 `actions/upload-artifact@v4`(`if: always()`, `name: ultra-acceptance-report`, `path: acceptance-report.json`, `if-no-files-found: warn`)
>   - 이 증분이 바꾸는 한 줄: 2 를 더한다. Playwright 는 이미 개발 의존성이다(ADR-0029 2.10, ADR-0051 판단 (5)). 폭·위치를 단언하는 TC(AC-001 의 폭 375·1280 위쪽 끝, AC-004)가 `measureResultLayoutForTest` 로 실제 브라우저를 띄우기 때문이다. 컨테이너·`fetch-depth`·명령 3·리포트 단계는 바꾸지 않는다(design-infra-10).
>   - 로컬 게이트와 차이: 로컬 게이트에는 이 job 이 없다(인수 테스트는 S4b 동안 red 일 수 있다, ADR-0009 2.2·2.3). 브라우저 받기·리포터 인자·업로드·컨테이너는 CI 에만 있다.
>   - 이 증분에서 덮는 것: 테스트 계획의 자동 TC(AC-001~007)는 모두 경로에 `test/acceptance` 나 `integration_test/acceptance` 가 드는 곳에 두어 3 이 다 돌린다(design-engineer-07). 브라우저 TC 는 3 안에서 같이 돌고 리포트도 같은 파일에 든다.
> - 이 증분이 지킬 전제:
>   - 시험은 운영 GA4·운영 D1·외부 결제 대행을 쓰지 않는다. 브라우저·컨테이너 이미지 받기만 네트워크를 쓴다.
>   - `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 두 job 환경에 넣지 않는다. 영어 판 문맥은 시험 안에서 `vi.mock` 으로 켠다(ADR-0016 「기존 인수 시험 맞추기」).
> - 운영 항목: 실행 환경은 ADR-0003 7절 job 그대로이고 CIC-0002 는 ADR-0053 의 컨테이너 안이다. 실패는 PR 체크 결과로 보고 task 검증이 원장 ci 칸에 남긴다. workflow 한 줄 변경은 그 커밋을 revert 하면 ADR-0053 판으로 돌아간다. 배포 롤백은 2.7(ADR-0043 실행기의 감시·코드 되돌림)이고 CI 와 무관하다.

## 2. S4a 가 Source 에서 본 것 (2026-11-28, main 판 `.github/workflows/ci.yml`)

- CIC-0002 단계는 `actions/checkout@v5`(`persist-credentials: false`) → `actions/setup-node@v5` → `corepack enable` → `install` → `acceptance test` → `upload acceptance report` 순서다.
- `container`·`fetch-depth` 줄이 없다. 업로드 단계의 `if-no-files-found` 는 `ignore` 다(ADR 원문은 `warn`). ADR 은 「리포트 단계는 바꾸지 않는다」 고 적었으므로 이 task 는 그 값을 고치지 않는다.
- 더할 단계 자리: `install` 단계 바로 뒤, `acceptance test` 단계 바로 앞이다.
- playwright 는 루트 `package.json` 의 개발 의존성이고 `apps/web/package.json` 에는 없다. ADR 명령 2 의 `--filter @crossfate/web exec` 꼴이 그 바이너리를 찾는지는 TASK-0a 확인 13 이 `impl/TASK-0a.md` 에 적는다.
