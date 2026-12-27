import { expect, it } from "vitest";

import { fieldOf, FIELDS, ROUTES } from "../board";

it("밭은 스물아홉이고 이름과 자리가 겹치지 않는다", () => {
  expect(FIELDS).toHaveLength(29);
  expect(new Set(FIELDS.map(({ name }) => name)).size).toBe(29);
  expect(new Set(FIELDS.map(({ x, y }) => `${x} ${y}`)).size).toBe(29);
});

it("길 넷은 11, 16, 16, 20칸이고 이웃한 밭만 밟으며 넷을 합치면 모든 밭을 지난다", () => {
  expect(ROUTES.map(({ fields }) => fields.length)).toEqual([11, 16, 16, 20]);
  for (const { id, fields } of ROUTES) {
    expect(fields.at(-1), id).toBe("참먹이");
    expect(new Set(fields).size, id).toBe(fields.length);
    const spots = ["참먹이", ...fields].map(fieldOf);
    for (const [index, spot] of spots.slice(1).entries()) {
      const before = spots[index]!;
      const step = [Math.abs(spot.x - before.x), Math.abs(spot.y - before.y)].sort((a, b) => a - b);
      expect([[0, 6], [5, 5]], `${id} ${before.name}→${spot.name}`).toContainEqual(step);
    }
  }
  expect(new Set(ROUTES.flatMap(({ fields }) => fields)).size).toBe(29);
});

it("참먹이를 떠나면 오른쪽 변을 올라간다", () => {
  expect(fieldOf("참먹이")).toMatchObject({ x: 30, y: 30 });
  expect(fieldOf("모")).toMatchObject({ x: 30, y: 0 });
  expect(fieldOf("뒷모")).toMatchObject({ x: 0, y: 0 });
  expect(fieldOf("찌모")).toMatchObject({ x: 0, y: 30 });
});
