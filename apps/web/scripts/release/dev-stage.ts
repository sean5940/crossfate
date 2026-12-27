/**
 * 실행기 개발 단계 (`release:dev`, 계약 `release-stages/v1`). 운영 승인 앞까지만 한다.
 *
 * 차례: 사전 점검 → 빌드 한 번 → 미리보기 D1 이관 → 미리보기 배포(꼬리표 커밋) → 미리보기 스모크 →
 * 같은 산출물을 운영 Worker 에 트래픽 없는 버전으로 올리기(꼬리표 커밋) → 운영 활성 판 읽기 →
 * 운영 D1 에 아직 적용하지 않은 이관 목록 읽기.
 * 운영 트래픽·운영 D1·운영 cron·routes 를 바꾸지 않는다. 운영 쪽은 읽기와 트래픽 없는 버전 올리기뿐이다.
 * 종료 코드는 0 끝, 1 중간 멈춤, 2 사전 점검 실패다. throw 하지 않는다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다. 상대 import 에 `.ts` 확장자를 붙이고 지워도 남는 문법만 쓴다.
 */

import { checkDeployCredentials, formatDoctor } from "./doctor.ts";
import { evaluateSmoke, SMOKE_CHECK_LABELS_KO } from "./preview-smoke.ts";
import { redactSecrets } from "./redact.ts";
import { measurementIdMismatch } from "./measurement-id-check.ts";
import { readEnvProduction, REQUIRED_BUILD_ENV, type ReleaseDeps } from "./run.ts";
import {
  errorText,
  redactRecord,
  STAGES_CONTRACT,
  type DevStageInput,
  type DevStageRecord,
  type DevStageResult,
} from "./stages.ts";
import { RELEASE_STEP_LABELS_KO, type ReleaseStep } from "./types.ts";

/** 운영 Worker 의 버전 미리보기 주소가 켜진 채면 트래픽 없는 후보가 승인 전에 운영 D1 에 닿을 수 있다. */
export const PREVIEW_URLS_ON_REASON =
  "운영 Worker 의 버전 미리보기 주소(Preview URLs)가 켜져 있다. 트래픽 없는 후보가 승인 전에 운영 D1 에 닿을 수 있어 올리지 않는다. Cloudflare 대시보드의 운영 Worker 설정에서 Preview URLs 를 끈 뒤 다시 돈다";

interface Failure {
  step: ReleaseStep;
  reason: string;
  check: string | null;
}

/** 차례를 멈추는 표지다. 단계와 사유를 싣고 throw 로 던진다. */
interface Halt {
  halt: true;
  failure: Failure;
  code: 1 | 2;
}

function halt(step: ReleaseStep, reason: string, code: 1 | 2 = 1, check: string | null = null): Halt {
  return { halt: true, failure: { step, reason, check }, code };
}

function isHalt(value: unknown): value is Halt {
  return typeof value === "object" && value !== null && (value as { halt?: unknown }).halt === true;
}

