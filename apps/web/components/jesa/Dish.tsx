/** 음식마다의 그림이다. 이름은 부르는 쪽이 글자로 붙이므로 그림은 화면 낭독기에 숨긴다. */
import type { JSX } from "react";

import type { DishKind } from "@/lib/jesa/boards";

import { around, c, Deep, Heap, Long, MID, mix, ring, Round, type Spot } from "./dish-parts";

const LEAF = c("ssuk");
const DARK = c("ottchil");
/** 구운 고기와 밤 껍질의 빛이다. 치자를 섞어 보랏빛이 돌지 않게 한다. */
const BROWN = `color-mix(in srgb, ${mix("somok", 34, "ink-muted")} 72%, ${c("chija")})`;
const ORANGE = mix("chija", 60, "somok");

const n = (value: number): number => Math.round(value * 10) / 10;

/** 해바라기 씨처럼 고르게 흩어진 자리다. 밥알과 깨에 쓴다. */
const scatter = (count: number, far: number): Spot[] =>
  Array.from({ length: count }, (_, i) => ({ ...around(i * 0.382, far * Math.sqrt((i + 0.5) / count)), turn: (i * 67) % 180 }));

function Rice(): JSX.Element {
  return (
    <Round r={38} kind="brass" depth={8} rim={4}>
      <circle cx={MID.x} cy={MID.y + 1} r="32" fill={c("seam")} />
      <circle cx={MID.x} cy={MID.y - 1} r="31" fill={c("mosi")} />
      <circle cx={MID.x - 1} cy={MID.y - 3} r="25" fill={c("saemosi")} />
      <Heap at={scatter(46, 27)}>{() => <ellipse rx="2.9" ry="1.5" fill={c("saemosi")} stroke={c("seam")} strokeWidth="0.7" />}</Heap>
    </Round>
  );
}

const Scallion = (): JSX.Element => <circle r="2.6" fill="none" stroke={LEAF} strokeWidth="1.8" />;

function Soup(): JSX.Element {
  return (
    <Deep r={38} kind="brass" broth={mix("chija", 45, "mosi")}>
      <Heap at={[{ x: 38, y: 34, turn: 14 }, { x: 58, y: 30, turn: -18 }, { x: 34, y: 52, turn: 40 }, { x: 53, y: 47, turn: 8 }, { x: 66, y: 48, turn: 30 }, { x: 49, y: 63, turn: -12 }]}>
        {() => <rect x="-6" y="-6" width="12" height="12" rx="1.5" fill={c("saemosi")} stroke={c("seam-day")} strokeWidth="0.8" />}
      </Heap>
      <Heap at={[{ x: 47, y: 36, turn: 20 }, { x: 44, y: 55, turn: -30 }, { x: 62, y: 60, turn: 10 }]}>{() => <path d="M-7 -3L5 -5L7 3L-5 5Z" fill={BROWN} />}</Heap>
      <Heap at={[{ x: 30, y: 42 }, { x: 68, y: 36 }, { x: 57, y: 56 }, { x: 40, y: 64 }, { x: 50, y: 24 }]}>{Scallion}</Heap>
    </Deep>
  );
}

function Cup(): JSX.Element {
  return (
    <Round r={29} kind="brass" depth={4} rim={3}>
      <circle cx={MID.x} cy={MID.y + 3} r="19" fill={mix("chija", 62, "ink-muted")} />
      <circle cx={MID.x} cy={MID.y - 2} r="19" fill={c("chija")} stroke={mix("chija", 55, "ink-muted")} strokeWidth="1" />
      <circle cx={MID.x} cy={MID.y - 2} r="15" fill={mix("yeonjjok", 70, "saemosi")} />
      <path d="M39 38A13 13 0 0 1 50 30" fill="none" stroke={c("saemosi")} strokeWidth="2.6" strokeLinecap="round" />
    </Round>
  );
}

