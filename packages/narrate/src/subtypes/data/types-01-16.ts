/**
 * 유형 키 앞 열여섯 개(`TYPE_KEYS` 의 0~15번) 가운데 나눌 수 있는 대유형의 세부형 문장 자료.
 * 로캘마다 유형 키 하나에 세부형 1·2 문장 묶음을 차례로 둔다.
 *
 * 묶음마다 성격·재물 목록은 길이 7 이다. slot 0 이 제목줄, 1 이 설명(두 문장), 2~6 이 짚을 점이다.
 * 세부형 1 은 가르는 소축 값이 낮은 쪽, 2 는 높은 쪽 이야기다.
 * 나눌 수 없는 대유형(`발산-축적-속전-심화-만기`)에는 자료를 두지 않는다.
 */

import type { TypeKey } from "@crossfate/axes";

import type { NarrateLocale } from "../../timing";
import type { SubtypeSentenceSet } from "../subtype-sentences";

type Pair = readonly [SubtypeSentenceSet, SubtypeSentenceSet];

function set(personality: string[], wealth: string[]): SubtypeSentenceSet {
  return { personality, wealth };
}

// ───── 1. 발산-순환-속전-확장-만기 (A2: 1 지켜보다 들어감 / 2 먼저 움직임) ─────

const K01: Pair = [
  set(
    [
      "분위기가 어떻게 흘러가는지 보고 나서야 판에 끼는 사람이에요.",
      "모임에선 활발한데 낯선 일 앞에서는 한 박자 늦게 들어가요. 남이 먼저 해 본 걸 눈으로 확인하면 그때부터 누구보다 빨라요.",
      "새로 생긴 가게는 후기가 몇 개 쌓인 뒤에 가 봐요.",
      "단체 대화에서 투표가 시작돼도 다른 사람들 답을 다 본 다음에 눌러요.",
      "처음 맡는 일은 옆 사람이 하는 걸 한두 번 지켜보고 시작해요.",
      "분위기 좋은 자리라도 첫 건배 제의는 남한테 넘겨요.",
      "먼저 나섰다가 민망했던 기억이 있어서 한 번 더 살펴봐요.",
    ],
    [
      "큰돈이 움직이기 전에 한참 지켜보고 나서야 쓰는 사람이에요.",
      "돈이 몰려 들어와도 바로 쓰지 않고 며칠은 그대로 둬요. 쓸 곳이 분명해지고 나서야 한 번에 움직여요.",
      "보너스가 들어와도 며칠은 통장을 바라만 봐요.",
      "사고 싶은 물건은 장바구니에 몇 주씩 담아 둬요.",
      "남들이 먼저 써 본 뒤 후기를 보고 나서야 지갑을 열어요.",
      "크게 쓰기 전에 오래 비교한 덕에 사고 나서 후회하는 일은 적어요.",
      "수입이 뜸한 달이 오면 미리 지켜봐 둔 지출부터 줄여요.",
    ],
  ),
  set(
    [
      "판이 열리면 누가 시키기 전에 먼저 손이 나가는 사람이에요.",
      "새로운 일이 보이면 방법을 몰라도 일단 뛰어들어요. 하다가 막히면 그때 사람들한테 물어보며 길을 찾아요.",
      "새로 생긴 가게는 문 연 첫 주에 가서 후기를 남기는 쪽이에요.",
      "단체 대화에서 투표가 올라오면 제일 먼저 눌러요.",
      "아무도 안 맡은 역할이 보이면 손부터 들어 버려요.",
      "첫 건배 제의는 늘 내 몫이라는 소리를 들어요.",
      "준비가 덜 됐다는 걸 알면서도 일단 시작하고 나서 채워요.",
    ],
    [
      "돈이 들어오면 일단 움직이게 하고 보는 사람이에요.",
      "수입이 몰린 달에는 계획을 세우기 전에 먼저 쓰거나 굴려요. 좋은 기회다 싶으면 망설이는 사이에 놓칠까 봐 서둘러요.",
      "보너스가 들어온 날 저녁에 이미 쓸 곳 하나를 정해 버려요.",
      "할인 행사 소식을 들으면 그날 안에 결제까지 가요.",
      "친구가 같이 돈을 모아 뭘 해 보자고 하면 제일 먼저 하겠다고 해요.",
      "돈이 뜸한 달이 와도 일을 하나 더 벌여서 메우려 해요.",
      "쓰고 나서야 이번 달이 빠듯하다는 걸 알아채곤 해요.",
    ],
  ),
];

