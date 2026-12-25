/**
 * 획수 판이다. 첫 줄은 획수만큼 넓은 조각이고 한 줄씩 줄어 마지막 두 조각이 점수다.
 * 서버가 그려 스크립트가 없어도 보인다. 좌표는 모두 `layBoard` 가 정한다.
 */
import type { CSSProperties, JSX, ReactNode } from "react";

import { KrWeave } from "@/components/newyear/kr-ui";
import { JAGAE_PIECE, jagaeTone } from "@/components/newyear/JagaeHero";
import { CROWDED, layBoard, screenBoardSize, type BoardCell, type BoardPiece, type Box } from "@/lib/name-match/board";

const SERIF = "font-[family-name:var(--kr-font-serif)] font-bold";
const SEAM = "stroke-(--kr-seam-line)";
const SIDE_TONES = ["fill-(--kr-yeonjjok) dark:fill-(--kr-jjok-night)", "fill-(--kr-yeonchija) dark:fill-(--kr-ssuk-night)"] as const;
const PLAIN = "fill-(--kr-saemosi) dark:fill-(--kr-ottchil-raised)";
const HERO = "fill-(--kr-chija) dark:fill-(--kr-ottchil)";
const PATCH_TONES = {
  ssuk: "fill-(--kr-yeonssuk) dark:fill-(--kr-ssuk-night)",
  changho: "fill-(--kr-changho) dark:fill-(--kr-ottchil)",
} as const;

/** 줄이 내려오는 시간(초)이다. 점수가 나오기까지 이보다 오래 걸리지 않는다. */
export const DROP_SECONDS = { first: 0.9, swap: 0.6 } as const;
const ONE_DROP = 0.24;

const percentOf = (part: number, whole: number) => `${Math.round((part / whole) * 10000) / 100}%`;

