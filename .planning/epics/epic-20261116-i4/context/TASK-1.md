<!-- 워커용 설계 사본. 정본은 아래 원본이고 이 파일은 S4a 가 옮긴 것이다 -->
# TASK-1 설계 사본 (ADR-0053 2.4·7절, TC-003)

## 1. 원본

| 원본(Product) | git_blob |
|---|---|
| `decisions/adr/0053-close-i3-carryover-and-ship.md` | 68394f1fe0940570124877f0c7b5a9e320207e53 |
| `epics/epic-20261116-i4/test-plan.md` | 2acec075a6769b94fe77149907db7833c1014f62 |

2.4 원문은 `context/TASK-0a.md` 2절 「2.4」 다. S3 재개 판이 2.4 이미지 줄에 더한 원문:

> - digest 는 다중 플랫폼 목록이 아니라 linux/arm64 플랫폼 manifest 의 digest 다. TASK-0a(PR #888)가 arm64 이미지에서 뽑았고 amd64 에뮬레이션에서는 esbuild 가 죽어 인수 시험을 돌리지 못했다. CI 는 하네스 로컬(Apple Silicon, arm64)에서 돌므로(integrations 2절 GitHub 줄) CIC-0002 컨테이너도 같은 arm64 manifest 에서 돌고 기준 파일 `arch` 가 `arm64` 다. amd64 러너로 옮기면 기준을 그 러너 이미지에서 다시 뽑아야 하고 이 ADR 을 고친다.

TASK-0a 가 고른 값(`impl/TASK-0a.md` 확인 5): `node:22.23.4-bookworm@sha256:386131d80f111363058fd205ddde9f534fd824ae056aef18f32268433a211c9f`(linux/arm64/v8). 정본은 기준 파일 `apps/web/test-support/__fixtures__/share-image-baseline.json` 의 `image` 칸이다. 이 사본 값과 다르면 기준 파일을 따른다.

TC-003 원문(테스트 계획 2절 그대로):

### TC-epic-20261116-i4-003 공유 그림 기준 해시 파일이 CI 인수 job 과 같은 digest 고정 Linux 이미지에서 뽑힌 환경을 적고 그 이미지에서 해시가 같으며 다시 뽑으면 파일과 바이트까지 같다
verifies: AC-epic-20261116-i4-003; oracle: golden

- 전제: `baseline = readShareImageBaseline()`. 이 시험은 `corepack pnpm --filter @crossfate/web test:share-image:linux` 래퍼(같은 이미지에서 `docker run`, `SHARE_IMAGE_BASELINE_IMAGE` 를 넘김)나 CIC-0002 job 컨테이너 안에서 돈다. 머리 단언:
  - `baseline.image.name` 이 비어 있지 않고 `baseline.image.digest` 가 `sha256:` 뒤 64자 16진수다. `baseline.nodeVersion === PINNED_NODE_VERSION`(`'22.23.4'`)이고 `baseline.os`·`baseline.platform`·`baseline.arch` 가 비어 있지 않으며 `baseline.platform === 'linux'`·`baseline.arch === 'arm64'` 다(ADR-0053 2.4 의 linux/arm64 manifest. 러너를 바꾸면 ADR 과 함께 고친다).
  - `baseline.hashes` 의 견본 id 가 F 의 결과 공유 그림과 `SUBTYPE_REGRESSION_PAIRS` 의 궁합 공유 그림을 모두 담고 값이 64자 소문자 16진수다.
  - 파일 바이트가 키 정렬·2칸 들여쓰기·끝 개행 꼴이다(`JSON.stringify(sortKeys(parsed), null, 2) + '\n'` 과 같다).
- 동작: (가) `.github/workflows/ci.yml` 의 job `cic-0002-acceptance` 블록 글에서 `container` 의 `image` 값과 job `env` 의 `SHARE_IMAGE_BASELINE_IMAGE` 값을 읽는다(YAML 을 파싱하지 않고 그 job 블록을 훑는다). (나) `currentShareImageEnv()` 와 `shareImageEnvMatches(baseline, env)` 를 부른다. (다) 결과·궁합 공유 그림 응답 바이트 sha256 을 지금 판에서 만든다. (라) `dumpShareImageBaseline()` 을 불러 직렬화 문자열을 얻는다.
- 관측 결과:
  - (가) 두 값이 모두 `<baseline.image.name>@<baseline.image.digest>` 와 같다.
  - (나) `env.image` 가 그 값이고 `shareImageEnvMatches` 가 참이다. 거짓이면 해시를 건너뛰지 않고 「기준 환경 밖: 실행기 image=<값>, platform=<값>, node=<값>. test:share-image:linux 래퍼나 CIC-0002 컨테이너에서 돌릴 것」 을 이유로 실패한다(N절 「TC-003 과 ADR 2.4 의 건너뛰기」).
  - (다) 견본마다 해시가 `baseline.hashes` 와 같고 실패 0건이다.
  - (라) 문자열이 기준 파일 바이트와 같다(`Buffer.compare` 0).
  - 실패 메시지에 기준 파일의 이미지·판·OS, 실행기 값, 어긋난 견본 id 를 싣는다.

## 2. ADR-0053 7절 CIC-0002 원문

> - CIC-0002 인수 테스트(job `.github/workflows/ci.yml#cic-0002-acceptance`, job name `CIC-0002 acceptance`)
>   - 필수 여부: 비필수. job id 와 이름에 acceptance 가 들어 `ci_required.py` 의 `ACCEPTANCE_RE` 가 필수 체크에서 뺀다.
>   - 명령(이 순서로 한 job 에서):
>     1. `corepack pnpm install --frozen-lockfile --prefer-offline`
>     2. `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`
>     3. 업로드 단계 `actions/upload-artifact@v4`(`if: always()`, `name: ultra-acceptance-report`, `path: acceptance-report.json`, `if-no-files-found: warn`)
>   - 이 증분이 바꾸는 두 줄: (가) job 에 `container: image: node:22.23.4-bookworm@sha256:<TASK-0a 가 적는 digest>` 와 job `env` 의 `SHARE_IMAGE_BASELINE_IMAGE` 에 같은 값을 둔다(2.4). 시크릿이 아니고 공개 이미지 이름이다. (나) `actions/checkout` 에 `fetch-depth: 0` 을 둔다(2.5 의 B 대조). 명령·job id·이름·필수 여부·리포트 단계는 바꾸지 않는다(design-infra-10).
>   - 로컬 게이트와 차이: 로컬 게이트에는 이 job 이 없다. 리포터 인자·업로드·컨테이너는 CI 에만 있다. 하네스가 인수 시험을 로컬에서 돌릴 때 공유 그림 해시 TC 는 2.4 의 래퍼로 같은 이미지에서 돈다.
> - 이 증분이 지킬 전제:
>   - 시험은 네트워크·운영 GA4·운영 D1 을 쓰지 않는다. 컨테이너 이미지 받기만 예외다.
>   - `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 두 job 환경에 넣지 않는다. CI 를 green 으로 만들려고 키나 자리값을 넣지 않는다.
> - 운영 항목: workflow 두 줄 변경은 그 커밋을 revert 하면 ADR-0003 판으로 돌아간다.

## 3. B 의 지금 모양(S4a 가 Source 에서 읽은 값)

- `.github/workflows/ci.yml` 61~95행이 job `cic-0002-acceptance` 다. `runs-on: ${{ vars.CI_RUNNER || 'ubuntu-latest' }}`, `env` 에 `COREPACK_ENABLE_DOWNLOAD_PROMPT: "0"` 하나, `actions/checkout@v5`(`persist-credentials: false`), `actions/setup-node@v5`(`node-version-file: .nvmrc`), `corepack enable`, install, acceptance test, upload 순서다.
- 업로드 단계는 지금 `if-no-files-found: ignore` 다. ADR 7절은 `warn` 이라 적었으나 이 증분은 리포트 단계를 바꾸지 않는다. 그대로 둔다.
- 컨테이너 안에서도 `actions/setup-node`·`corepack enable` 단계는 그대로 둔다. 이미지의 Node 판이 `.nvmrc` 와 같다(22.23.4).
