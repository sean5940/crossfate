/**
 * 배포 실행기(`runRelease`)가 여러 모듈에서 함께 쓰는 타입과 한국어 표지다 (ADR-0043 6절).
 *
 * 운영자가 Node 로 직접 읽는 파일이다. 상대 import 에는 `.ts` 확장자를 붙이고 `@/` 별칭·`enum`·
 * 매개변수 속성을 쓰지 않는다. 지워도 남는 문법만 쓴다. 운영 번들에 들지 않는다.
 */

export type ReleaseStage = "preview" | "production";

export type ReleaseStep =
  | "doctor"
  | "build"
  | "preview_deploy"
  | "preview_smoke"
  | "rewind_point"
  | "migrate"
  | "promote"
  | "watch"
  | "rollback"
  | "candidate_upload"
  | "production_read"
  | "expect_check";

export const RELEASE_STEP_LABELS_KO: Record<ReleaseStep, string> = {
  doctor: "사전 점검",
  build: "빌드",
  preview_deploy: "미리보기 배포",
  preview_smoke: "미리보기 스모크",
  rewind_point: "되감기 지점 기록",
  migrate: "이관 적용",
  promote: "운영 반영",
  watch: "운영 감시",
  rollback: "코드 되돌림",
  candidate_upload: "트래픽 없는 운영 버전 올리기",
  production_read: "운영 판과 남은 이관 읽기",
  expect_check: "승인 값 대조",
};

export type ReleaseOutcome = "live" | "halted" | "self_rollback" | "rollback_failed";

export const RELEASE_OUTCOME_LABELS_KO: Record<ReleaseOutcome, string> = {
  live: "운영 반영 끝",
  halted: "중간 멈춤",
  self_rollback: "스스로 되돌림",
  rollback_failed: "되돌림 실패",
};

export interface ReleaseConfig {
  productionOrigin: string;
  previewOrigin: string;
  previewEnv: string;
  /** 운영 Worker 이름(`wrangler.jsonc` 의 `name`). 버전 미리보기 설정을 읽을 때 쓴다. */
  productionWorker: string;
  d1: { production: string; preview: string };
  /** 운영이 써야 하는 GA4 측정 ID. 빌드 값과 다르면 배포를 멈춘다. */
  measurementId?: string;
  /** 앞단(`front/`)을 배포 차례에 넣을지다. 없거나 꺼져 있으면 앞단 일을 모두 건너뛴다. */
  front?: {
    enabled: boolean;
    /** 넘기기만 하는 앞단 판의 id 다. 끌 때 이 판으로 바꾼다. */
    offVersion: string;
    /** `front/routes.json` 에서 존에 실제로 붙인 단계다. 켠 뒤에는 이 길만 확인한다. */
    attachedSteps: string[];
  };
}

/** `commit` 은 버전 꼬리표의 병합 커밋 sha 다. 꼬리표가 없으면 null 이다. */
export interface DeploymentInfo {
  versionId: string;
  commit: string | null;
}

/** 바깥 세계(wrangler)로 가는 포트다. 되감기 메서드가 없다(ADR-0043 2.5). */
export interface ReleaseTarget {
  /** wrangler 로그인 상태. throw 하지 않는다. */
  whoami(): Promise<boolean>;
  /** 미리보기 Worker 에 올린다. 운영에 닿지 않는다. */
  deployPreview(commit: string): Promise<{ versionId: string; url: string }>;
  /** 아직 적용하지 않은 이관 파일 이름이다. 번호가 작은 것부터 담는다. */
  listPendingMigrations(stage: ReleaseStage): Promise<string[]>;
  /** 아직 적용하지 않은 이관을 번호가 작은 것부터 적용한다. 실패하면 거기서 멈춘다. throw 하지 않는다. */
  applyMigrations(stage: ReleaseStage): Promise<{ ok: boolean; error: string | null }>;
  /** 운영 D1 의 Time Travel 북마크. 읽지 못하면 throw 한다. */
  recordRewindPoint(): Promise<string>;
  /** 운영 활성 배포. */
  activeDeployment(): Promise<DeploymentInfo>;
  /** 빌드 산출물을 운영 Worker 에 올리고 활성으로 한다. */
  promote(commit: string): Promise<DeploymentInfo>;
  /**
   * 그 버전을 운영 활성으로 한다(코드만). 실패하면 throw 한다.
   * `rollback` 은 앞 판으로 되돌릴 때만 준다. 비밀값이 바뀌어 거절되면 `wrangler rollback` 으로 한 번 더 한다.
   * 승인받은 후보를 낼 때는 주지 않는다. 승인 뒤에 비밀값이 바뀌었으면 멈춰야 한다.
   */
  activate(versionId: string, options?: { rollback: boolean }): Promise<void>;
  /**
   * 빌드 산출물을 운영 Worker 에 트래픽 없는 버전으로 올린다(꼬리표 커밋). 운영 트래픽·cron·routes 를
   * 바꾸지 않는다. 버전 id 를 읽지 못하면 throw 한다.
   */
  uploadCandidate(commit: string): Promise<{ versionId: string }>;
  /** 운영 Worker 의 버전 미리보기 주소가 켜져 있는가. 읽지 못하면 throw 한다. */
  previewUrlsEnabled(): Promise<boolean>;
}