function Spoon(): JSX.Element {
  const edge = mix("chija", 40, "ink-muted");
  return (
    <Round r={34} depth={5}>
      <g transform="rotate(-32 50 44)" stroke={edge} strokeWidth="1">
        <path d="M37 86V32" stroke={edge} strokeWidth="5.4" strokeLinecap="round" />
        <path d="M37 86V32" stroke={c("chija")} strokeWidth="3.6" strokeLinecap="round" />
        <ellipse cx="37" cy="20" rx="9" ry="13" fill={c("chija")} />
        <ellipse cx="37" cy="21" rx="6" ry="9.5" fill={c("chija-mid")} stroke="none" />
        {[53, 61].map((x) => (
          <g key={x} strokeLinecap="round">
            <path d={`M${x} 86V8`} stroke={edge} strokeWidth="4.6" />
            <path d={`M${x} 86V8`} stroke={c("chija-mid")} strokeWidth="2.8" />
          </g>
        ))}
      </g>
    </Round>
  );
}

function Noodles(): JSX.Element {
  const strand = (r: number, turn: number) => {
    const from = around(turn, r);
    const to = around(turn + 0.42, r);
    return `M${from.x} ${from.y}A${r} ${r} 0 0 1 ${to.x} ${to.y}`;
  };
  return (
    <Deep r={39} broth={mix("chija", 30, "mosi")}>
      <circle cx={MID.x} cy={MID.y} r="30" fill={c("yeonchija")} />
      <g fill="none" strokeLinecap="round">
        {[28, 24.5, 21, 17.5, 14, 10.5, 7].flatMap((r, i) =>
          [0, 0.5].map((half) => <path key={`${r}-${half}`} d={strand(r, half + i * 0.07)} stroke={c("saemosi")} strokeWidth="2.5" />),
        )}
        {[26.2, 22.7, 19.2, 15.7, 12.2].map((r, i) => (
          <path key={r} d={strand(r, 0.2 + i * 0.13)} stroke={c("chija")} strokeWidth="0.9" opacity="0.8" />
        ))}
      </g>
      <g strokeLinecap="round" strokeWidth="3.4">
        <path d="M41 39L57 35" stroke={LEAF} />
        <path d="M42 45L58 41" stroke={c("chija")} />
        <path d="M43 51L59 47" stroke={BROWN} />
      </g>
    </Deep>
  );
}

function Skewers(): JSX.Element {
  const strips = [BROWN, LEAF, BROWN, c("saemosi"), BROWN, LEAF, BROWN];
  return (
    <Round r={41}>
      <g transform="rotate(-8 50 44)">
        {[33, 55].map((y) => (
          <path key={y} d={`M13 ${y}H87`} stroke={mix("chija", 80, "ink-muted")} strokeWidth="2.6" strokeLinecap="round" />
        ))}
        {strips.map((fill, i) => (
          <g key={i}>
            <rect x={n(22 + i * 8.2)} y={fill === BROWN ? 21 : 23} width={fill === BROWN ? 8.6 : 6.6} height={fill === BROWN ? 46 : 42} rx="2.4" fill={fill} stroke={DARK} strokeOpacity="0.35" strokeWidth="0.8" />
            {fill === BROWN ? <path d={`M${n(24 + i * 8.2)} 30l5 3M${n(24 + i * 8.2)} 43l5 3M${n(24 + i * 8.2)} 56l5 3`} stroke={DARK} strokeOpacity="0.5" strokeWidth="1.3" /> : null}
          </g>
        ))}
        {[33, 55].map((y) => (
          <path key={y} d={`M10 ${y}H21M81 ${y}H90`} stroke={c("chija")} strokeWidth="2.8" strokeLinecap="round" />
        ))}
      </g>
    </Round>
  );
}

