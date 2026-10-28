/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-7 이 채운다.
import type { MetadataRoute } from "next";

export function privateDisallowPaths(env?: Readonly<Record<string, string | undefined>>): readonly string[] {
  return [];
}

export function buildRobots(): MetadataRoute.Robots {
  return { rules: [] };
}
