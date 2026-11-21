/**
 * 성별을 고르지 않고 만든 결과에 성별을 더하는 흐름의 판정.
 *
 * 구획을 보일지 정하는 판정과 서버 동작의 핵심을 Next 런타임 밖으로 뺐다.
 * 소유 쿠키(`next/headers`)와 저장소는 인자로 받아서 테스트가 둘 다 가짜로 넣는다.
 */

import type { BirthInput } from "@crossfate/engines";

import type { SmokeMarker } from "../server/smoke-marker/marker";

import type { StoredReading } from "./db/types";
import { parseGender } from "./parse";

export type GenderPickView = "paywall" | "pick" | "none";

/**
 * 결과 화면에서 결제 구획을 그릴지, 성별 고르기 구획을 그릴지, 아무것도 안 그릴지 정한다.
 *
 * 상세 리포트가 있으면 지금처럼 결제 구획이다. 리포트가 없는데 성별이 있는 어긋난 상태는
 * 성별을 다시 받아도 결제 구획이 안 나오는 새 결과만 만들므로 아무것도 그리지 않는다.
 * 성별이 없을 때만 결과를 만든 브라우저에 성별 고르기 구획을 보인다.
 */
export function genderPickView(s: {
  hasLuckReport: boolean;
  hasGender: boolean;
  owner: boolean;
}): GenderPickView {
  if (s.hasLuckReport) return "paywall";
  if (s.hasGender) return "none";
  return s.owner ? "pick" : "none";
}

/** 성별 고르기 폼에서 결과 아이디와 성별만 읽는다. 다른 칸이 끼어 와도 읽지 않는다. */
export function readPickRequest(formData: FormData): { readingId: string; gender: string } {
  return {
    readingId: String(formData.get("readingId") ?? "").trim(),
    gender: String(formData.get("gender") ?? ""),
  };
}

export interface GenderPickDeps {
  isOwner(id: string): Promise<boolean>;
  getReading(id: string): Promise<StoredReading | null>;
  saveReading(input: BirthInput, nickname?: string, marker?: SmokeMarker | null): Promise<StoredReading>;
  grantOwnership(id: string): Promise<void>;
}

export type AddGenderResult =
  | { ok: true; id: string; created: boolean }
  | { ok: false; code: "not_owner" | "bad_gender" | "not_found" };

/**
 * 저장된 입력에 성별만 더한 새 결과를 만든다.
 *
 * 소유자 검사가 맨 앞이다. 소유자가 아니면 저장소를 한 번도 부르지 않아서 결과가 있는지도
 * 알려 주지 않는다. 옛 결과는 지우거나 고치지 않는다.
 */
export async function addGenderReading(
  request: { readingId: string; gender: string },
  deps: GenderPickDeps,
  marker: SmokeMarker | null = null,
): Promise<AddGenderResult> {
  if (!request.readingId || !(await deps.isOwner(request.readingId))) {
    return { ok: false, code: "not_owner" };
  }

  const gender = parseGender(request.gender);
  if (gender === undefined) return { ok: false, code: "bad_gender" };

  const stored = await deps.getReading(request.readingId);
  if (!stored) return { ok: false, code: "not_found" };

  if (stored.input.gender !== undefined) {
    return { ok: true, id: stored.id, created: false };
  }

  const created = await deps.saveReading({ ...stored.input, gender }, stored.nickname, marker);
  await deps.grantOwnership(created.id);
  return { ok: true, id: created.id, created: true };
}