function Fish(): JSX.Element {
  const body = mix("chija", 45, "seam");
  const line = mix("chija", 30, "ink-muted");
  return (
    <Long>
      <path d="M34 40L14 25Q19 40 13 56Z" fill={body} stroke={line} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M60 27Q74 15 90 25L86 31H62Z" fill={line} opacity="0.75" />
      <path d="M64 56Q72 65 82 58L80 53Z" fill={line} opacity="0.75" />
      <path d="M29 41Q50 22 84 24Q112 26 126 42Q112 58 84 59Q50 60 29 41Z" fill={body} stroke={line} strokeWidth="1.4" />
      <path d="M31 42Q54 57 84 58Q104 57 118 49Q98 51 80 50Q52 49 31 42Z" fill={c("saemosi")} opacity="0.65" />
      <path d="M103 27Q95 42 103 57" fill="none" stroke={line} strokeWidth="1.8" />
      <circle cx="113" cy="37" r="2" fill={c("saemosi")} stroke={line} strokeWidth="1.2" />
      <path d="M125 42.5L118 44" stroke={line} strokeWidth="1.3" strokeLinecap="round" />
      <g fill="none" stroke={line} strokeWidth="1">
        {[46, 55, 64, 73, 82, 91].flatMap((x, col) => [34, 41, 48].map((y, row) => <path key={`${x}-${y}`} d={`M${x + (row % 2) * 4} ${y - 3}q-4 3.5 0 7`} opacity={col === 0 && row !== 1 ? 0 : 0.85} />))}
      </g>
      <g stroke={BROWN} strokeWidth="2.2" strokeLinecap="round">
        <path d="M59 30L52 41M74 27L67 40M89 27L82 40" />
      </g>
    </Long>
  );
}

/** 팥고물을 얹은 시루떡이다. 앞쪽 옆면에 흰 떡 켜가 보인다. */
function RiceCake(): JSX.Element {
  const bean = mix("somok", 55, "ottchil");
  return (
    <Round r={41}>
      <Heap at={[{ x: 35, y: 26 }, { x: 65, y: 26 }, { x: 35, y: 50 }, { x: 65, y: 50 }]}>
        {(at) => (
          <>
            <rect x="-14" y="-10" width="28" height="25" rx="1.5" fill={c("saemosi")} stroke={c("seam-day")} strokeWidth="0.9" />
            <path d="M-14 11.5H14" stroke={bean} strokeWidth="1.8" />
            <rect x="-14" y="-10" width="28" height="17" rx="1.5" fill={bean} />
            <g fill={mix("somok", 60, "mosi")}>
              {Array.from({ length: 15 }, (_, i) => (
                <ellipse key={i} cx={n(-11 + (i % 5) * 5.4 + ((i + at) % 2) * 1.2)} cy={n(-7 + Math.floor(i / 5) * 5.2)} rx="1.9" ry="1.4" />
              ))}
            </g>
          </>
        )}
      </Heap>
    </Round>
  );
}

/** 달걀옷을 입힌 호박전과 고기전이 겹쳐 있다. */
function Pancakes(): JSX.Element {
  return (
    <Round r={41}>
      <Heap at={[...ring(6, 23, 0.08), { x: MID.x, y: MID.y }].map(({ x, y }) => ({ x, y }))}>
        {(at) => (
          <>
            <path d="M-13 1Q-13 -11 -2 -12Q12 -13 13 -1Q14 11 2 12.5Q-12 13 -13 1Z" fill={c("chija-mid")} stroke={mix("chija", 70, "somok")} strokeWidth="1.5" />
            {at % 2 === 0 ? (
              <>
                <circle r="8" fill={c("yeonssuk")} stroke={LEAF} strokeWidth="1.8" />
                <Seeds />
              </>
            ) : (
              <>
                <circle r="7" fill={mix("chija", 60, "somok")} opacity="0.55" />
                <path d="M-4 1Q0 -5 5 -1Q0 3 -4 1Z" fill={LEAF} />
              </>
            )}
          </>
        )}
      </Heap>
    </Round>
  );
}

const Seeds = (): JSX.Element => (
  <g fill={c("saemosi")}>
    <ellipse cy="-3.5" rx="1" ry="1.8" />
    <ellipse cx="3" cy="2" rx="1" ry="1.8" transform="rotate(60 3 2)" />
    <ellipse cx="-3" cy="2" rx="1" ry="1.8" transform="rotate(-60 -3 2)" />
  </g>
);

const TANG_CHUNKS: readonly Spot[] = [{ x: 40, y: 34, turn: 12 }, { x: 60, y: 36, turn: -20 }, { x: 37, y: 53, turn: -8 }, { x: 58, y: 56, turn: 24 }, { x: 49, y: 45, turn: 4 }];