const E01: Pair = [
  set(
    [
      "You read the room first and only step in once you know how it's going.",
      "You're lively in a group but a beat slower when something is new. Once you've seen someone else try it, you move faster than anyone.",
      "You wait until a few reviews have piled up before trying a new shop.",
      "When a vote starts in the group chat, you tap your answer after seeing everyone else's.",
      "On a job you've never done, you watch the person next to you once or twice before starting.",
      "Even at a great party, you leave the first toast to someone else.",
      "You once stepped up too soon and felt silly, so now you look one more time.",
    ],
    [
      "You watch for a good while before big money moves.",
      "Even when a lot arrives at once, you leave it untouched for a few days. Only when the purpose is clear do you move it all in one go.",
      "When a bonus lands, you just look at the balance for a few days.",
      "Things you want sit in your cart for weeks.",
      "You open your wallet only after reading what others thought of it.",
      "Because you compared for so long before a big purchase, you rarely regret it after.",
      "When a thin month comes, you trim the spending you've already been eyeing.",
    ],
  ),
  set(
    [
      "When a game opens up, your hand is already out before anyone asks.",
      "When something new shows up, you jump in even if you don't know how. When you get stuck, you ask around and find the way as you go.",
      "You visit a new shop in its first week and leave the first review.",
      "When a vote pops up in the group chat, you're the first to tap.",
      "If a role nobody wants appears, your hand goes up first.",
      "People say the first toast is always yours.",
      "You start while knowing you're not ready, then fill in the gaps afterward.",
    ],
    [
      "When money comes in, you put it to work before you think about it.",
      "In a month when income piles up, you spend or move it before you've made a plan. When a chance looks good, you rush in case hesitating loses it.",
      "On the day a bonus lands, you've already picked one thing to spend it on by evening.",
      "Hear about a sale and you've checked out before the day is over.",
      "When a friend suggests pooling money for something, you're first to say yes.",
      "Even in a thin month, you take on one more gig to cover it.",
      "You often only notice the month is tight after you've spent.",
    ],
  ),
];

// ───── 2. 발산-순환-속전-확장-조기 (A4: 1 정리한 뒤 꺼냄 / 2 바로 말함) ─────

const K02: Pair = [
  set(
    [
      "하고 싶은 말을 속에서 한 번 다듬은 뒤에야 꺼내는 사람이에요.",
      "화가 나도 그 자리에서는 웃고 넘기고 집에 가서 정리해요. 며칠 뒤에 차분한 말투로 꺼내서 상대가 놀라요.",
      "서운한 일이 생기면 그날 밤 메모장에 먼저 써 봐요.",
      "농담인 줄 알고 넘겼다가 하루가 지나서야 기분이 상했다는 걸 알아요.",
      "중요한 말은 직접 하는 것보다 문자로 다듬어 보내는 게 편해요.",
      "감정이 올라오면 잠깐 자리를 떠나서 숨부터 골라요.",
      "속마음은 가까운 한두 사람한테만 천천히 열어요.",
    ],
    [
      "돈 얘기는 속으로 계산을 끝낸 뒤에야 입 밖에 내는 사람이에요.",
      "큰돈이 들어와도 아무한테 말하지 않고 혼자 쓸 곳을 정리해 봐요. 결정이 서고 나면 그때부터 일사천리로 움직여요.",
      "갚을 돈이 있는 날엔 가계부를 펴서 숫자부터 맞춰 봐요.",
      "친구가 돈을 빌려 달라고 하면 그 자리에선 답을 못 하고 하루 뒤에 말해요.",
      "더치페이 금액이 어긋나도 그 자리에선 넘기고 나중에 따로 정산해요.",
      "큰 지출을 앞두면 이유를 글로 적어 보고 나서 결제해요.",
      "수입이 몰린 달에도 얼마를 쓸지 정해 놓아야 마음이 놓여요.",
    ],
  ),
  set(
    [
      "기분이 얼굴과 말에 바로 나오는 사람이에요.",
      "좋은 일엔 제일 크게 웃고 속상한 일엔 그 자리에서 티를 내요. 끝을 오래 끌지 않아서 풀리는 것도 빨라요.",
      "서운한 일이 생기면 그 자리에서 서운하다고 말해 버려요.",
      "농담이 선을 넘으면 표정이 바로 변해서 다들 알아채요.",
      "중요한 말은 얼굴을 보고 직접 해야 속이 시원해요.",
      "감정이 올라오면 목소리가 먼저 커지고 나중에 미안하다고 해요.",
      "속마음을 처음 만난 사람한테도 의외로 쉽게 꺼내 놓아요.",
    ],
    [
      "돈이 생기면 기분이 바로 씀씀이로 나오는 사람이에요.",
      "신나는 일이 있으면 그 자리에서 한턱을 내고 속상한 날엔 쇼핑으로 풀어요. 쓰고 나서 후회해도 뒤끝은 오래가지 않아요.",
      "월급날 저녁엔 친구들을 불러 밥을 사는 일이 잦아요.",
      "돈 빌려 달라는 말에 그 자리에서 된다 안 된다를 답해 버려요.",
      "더치페이 금액이 틀리면 바로 말해서 그 자리에서 맞춰요.",
      "기분이 가라앉은 날엔 장바구니가 평소보다 빨리 차요.",
      "수입이 몰린 달엔 쓸 곳부터 소문내고 보는 편이에요.",
    ],
  ),
];

