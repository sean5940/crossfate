/**
 * 앞단의 판 하나에 함께 묶이는 값이다. 켜고 끄기, 저장본 목록, 열쇠가 한 판에 있어 따로 어긋나지 않는다.
 * 저장본을 뜨는 도구(`scripts/front/`)가 만들고 앞단은 읽기만 한다.
 */

/** 저장본 하나와 그것을 낼 수 있는 때다. `from` 은 들고 `until` 은 들지 않는다(밀리초). */
export interface SnapshotPart {
  from: number;
  until: number;
  /** 저장본 파일 이름에서 `/_snap/` 과 `.snap` 을 뺀 것이다. 본문의 해시다. */
  file: string;
  /** 모양을 글 안에 넣은 사본이다. 사람이 여는 브라우저에만 준다. 없으면 null 이다. */
  styled: string | null;
  /** `headers` 의 몇 번째 묶음을 붙이는지다. */
  headers: number;
}

export interface FrontTable {
  state: "off" | "on";
  /** 저장본을 뜬 뒤쪽 빌드 번호다. */
  build: string;
  /** 뒤의 `/api/snap-key` 가 내야 하는 열쇠다. 다르면 저장본을 멈춘다. */
  key: string;
  /** 이 시각(밀리초)부터 저장본을 내지 않는다. */
  expiresAt: number;
  /** 저장본을 내는 호스트다. 글자까지 같아야 한다. */
  hosts: readonly string[];
  /** 언어 판정에 쓰는 뒤쪽 스위치다. 비밀값은 넣지 않는다. */
  switches: { ENABLED_LOCALES?: string; GLOBAL_LAUNCH?: string; GLOBAL_SALES?: string };
  headers: readonly (readonly (readonly [name: string, value: string])[])[];
  /** 이레 내내 같은 화면은 한 벌, 날마다 바뀌는 화면은 날마다 한 벌이다. */
  pages: Readonly<Record<string, readonly SnapshotPart[]>>;
}

export const OFF_TABLE: FrontTable = {
  state: "off",
  build: "",
  key: "",
  expiresAt: 0,
  hosts: [],
  switches: {},
  headers: [],
  pages: {},
};

export function partAt(parts: readonly SnapshotPart[], nowMs: number): SnapshotPart | null {
  return parts.find((part) => part.from <= nowMs && nowMs < part.until) ?? null;
}

export const SNAPSHOT_DIR = "/_snap/";

export function snapshotAssetPath(file: string): string {
  return `${SNAPSHOT_DIR}${file}.snap`;
}