function Tang({ of }: { of: "meat" | "tofu" | "fish" }): JSX.Element {
  const broth = { meat: mix("chija", 78, "ink-muted"), tofu: mix("chija", 40, "mosi"), fish: mix("somok", 28, "chija") }[of];
  return (
    <Deep r={36} broth={broth}>
      <Heap at={TANG_CHUNKS}>
        {() =>
          of === "tofu" ? (
            <>
              <rect x="-8" y="-6" width="16" height="12" rx="1" fill={c("saemosi")} stroke={c("seam-day")} strokeWidth="0.9" />
              <path d="M-9 8Q0 3 9 8" fill="none" stroke={LEAF} strokeWidth="3" strokeLinecap="round" />
            </>
          ) : of === "meat" ? (
            <path d="M-8 -5L6 -7L9 4L-6 7Z" fill={BROWN} stroke={DARK} strokeOpacity="0.4" strokeWidth="0.8" />
          ) : (
            <>
              <path d="M-9 0Q-7 -8 1 -7Q9 -6 9 0Q8 7 0 7Q-8 7 -9 0Z" fill={c("saemosi")} stroke={mix("seam-day", 60, "ink-muted")} strokeWidth="1.8" />
              <path d="M-4 0H4M-2 -3V3M2 -3V3" stroke={c("seam-day")} strokeWidth="0.9" />
            </>
          )
        }
      </Heap>
      <Heap at={[{ x: 29, y: 43 }, { x: 50, y: 26 }, { x: 70, y: 47 }, { x: 48, y: 64 }]}>{Scallion}</Heap>
    </Deep>
  );
}

/** 말린 북어 두 마리다. 배를 갈라 펴서 납작하다. */
function DriedFish(): JSX.Element {
  const body = mix("chija-mid", 45, "seam");
  const line = mix("chija", 45, "ink-muted");
  return (
    <Round r={41}>
      <Heap at={[{ x: 43, y: 43, turn: 20 }, { x: 59, y: 45, turn: 20 }]}>
        {() => (
          <>
            <path d="M0 -36Q9 -30 9 -16Q10 6 3 24L8 35H-8L-3 24Q-10 6 -9 -16Q-9 -30 0 -36Z" fill={body} stroke={line} strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M0 -26V24" stroke={line} strokeWidth="1.5" />
            <path d="M0 -14L-6 -18M0 -14L6 -18M0 -6L-6.5 -10M0 -6L6.5 -10M0 2L-6 -2M0 2L6 -2M0 10L-5 6M0 10L5 6M0 17L-3.5 14M0 17L3.5 14" stroke={line} strokeWidth="1" />
            <path d="M-5 -26L-3 -27.5M5 -26L3 -27.5" stroke={line} strokeWidth="1.6" strokeLinecap="round" />
          </>
        )}
      </Heap>
    </Round>
  );
}

/** 고사리, 도라지, 시금치를 한 접시에 셋으로 나눠 담았다. 결을 한쪽으로 뉘어 나물 줄기로 보이게 한다. */
function Greens(): JSX.Element {
  const piles = [
    { x: 28, turn: 7, dark: mix("ink-muted", 70, "chija"), light: mix("chija", 45, "ink-muted") },
    { x: 50, turn: 3, dark: c("seam"), light: c("saemosi") },
    { x: 72, turn: -7, dark: mix("ssuk", 70, "ottchil"), light: mix("ssuk", 78, "yeonssuk") },
  ] as const;
  return (
    <Round r={41}>
      {piles.map(({ x, turn, dark, light }, at) => (
        <g key={x} transform={`translate(${x} 44) rotate(${turn})`} fill="none" strokeLinecap="round">
          <path d={at === 1 ? "M-9 -26Q0 -33 9 -26L10 24Q0 32 -10 25Z" : "M-7 -14Q0 -20 8 -15Q11 0 8 14Q0 20 -8 15Q-11 0 -7 -14Z"} fill={dark} stroke={dark} strokeWidth="3" strokeLinejoin="round" />
          <path d={at === 1 ? TALL : SHORT} stroke={light} strokeWidth="2.6" />
          {at === 2 ? <Heap at={[{ x: -5, y: -15, turn: -30 }, { x: 5, y: -8, turn: 40 }, { x: -4, y: 6, turn: -50 }, { x: 5, y: 15, turn: 25 }]}>{() => <path d="M0 -6Q6 -2 0 7Q-6 -2 0 -6Z" fill={LEAF} stroke={light} strokeWidth="0.8" />}</Heap> : null}
        </g>
      ))}
    </Round>
  );
}

