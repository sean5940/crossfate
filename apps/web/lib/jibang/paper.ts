/** 종이 위 글자 자리다. 길이는 모두 밀리미터이고 화면·인쇄·보고 쓰기가 같은 자리를 읽는다. */
import { CLAN_GAP, type JibangCell } from "@crossfate/engines/jibang";

export const PAPER = { width: 60, height: 220 } as const;

/** 글자는 위아래 14를 비운 192 안에 둔다. */
const FIELD = 192;
const MAX_STEP = 22;
const MAX_SIZE = 16;
const SIZE_OF_STEP = 0.86;
/** 두 분을 함께 쓰는 종이의 두 줄이다. 바라볼 때 왼쪽이 남자분이다. */
const PAIR_X = [18, 42] as const;

export type PlacedCell = {
  /** 몇째 줄인지다. 왼쪽이 0 이다. */
  line: number;
  /** 글자나 빈자리의 가운데다. */
  x: number;
  y: number;
  size: number;
} & ({ char: string; sound: string } | { gapHeight: number });

const span = (cell: JibangCell): number => ("gap" in cell ? CLAN_GAP : 1);
const count = (line: readonly JibangCell[]): number => line.reduce((sum, cell) => sum + span(cell), 0);
/** 서버와 브라우저가 같은 글을 내도록 자릿수를 고정한다. */
const fixed = (value: number): number => Math.round(value * 100) / 100;

/** 두 줄이면 첫 글자와 끝 글자의 높이를 맞추고 크기는 글자가 많은 줄을 따른다. */
export function placeCells(lines: readonly (readonly JibangCell[])[]): readonly PlacedCell[] {
  const longest = Math.max(...lines.map(count));
  const step = Math.min(MAX_STEP, FIELD / longest);
  const size = fixed(Math.min(MAX_SIZE, step * SIZE_OF_STEP));
  const reach = step * (longest - 1);
  return lines.flatMap((line, at) => {
    const own = lines.length === 1 ? step : reach / (count(line) - 1);
    const x = lines.length === 1 ? PAPER.width / 2 : (PAIR_X[at] ?? PAPER.width / 2);
    let before = 0;
    return line.map((cell): PlacedCell => {
      const middle = before + (span(cell) - 1) / 2;
      before += span(cell);
      const place = { line: at, x, y: fixed((PAPER.height - reach) / 2 + own * middle), size };
      return "gap" in cell ? { ...place, gapHeight: fixed(own * (CLAN_GAP - 1) + size) } : { ...place, char: cell.char, sound: cell.sound };
    });
  });
}
