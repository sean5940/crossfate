/** 흰 한지에 도장 하나만 크게 찍은 카드다. */
import { CARD, dice, fill, glyphAt, group, loop, stroke, type Point } from "./paint";
import { seal } from "./seal";

type Roll = ReturnType<typeof dice>;

/** 손으로 뜬 한지는 가장자리가 느슨하게 물결친다. 한 바퀴를 도는 물결 셋을 겹쳐 처음과 끝이 이어지게 한다. */
function deckle(roll: Roll): Point[] {
  const inset = 44;
  const [w, h] = [CARD.width - inset * 2, CARD.height - inset * 2];
  const around = 2 * (w + h);
  const waves = [[23, 2.6], [57, 1.8], [131, 1.5]].map(([turns = 0, size = 0]) => ({ turns, size, from: roll(0, 6.283) }));
  return Array.from({ length: 360 }, (_, i): Point => {
    const at = (i / 360) * around;
    const off = waves.reduce((sum, { turns, size, from }) => sum + Math.sin((at / around) * turns * 2 * Math.PI + from) * size, roll(-0.9, 0.9));
    if (at < w) return [inset + at, inset + off];
    if (at < w + h) return [inset + w - off, inset + at - w];
    if (at < w * 2 + h) return [inset + w - (at - w - h), inset + h - off];
    return [inset + off, inset + h - (at - w * 2 - h)];
  });
}

/** 종이에 섞인 닥나무 실이다. */
function fibers(roll: Roll, count: number, long: number): string {
  return Array.from({ length: count }, () => {
    const [x, y, turn, length] = [roll(70, 1010), roll(70, 1280), roll(0, 6.283), roll(long * 0.4, long)];
    const bend = turn + roll(-1.1, 1.1);
    return `M${Math.round(x)} ${Math.round(y)}q${Math.round(Math.cos(turn) * length)} ${Math.round(Math.sin(turn) * length)} ${Math.round(Math.cos(bend) * length * 1.7)} ${Math.round(Math.sin(bend) * length * 1.7)}`;
  }).join("");
}

export function dojang({ hangul, hanja, seed }: { hangul: readonly string[]; hanja: readonly string[]; seed: number }): string {
  const roll = dice(seed + 211);
  const sheet = loop(deckle(roll));
  return (
    fill(loop([[0, 0], [CARD.width, 0], [CARD.width, CARD.height], [0, CARD.height]]), "kr-mosi-muted") +
    group("translate(7 9)", fill(sheet, "kr-seam-day", 'opacity="0.5"')) +
    fill(sheet, "kr-saemosi") +
    stroke(fibers(roll, 70, 46), "kr-seam-day", 1.6, 'opacity="0.34" stroke-linecap="round"') +
    stroke(fibers(roll, 26, 80), "kr-seam", 2.6, 'opacity="0.42" stroke-linecap="round"') +
    seal({ x: 536, y: 104, width: 412, strokes: hanja, seed, ground: "kr-saemosi" }) +
    hangul.map((d, i) => group(glyphAt(110, 112 + i * 322, 334), fill(d, "kr-ottchil"))).join("")
  );
}