const TALL = "M-8 -24Q-4 -10 -8 4T-6 25M-3 -28Q1 -12 -3 2T-1 27M3 -28Q6 -14 2 0T4 27M8 -24Q5 -8 9 6T7 24M-6 -16Q2 -8 6 -14M-7 10Q0 16 6 9";
const SHORT = "M-7 -16Q-10 -4 -7 4T-8 17M-3 -20Q1 -8 -3 2T-3 20M3 -20Q6 -9 2 0T5 19M7 -17Q11 -4 7 5T8 16M-6 -9Q2 -3 6 -8M-7 7Q0 12 6 6";

function Soy(): JSX.Element {
  return (
    <Deep r={25} broth={mix("ottchil", 82, "somok")}>
      <path d="M37 40A14 14 0 0 1 47 31" fill="none" stroke={c("mosi")} strokeWidth="2.2" strokeLinecap="round" opacity="0.75" />
    </Deep>
  );
}

function Kimchi(): JSX.Element {
  return (
    <Deep r={36} broth={mix("hongwha", 34, "saemosi")}>
      <Heap at={[{ x: 37, y: 33, turn: 10 }, { x: 56, y: 30, turn: -15 }, { x: 68, y: 43, turn: 25 }, { x: 47, y: 46, turn: -6 }, { x: 33, y: 52, turn: 35 }, { x: 61, y: 57, turn: 12 }, { x: 46, y: 63, turn: -20 }]}>
        {() => <rect x="-6.5" y="-6.5" width="13" height="13" rx="1" fill={c("saemosi")} stroke={mix("hongwha", 45, "seam")} strokeWidth="1" />}
      </Heap>
      <g strokeLinecap="round" strokeWidth="2.6">
        <path d="M41 40L50 36M58 45L63 51M35 43L31 41M52 55L56 62M62 37L67 34" stroke={LEAF} />
        <path d="M45 28L50 25M39 57L41 51M56 40L61 42M70 53L67 58" stroke={c("hongwha")} />
      </g>
    </Deep>
  );
}

function Sikhye(): JSX.Element {
  return (
    <Deep r={34} broth={mix("yeonchija", 70, "seam")}>
      <Heap at={scatter(24, 25)}>{() => <ellipse rx="3.3" ry="1.7" fill={c("saemosi")} stroke={c("seam-day")} strokeWidth="0.6" />}</Heap>
      <Heap at={[{ x: 42, y: 40 }, { x: 58, y: 50 }, { x: 54, y: 34 }]}>
        {() => (
          <>
            <circle r="5" fill={c("somok")} />
            <circle r="2" fill={c("yeonchija")} />
          </>
        )}
      </Heap>
    </Deep>
  );
}

const JUJUBE_SPOTS: readonly Spot[] = [
  { x: 27, y: 36, turn: 60 }, { x: 39, y: 22, turn: 20 }, { x: 57, y: 20, turn: -15 }, { x: 72, y: 33, turn: 70 }, { x: 74, y: 52, turn: -70 }, { x: 61, y: 66, turn: 15 },
  { x: 42, y: 67, turn: -20 }, { x: 28, y: 54, turn: 110 }, { x: 43, y: 38, turn: 35 }, { x: 60, y: 37, turn: -30 }, { x: 58, y: 53, turn: 25 }, { x: 42, y: 53, turn: -10 }, { x: 51, y: 45, turn: 75 },
];

const Jujube = (): JSX.Element => (
  <>
    <ellipse rx="10" ry="7" fill={c("somok")} stroke={mix("somok", 50, "ottchil")} strokeWidth="1.2" />
    <path d="M-6 -2Q0 -4.5 6 -2M-5 2.5Q1 0.5 6 2" fill="none" stroke={mix("somok", 55, "ottchil")} strokeWidth="1" />
    <path d="M-5 -4Q-2 -5.5 1 -5" fill="none" stroke={c("jagae-pink")} strokeWidth="1.3" strokeLinecap="round" />
  </>
);