export function NameBoard({
  cells,
  below,
  label,
  table,
  drop,
  turn,
  left,
  right,
}: {
  cells: readonly BoardCell[];
  /** 둘째 줄부터의 숫자다. 아직 셀 수 없으면 null 이다. */
  below: readonly (readonly number[])[] | null;
  /** 판 전체를 한 문장으로 읽는 이름이다. */
  label: string;
  /** 화면에는 없고 읽어 주는 프로그램만 읽는 줄마다의 숫자다. */
  table?: { caption: string; row: (number: number) => string };
  /** 줄이 한 줄씩 내려온다. 없으면 다 풀린 판이 바로 보인다. */
  drop?: keyof typeof DROP_SECONDS;
  /** 바뀌면 줄이 다시 내려온다. 양옆의 단추는 그대로 두어 포커스를 잃지 않는다. */
  turn?: number;
  /** 마지막 줄 양옆에 놓는 글과 단추다. */
  left?: ReactNode;
  right?: ReactNode;
}): JSX.Element {
  const board = layBoard(cells, below, screenBoardSize(cells.length));
  const { width, height, rows, patches, sides } = board;
  const final = rows.at(-1)!;
  const steps = Math.max(1, rows.length - 2);
  const falling = (at: number, name: string) =>
    drop === undefined
      ? {}
      : { className: name, style: { "--name-drop": `${ONE_DROP}s`, "--name-wait": `${(((at - 1) * (DROP_SECONDS[drop] - ONE_DROP)) / steps).toFixed(2)}s` } as CSSProperties };
  const place = (box: Box): CSSProperties => ({
    left: percentOf(box.x, width),
    top: percentOf(box.y, height),
    width: percentOf(box.width, width),
    height: percentOf(box.height, height),
  });
  return (
    <div translate="no" className="relative isolate">
      <svg key={turn} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} className="block h-auto w-full tabular-nums" data-name-board="">
        {patches.map((patch, at) => (
          <Cloth key={at} box={patch} tone={PATCH_TONES[patch.tone]} />
        ))}
        {rows.map((row, at) => {
          if (at === 0) return <g key={at}>{row.map((piece, index) => <HeadPiece key={index} piece={piece} cell={cells[index]!} crowded={cells.length >= CROWDED} />)}</g>;
          if (at < rows.length - 1) {
            return (
              <g key={at} {...falling(at, "name-row")}>
                {row.map((piece, index) => (
                  <g key={index}>
                    <Cloth box={piece} tone={PLAIN} />
                    <Digit piece={piece} size={piece.height < 30 ? 14 : 18} />
                  </g>
                ))}
              </g>
            );
          }
          return (
            <g key={at} {...falling(at, "name-press")}>
              <LastRow row={final} />
            </g>
          );
        })}
        <rect x={1} y={1} width={width - 2} height={height - 2} fill="none" strokeWidth={2} className={SEAM} />
      </svg>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 isolate dark:hidden">
        <KrWeave faint />
      </span>
      {([left, right] as const).map((content, at) =>
        content === undefined ? null : (
          <div key={at} className={`absolute ${drop === undefined ? "" : "name-side"}`} style={{ ...place(sides[at]!), "--name-wait": "0.7s" } as CSSProperties}>
            {content}
          </div>
        ),
      )}
      {table === undefined || below === null ? null : (
        <div className="sr-only"><table>
          <caption>{table.caption}</caption>
          <tbody>
            {rows.map((row, at) => (
              <tr key={at}>
                <th scope="row">{table.row(at + 1)}</th>
                {row.map((piece, index) => (
                  <td key={index}>{at === 0 && cells[index]!.letter !== null ? `${cells[index]!.letter} ${piece.value}` : piece.value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </div>
  );
}

/** 조각 한 장이다. 안쪽 가장자리에 겹친 시접이 비친다. */
function Cloth({ box: { x, y, width, height }, tone }: { box: Box; tone: string }): JSX.Element {
  return (
    <>
      <rect x={x} y={y} width={width} height={height} strokeWidth={2} className={`${tone} ${SEAM}`} />
      {width > 12 && height > 12 ? (
        <rect x={tenth(x + 2.5)} y={y + 2.5} width={tenth(width - 5)} height={height - 5} fill="none" strokeWidth={3} strokeOpacity={0.24} className={SEAM} />
      ) : null}
    </>
  );
}

const tenth = (value: number) => Math.round(value * 10) / 10;
const centerOf = ({ x, width }: Box) => tenth(x + width / 2);

function Digit({ piece, size }: { piece: BoardPiece; size: number }): JSX.Element | null {
  if (piece.value === null) return null;
  return (
    <text x={centerOf(piece)} y={tenth(piece.y + piece.height / 2 + size * 0.36)} fontSize={size} textAnchor="middle" className={`${SERIF} fill-(--kr-text)`}>
      {piece.value}
    </text>
  );
}

function HeadPiece({ piece, cell, crowded }: { piece: BoardPiece; cell: BoardCell; crowded: boolean }): JSX.Element {
  const { letter, side } = cell;
  const middle = centerOf(piece);
  const blank = piece.value === null && letter === null;
  // 획이 한 글자에 몰리면 옆 칸이 아주 좁아진다. 글자가 칸을 넘지 않게 줄인다.
  const letterSize = Math.min(crowded ? 16 : 20, Math.floor(piece.width));
  const strokeSize = letter === null ? (crowded ? 16 : 20) : 13;
  return (
    <>
      <Cloth box={piece} tone={blank ? PLAIN : SIDE_TONES[side]} />
      {letter === null ? null : (
        <text x={middle} y={piece.y + (piece.value === null ? 35 : 28)} fontSize={letterSize} textAnchor="middle" className={`${SERIF} fill-(--kr-text)`}>
          {letter}
        </text>
      )}
      {piece.value === null ? null : (
        <text
          x={middle}
          y={piece.y + (letter === null ? 35 : 46)}
          fontSize={Math.min(strokeSize, Math.floor(piece.width * 0.8))}
          textAnchor="middle"
          className={letter === null ? `${SERIF} fill-(--kr-text)` : "font-[family-name:var(--kr-font-sans)] font-medium fill-(--kr-text)"}
        >
          {piece.value}
        </text>
      )}
      {blank ? <rect x={tenth(middle - 9)} y={piece.y + 19} width={18} height={18} fill="none" strokeWidth={1.5} strokeDasharray="3 3" className="stroke-(--kr-text-muted)" /> : null}
    </>
  );
}

/** 점수 조각이다. 어두운 판에서는 바깥 가장자리에 자개를 박고 숫자는 옻칠 위에만 둔다. */
function LastRow({ row }: { row: readonly BoardPiece[] }): JSX.Element {
  const [head, tail] = [row[0]!, row.at(-1)!];
  const solved = head.value !== null;
  const pull = (at: number) => (at === 0 ? 10 : at === row.length - 1 ? -13 : 0);
  return (
    <>
      {row.map((piece, at) => (
        <Cloth key={at} box={piece} tone={solved ? HERO : PLAIN} />
      ))}
      {solved ? <JagaeEdge x={head.x + 3} box={head} from={0} /> : null}
      {solved ? <JagaeEdge x={tail.x + tail.width - 17.4} box={tail} from={2} /> : null}
      {solved
        ? row.map((piece, at) => {
            const x = centerOf(piece) + pull(at);
            const y = piece.y + piece.height / 2 + 14.5;
            return (
              <g key={at} className="fill-(--kr-text)">
                <text x={x} y={y} fontSize={40} textAnchor="middle" className={SERIF}>
                  {piece.value}
                </text>
                {at === row.length - 1 ? (
                  <text x={tenth(x + 12.5)} y={y} fontSize={14} className={SERIF}>
                    %
                  </text>
                ) : null}
              </g>
            );
          })
        : null}
    </>
  );
}

const JAGAE_SCALE = 0.6;
const JAGAE_STEP = 20 * JAGAE_SCALE;

/** 귀갑 조각 한 줄이다. */
function JagaeEdge({ x, box, from }: { x: number; box: Box; from: number }): JSX.Element {
  const count = Math.floor((box.height - 6) / JAGAE_STEP);
  const top = box.y + (box.height - count * JAGAE_STEP) / 2;
  return (
    <g className="hidden dark:inline" aria-hidden="true">
      {Array.from({ length: count }, (_, at) => (
        <path key={at} d={JAGAE_PIECE} transform={`translate(${x.toFixed(1)} ${(top + at * JAGAE_STEP).toFixed(1)}) scale(${JAGAE_SCALE})`} {...jagaeTone(at + from)} />
      ))}
    </g>
  );
}