export async function runDevStage(input: DevStageInput, deps: ReleaseDeps): Promise<DevStageResult> {
  const { target } = deps;
  const secure = (text: string): string => redactSecrets(text, deps.env);
  const record: DevStageRecord = {
    contract: STAGES_CONTRACT,
    stage: "dev",
    commit: input.commit,
    preview: null,
    candidate: null,
    active: null,
    pendingMigrations: null,
    productionOrigin: deps.config.productionOrigin,
    report: [],
  };
  let failure: Failure | null = null;
  let exitCode: DevStageResult["exitCode"] = 1;
  let current: ReleaseStep = "doctor";
  let frontProblem: string | null = null;

  try {
    // 1 사전 점검. 자격과 운영 Worker 의 버전 미리보기 주소가 꺼져 있는지 본다(아무것도 올리기 전에).
    const doctor = await checkDeployCredentials(deps.env, { whoami: () => target.whoami(), configAccountId: deps.configAccountId });
    if (!doctor.ok) {
      for (const line of formatDoctor(doctor)) deps.log(secure(line));
      throw halt("doctor", `빠진 항목: ${doctor.missing.join(", ")}`, 2);
    }
    let previews: boolean;
    try {
      previews = await target.previewUrlsEnabled();
    } catch (error) {
      throw halt("doctor", `운영 Worker 의 버전 미리보기 설정을 읽지 못했다: ${errorText(error)}`, 2);
    }
    if (previews) throw halt("doctor", PREVIEW_URLS_ON_REASON, 2);

    // 2 빌드 한 번. 미리보기와 트래픽 없는 운영 버전이 같은 산출물을 쓴다.
    current = "build";
    const set = Object.fromEntries(Object.entries(deps.env).filter(([, value]) => value !== undefined && value !== ""));
    const buildEnv: Readonly<Record<string, string | undefined>> = { ...readEnvProduction(), ...set };
    const missing = REQUIRED_BUILD_ENV.filter((name) => (buildEnv[name] ?? "") === "");
    if (missing.length > 0) throw halt("build", `빌드 값이 비었다: ${missing.join(", ")}`);
    const mismatch = measurementIdMismatch(buildEnv, deps.config.measurementId);
    if (mismatch !== null) throw halt("build", mismatch);
    await deps.build();

    // 3 미리보기 D1 이관과 미리보기 배포
    current = "preview_deploy";
    const waiting = await target.listPendingMigrations("preview");
    if (waiting.length > 0) {
      const applied = await target.applyMigrations("preview");
      if (!applied.ok) throw halt("preview_deploy", applied.error ?? "미리보기 이관 적용이 실패했다");
    }
    const preview = await target.deployPreview(input.commit);
    if (preview.versionId === "") throw halt("preview_deploy", "미리보기 버전 id 를 읽지 못했다");
    record.preview = { url: preview.url || deps.config.previewOrigin, versionId: preview.versionId };

    // 4 미리보기 스모크
    current = "preview_smoke";
    const failedCheck = evaluateSmoke(await deps.smoke.observe(record.preview.url)).find((check) => !check.ok);
    if (failedCheck) throw halt("preview_smoke", failedCheck.detail, 1, SMOKE_CHECK_LABELS_KO[failedCheck.id]);

    // 5 트래픽 없는 운영 버전
    current = "candidate_upload";
    const candidate = await target.uploadCandidate(input.commit);
    if (candidate.versionId === "") throw halt("candidate_upload", "트래픽 없는 운영 버전 id 를 읽지 못했다");
    record.candidate = { versionId: candidate.versionId };

    // 6·7 운영 활성 판과 운영 D1 의 남은 이관 읽기
    current = "production_read";
    const active = await target.activeDeployment();
    record.active = { versionId: active.versionId, commit: active.commit };
    record.pendingMigrations = await target.listPendingMigrations("production");

    // 운영 단계는 빌드를 다시 하지 않으므로 같은 산출물로 저장본을 떠 둔다. 못 떠도 이 단계는 성공이다.
    if (deps.front) frontProblem = await deps.front.capture(input.commit);
    exitCode = 0;
  } catch (error) {
    if (isHalt(error)) {
      failure = error.failure;
      exitCode = error.code;
    } else {
      failure = { step: current, reason: errorText(error), check: null };
      exitCode = 1;
    }
  }

  record.report = renderDevReport(record, failure);
  if (frontProblem !== null) record.report.push(`- 앞단 저장본: ${frontProblem}`);
  const safe = redactRecord(record, secure);
  for (const line of safe.report) deps.log(line);
  return { exitCode, record: safe };
}

const NONE = "없음";

function renderDevReport(record: DevStageRecord, failure: Failure | null): string[] {
  const line = (label: string, value: string): string => `- ${label}: ${value}`;
  const pending = record.pendingMigrations;
  const lines = [
    line("커밋", record.commit),
    line("미리보기 주소", record.preview?.url ?? NONE),
    line("미리보기 버전", record.preview?.versionId ?? NONE),
    line("트래픽 없는 운영 버전(후보)", record.candidate?.versionId ?? NONE),
    line("운영 활성 판", record.active === null ? NONE : `${record.active.versionId} 꼬리표 ${record.active.commit ?? NONE}`),
    line("운영 D1 남은 이관", pending === null ? "읽지 못했다" : pending.length === 0 ? NONE : pending.join(", ")),
    line("끝난 꼴", failure === null ? "개발 단계 끝" : failure.step === "doctor" ? "사전 점검 실패" : "중간 멈춤"),
  ];
  if (failure !== null) {
    lines.push(line("실패 단계", RELEASE_STEP_LABELS_KO[failure.step]));
    if (failure.check !== null) lines.push(line("실패한 확인", failure.check));
    lines.push(line("사유", failure.reason));
  }
  return lines;
}