/** 껍질을 벗겨 친 밤이다. 윗면이 납작하다. */
const Peeled = (): JSX.Element => (
  <>
    <path d="M-5 -11H5L11 -4L10 6L4 11H-4L-10 6L-11 -4Z" fill={c("yeonchija")} stroke={mix("chija", 60, "ink-muted")} strokeWidth="1.1" strokeLinejoin="round" />
    <path d="M-5 -11L-3 -5H4L5 -11M-3 -5L-6 3L-10 6M4 -5L7 3L10 6M-6 3L-4 11M7 3L4 11M-6 3H7" fill="none" stroke={mix("chija", 75, "ink-muted")} strokeWidth="0.8" />
  </>
);

const Chestnut = (): JSX.Element => (
  <>
    <path d="M0 -13Q3 -9 9 -6Q15 1 11 8Q0 13 -11 8Q-15 1 -9 -6Q-3 -9 0 -13Z" fill={BROWN} stroke={DARK} strokeOpacity="0.55" strokeWidth="1.1" />
    <path d="M-11.5 6.5Q-6 2.5 0 2.5Q6 2.5 11.5 6.5Q11 8 11 8Q0 13 -11 8Z" fill={c("chija-mid")} />
    <path d="M-7 -4Q-9 -1 -8.5 1" fill="none" stroke={c("chija-mid")} strokeWidth="1.8" strokeLinecap="round" />
  </>
);

const Pear = (): JSX.Element => (
  <>
    <circle r="17" fill={c("chija")} stroke={mix("chija", 60, "ink-muted")} strokeWidth="1.2" />
    <circle cx="-3" cy="-4" r="11" fill={c("chija-mid")} />
    <g fill={mix("chija", 55, "ink-muted")}>
      {([[-10, 3], [-7, -9], [3, -11], [10, -5], [11, 5], [4, 11], [-5, 10], [6, 3], [-3, 5]] as const).map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="0.9" />
      ))}
    </g>
    <circle r="3.6" fill={mix("chija", 50, "ink-muted")} />
    <path d="M0 0Q2 -5 6 -8" fill="none" stroke={c("ink-muted")} strokeWidth="2.2" strokeLinecap="round" />
  </>
);

const Persimmon = (): JSX.Element => (
  <>
    <path d="M-15 0Q-16 -13 0 -15Q16 -13 15 0Q16 13 0 15Q-16 13 -15 0Z" fill={ORANGE} stroke={mix("somok", 60, "ink-muted")} strokeWidth="1.1" />
    <path d="M-11 -5Q-9 -11 -3 -12" fill="none" stroke={c("yeonchija")} strokeWidth="2" strokeLinecap="round" />
    <path d="M0 -9Q3 -4 9 0Q4 3 0 9Q-3 4 -9 0Q-4 -3 0 -9Z" fill={LEAF} stroke={mix("ssuk", 60, "ottchil")} strokeWidth="1" />
    <circle r="2.2" fill={c("ink-muted")} />
  </>
);

/** 윗동을 도려 낸 사과다. 속살이 보여 감이나 대추와 갈린다. */
const Apple = (): JSX.Element => (
  <>
    <circle r="17" fill={c("somok")} stroke={mix("somok", 55, "ottchil")} strokeWidth="1.2" />
    <path d="M-13.5 -4A14 14 0 0 1 -6 -12.5M-14 2Q-13.5 7 -10.5 10" fill="none" stroke={c("hongwha")} strokeWidth="2.2" strokeLinecap="round" />
    <circle r="10.5" fill={c("yeonchija")} stroke={mix("chija", 70, "somok")} strokeWidth="1.1" />
    <circle r="4.6" fill={c("chija-mid")} />
    <g fill={BROWN}>
      {[0, 0.2, 0.4, 0.6, 0.8].map((turn) => {
        const { x, y } = around(turn - 0.25, 3, 0, 0);
        return <ellipse key={turn} cx={x} cy={y} rx="0.9" ry="1.7" transform={`rotate(${n(turn * 360)} ${x} ${y})`} />;
      })}
    </g>
  </>
);