const E02: Pair = [
  set(
    [
      "You polish what you want to say in your head before you say it.",
      "Even when you're angry you smile it off on the spot and sort it out at home. A few days later you bring it up so calmly that people are surprised.",
      "When something hurts, you write it in a notes app that night first.",
      "You laugh off a joke and only realize a day later that it stung.",
      "For important things, you'd rather send a carefully worded message than say it aloud.",
      "When a feeling rises, you step away for a moment to catch your breath.",
      "You open up about what you really think slowly, and only to one or two people.",
    ],
    [
      "You finish the math in your head before you say a word about money.",
      "Even when a lot comes in, you quietly work out where it should go without telling anyone. Once you've decided, you move through it fast.",
      "On a day you owe money, you open the budget sheet and make the numbers add up first.",
      "When a friend asks to borrow money, you can't answer on the spot and reply a day later.",
      "If a split bill comes out off, you let it go at the table and settle up separately later.",
      "Before a big purchase, you write down your reasons and only then pay.",
      "Even in a month when income piles up, you feel at ease only after deciding how much to spend.",
    ],
  ),
  set(
    [
      "Your mood shows up in your face and your words right away.",
      "You laugh loudest at good news and show it on the spot when something upsets you. You don't drag things out, so it blows over quickly too.",
      "When something hurts, you say so right there.",
      "When a joke crosses a line, your expression changes and everyone notices.",
      "For important things, you feel better saying them face to face.",
      "When a feeling rises, your voice gets louder first and the apology comes later.",
      "You share what you really think surprisingly easily, even with someone you just met.",
    ],
    [
      "When money comes in, your mood turns straight into spending.",
      "When something wonderful happens, you pick up the bill on the spot, and on a bad day you shop it off. You regret it afterward, but you don't hold on to it for long.",
      "On payday evening, you often call your friends over for dinner.",
      "When someone asks to borrow money, you say yes or no right there.",
      "If a split bill is wrong, you say so and fix it on the spot.",
      "On a low day, your cart fills up faster than usual.",
      "In a month when income piles up, you tend to tell everyone where it's going before you've spent it.",
    ],
  ),
];

export const SUBTYPE_SENTENCES_01_16: Readonly<
  Record<NarrateLocale, Readonly<Partial<Record<TypeKey, Pair>>>>
> = {
  ko: {
    "발산-순환-속전-확장-만기": K01,
    "발산-순환-속전-확장-조기": K02,
  },
  en: {
    "발산-순환-속전-확장-만기": E01,
    "발산-순환-속전-확장-조기": E02,
  },
};
