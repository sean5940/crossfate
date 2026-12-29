/**
 * 삼재 단계 표다. 브라우저의 입력 도구도 부르므로 음력 표나 절기 표를 가져오지 않는다.
 */

/** 삼재가 아니면 `none`, 드는 해 `deul`, 묵는 해 `nul`, 나가는 해 `nal`. */
export type SamjaeStage = "none" | "deul" | "nul" | "nal";

/** 삼합 무리마다 삼재가 드는 해의 지지. 묵는 해와 나가는 해가 바로 뒤를 잇는다. */
const SAMJAE_GROUPS: readonly { ddi: readonly number[]; deul: number }[] = [
  { ddi: [8, 0, 4], deul: 2 }, // 신자진 띠: 인묘진 해
  { ddi: [5, 9, 1], deul: 11 }, // 사유축 띠: 해자축 해
  { ddi: [2, 6, 10], deul: 8 }, // 인오술 띠: 신유술 해
  { ddi: [11, 3, 7], deul: 5 }, // 해묘미 띠: 사오미 해
];

const BRANCH_INDEXES = Array.from({ length: 12 }, (_, branch) => branch);
const STAGES: readonly SamjaeStage[] = ["deul", "nul", "nal"];

/** `[띠 지지][해 지지]` 로 찾는 삼재 단계. */
export const SAMJAE_TABLE: Readonly<Record<number, Readonly<Record<number, SamjaeStage>>>> = Object.fromEntries(
  SAMJAE_GROUPS.flatMap(({ ddi, deul }) =>
    ddi.map((branch) => [
      branch,
      Object.fromEntries(BRANCH_INDEXES.map((year) => [year, STAGES[(year - deul + 12) % 12] ?? "none"])),
    ]),
  ),
);

/** 띠와 보려는 해의 지지로 삼재 단계를 찾는다. */
export function samjaeStage(ddiBranch: number, yearBranch: number): SamjaeStage {
  return SAMJAE_TABLE[ddiBranch]?.[yearBranch] ?? "none";
}