/** 꽃 모양 틀로 찍은 약과다. */
const Yakgwa = (): JSX.Element => (
  <>
    <g fill={mix("chija", 58, "somok")} stroke={mix("somok", 45, "ink-muted")} strokeWidth="1.2">
      {Array.from({ length: 8 }, (_, i) => {
        const { x, y } = around(i / 8, 9, 0, 0);
        return <circle key={i} cx={x} cy={y} r="4.8" />;
      })}
    </g>
    <circle r="9.5" fill={mix("chija", 66, "somok")} />
    <circle r="4.2" fill="none" stroke={mix("somok", 45, "ink-muted")} strokeWidth="1.3" />
    <g fill={mix("somok", 45, "ink-muted")}>
      {Array.from({ length: 8 }, (_, i) => {
        const { x, y } = around(i / 8, 8, 0, 0);
        return <circle key={i} cx={x} cy={y} r="0.9" />;
      })}
    </g>
  </>
);

const FOUR: readonly Spot[] = [{ x: 50, y: 24 }, { x: 32, y: 45, turn: -30 }, { x: 68, y: 45, turn: 40 }, { x: 50, y: 62, turn: 12 }];

const onPlate = (at: readonly Spot[], piece: () => JSX.Element): JSX.Element => (
  <Round r={41}>
    <Heap at={at}>{piece}</Heap>
  </Round>
);

function RiceCakeSoup(): JSX.Element {
  return (
    <Deep r={39} kind="brass" broth={mix("mosi", 80, "seam")}>
      <Heap at={[{ x: 34, y: 32, turn: 30 }, { x: 52, y: 25, turn: -10 }, { x: 68, y: 36, turn: 50 }, { x: 28, y: 48, turn: -40 }, { x: 70, y: 53, turn: -25 }, { x: 40, y: 62, turn: 15 }, { x: 57, y: 64, turn: -12 }, { x: 44, y: 46, turn: 8 }, { x: 58, y: 44, turn: 65 }]}>
        {() => <ellipse rx="10.5" ry="6.8" fill={c("saemosi")} stroke={c("seam-day")} strokeWidth="1.1" />}
      </Heap>
      <Heap at={[{ x: 42, y: 37, turn: 25 }, { x: 60, y: 54, turn: -30 }, { x: 50, y: 53, turn: 70 }]}>{() => <path d="M-6 0L0 -3.5L6 0L0 3.5Z" fill={c("chija")} />}</Heap>
      <g stroke={DARK} strokeWidth="2.8" strokeLinecap="round">
        <path d="M50 36L57 34M39 53L45 57M63 46L68 44" />
      </g>
      <Heap at={[{ x: 48, y: 43 }, { x: 34, y: 41 }, { x: 62, y: 29 }]}>{Scallion}</Heap>
    </Deep>
  );
}

/** 반달로 빚은 송편이다. 솔잎을 깔았다. */
function HalfMoons(): JSX.Element {
  const skins = [c("saemosi"), c("yeonssuk"), c("jagae-pink"), c("saemosi"), c("yeonssuk"), c("chija-mid"), c("saemosi")];
  return (
    <Round r={41}>
      <path d="M16 38L30 50M84 34L70 48M24 62L38 54M76 64L62 56M44 9L49 24M62 11L54 24M18 50L32 46M82 50L68 44" stroke={LEAF} strokeWidth="1.8" strokeLinecap="round" />
      <Heap at={[{ x: 35, y: 27, turn: -20 }, { x: 63, y: 26, turn: 18 }, { x: 28, y: 46, turn: -8 }, { x: 71, y: 46, turn: 10 }, { x: 37, y: 63, turn: 8 }, { x: 64, y: 63, turn: -14 }, { x: 50, y: 44, turn: 0 }]}>
        {(at) => (
          <>
            <path d="M-14 5Q-13 -10 0 -10.5Q13 -10 14 5Q0 11 -14 5Z" fill={skins[at]} stroke={c("seam-day")} strokeWidth="1.2" />
            <path d="M-11 3Q0 8.5 11 3" fill="none" stroke={c("seam-day")} strokeWidth="1" />
            <path d="M-6 0.5V4M-2 1.5V5.5M2 1.5V5.5M6 0.5V4" stroke={c("seam-day")} strokeWidth="0.9" />
          </>
        )}
      </Heap>
    </Round>
  );
}

/** 석쇠에 구운 고기다. */
function Grilled(): JSX.Element {
  return (
    <Round r={41}>
      <Heap at={[{ x: 38, y: 31, turn: -14 }, { x: 60, y: 41, turn: -14 }, { x: 43, y: 56, turn: -14 }]}>
        {() => (
          <>
            <path d="M-20 -7Q-18 -12 0 -11Q19 -13 21 -5Q22 8 17 11Q0 13 -17 11Q-22 6 -20 -7Z" fill={BROWN} stroke={DARK} strokeOpacity="0.45" strokeWidth="1.2" />
            <path d="M-13 -9L-16 8M-4 -9L-7 9M5 -9L2 9M14 -9L11 9" stroke={DARK} strokeOpacity="0.5" strokeWidth="2.2" strokeLinecap="round" />
            <g fill={c("chija-mid")}>
              {([[-9, -3], [0, 3], [9, -2], [15, 4], [-14, 5]] as const).map(([x, y]) => (
                <ellipse key={x} cx={x} cy={y} rx="1.7" ry="1" />
              ))}
            </g>
          </>
        )}
      </Heap>
    </Round>
  );
}

function FruitPlate(): JSX.Element {
  return (
    <Round r={41}>
      <g transform="translate(35 32)">{Pear()}</g>
      <g transform="translate(66 36)">{Persimmon()}</g>
      <g transform="translate(39 62) rotate(-10)">{Chestnut()}</g>
      <Heap at={[{ x: 58, y: 61, turn: 20 }, { x: 70, y: 58, turn: -30 }, { x: 54, y: 50, turn: 60 }]}>{Jujube}</Heap>
    </Round>
  );
}

/** 껍질째 놓은 밤 넷과 벗긴 밤 셋이다. */
function Chestnuts(): JSX.Element {
  return (
    <Round r={41}>
      <Heap at={[{ x: 35, y: 26, turn: -14 }, { x: 65, y: 29, turn: 12 }, { x: 29, y: 53, turn: 6 }, { x: 62, y: 63, turn: -8 }]}>{Chestnut}</Heap>
      <Heap at={[{ x: 75, y: 49, turn: 12 }, { x: 43, y: 67, turn: -6 }, { x: 50, y: 45, turn: 20 }]}>{Peeled}</Heap>
    </Round>
  );
}

const DRAW: Readonly<Record<DishKind, () => JSX.Element>> = {
  rice: Rice,
  soup: Soup,
  cup: Cup,
  spoon: Spoon,
  noodles: Noodles,
  jeon: Pancakes,
  jeok: Skewers,
  fish: Fish,
  tteok: RiceCake,
  tang_meat: () => <Tang of="meat" />,
  tang_veg: () => <Tang of="tofu" />,
  tang_fish: () => <Tang of="fish" />,
  po: DriedFish,
  namul: Greens,
  soy: Soy,
  kimchi: Kimchi,
  sikhye: Sikhye,
  jujube: () => onPlate(JUJUBE_SPOTS, Jujube),
  chestnut: Chestnuts,
  pear: () => onPlate([{ x: 50, y: 25 }, { x: 33, y: 53 }, { x: 67, y: 53 }], Pear),
  persimmon: () => onPlate(FOUR, Persimmon),
  apple: () => onPlate([{ x: 50, y: 25 }, { x: 33, y: 54 }, { x: 67, y: 54 }], Apple),
  sweets: () => onPlate([{ x: 36, y: 28 }, { x: 65, y: 30 }, { x: 34, y: 57 }, { x: 64, y: 59 }], Yakgwa),
  tteokguk: RiceCakeSoup,
  songpyeon: HalfMoons,
  gui: Grilled,
  fruit: FruitPlate,
};

/** 그림 칸의 높이다. */
export const DISH_HEIGHT = 94;

/** 긴 접시만 폭이 넓다. */
export const dishWidth = (kind: DishKind): number => (kind === "fish" ? 140 : 100);

export function Dish({ kind, className }: { kind: DishKind; className?: string }): JSX.Element {
  return (
    <svg viewBox={`0 0 ${dishWidth(kind)} ${DISH_HEIGHT}`} aria-hidden="true" focusable="false" className={className}>
      {DRAW[kind]()}
    </svg>
  );
}
