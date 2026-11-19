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

// ───── 3. 발산-순환-속전-심화-만기 (A4: 1 정리한 뒤 꺼냄 / 2 바로 말함) ─────

const K03: Pair = [
  set(
    [
      "가까운 사이일수록 마음을 정리할 시간을 먼저 챙기는 사람이에요.",
      "사람들 앞에선 밝은데 가족이나 오래 본 동료한테는 하고 싶은 말을 오래 묵혀 둬요. 다 정리되고 나면 한 문장으로 정확하게 말해요.",
      "회의에서 반대 의견이 있어도 일단 듣고 나중에 따로 말해요.",
      "부모님께 서운한 일이 있으면 며칠 지나서 차분히 꺼내요.",
      "팀원이 실수를 하면 그 자리에서는 넘기고 정리한 뒤에 짚어 줘요.",
      "화가 난 날엔 답장을 쓰다 지우고 다음 날 아침에 보내요.",
      "감정이 가라앉아야 비로소 무슨 일이 있었는지 말이 나와요.",
    ],
    [
      "돈 때문에 불편한 일은 마음속에서 정리한 뒤에야 꺼내는 사람이에요.",
      "한꺼번에 큰돈이 나가도 그 자리에선 별말 없이 넘어가요. 집에 와서 항목을 하나씩 따져 보고 필요하면 나중에 조용히 말해요.",
      "공동 경비가 이상하다 싶으면 영수증을 모아서 정리한 뒤에 물어봐요.",
      "가족 행사에 돈이 많이 드는 해엔 미리 혼자 예산을 짜 놓아요.",
      "월급이 들어온 날 고정으로 나갈 몫을 먼저 계산해 두는 편이에요.",
      "비싼 걸 사고 싶은 마음도 며칠 재워 두고 나서 결정해요.",
      "수입이 몰린 달에도 쓰기 전에 한 번 식히는 시간을 둬요.",
    ],
  ),
  set(
    [
      "가까운 사이일수록 마음을 거침없이 말하는 사람이에요.",
      "사람들 앞에서도 가족 앞에서도 느낀 대로 바로 말해요. 순간 튀어나온 말이 세게 꽂혀도 풀고 나면 뒤끝이 없어요.",
      "회의에서 반대 의견이 생기면 바로 손을 들고 말해요.",
      "부모님께 서운한 일이 있으면 그날 전화해서 말씀드려요.",
      "팀원이 실수를 하면 그 자리에서 짚어 주고 같이 고쳐요.",
      "화가 난 날엔 답장이 빠르고 길고 솔직해요.",
      "감정이 올라오면 숨기지 못하고 표정에 다 드러나요.",
    ],
    [
      "돈 때문에 불편한 일은 그 자리에서 바로 말하는 사람이에요.",
      "한꺼번에 큰돈이 나가면 아깝다는 말이 먼저 나와요. 말하고 나면 속이 풀려서 금방 다음 일로 넘어가요.",
      "공동 경비가 이상하다 싶으면 그 자리에서 영수증을 보자고 해요.",
      "가족 행사에 돈이 많이 드는 해엔 얼마씩 낼지부터 먼저 꺼내요.",
      "월급이 들어온 날 쓸 곳을 가족에게 바로 알려요.",
      "사고 싶은 마음이 들면 그 자리에서 사고 후련해해요.",
      "수입이 몰린 달엔 들어온 걸 주변에 바로 말해 버리곤 해요.",
    ],
  ),
];

const E03: Pair = [
  set(
    [
      "The closer someone is to you, the more time you give yourself to sort out your feelings.",
      "You're bright in front of people, but with family or longtime coworkers you let things sit for a while. When it's all sorted out, you say it exactly in one sentence.",
      "When you disagree in a meeting, you listen first and bring it up separately later.",
      "If your parents hurt your feelings, you raise it calmly a few days later.",
      "When a teammate slips up, you let it go on the spot and point it out once you've thought it through.",
      "On an angry day, you write a reply, delete it, and send it the next morning.",
      "Only once the feeling settles can you actually put what happened into words.",
    ],
    [
      "When money makes you uncomfortable, you work it out inside before you bring it up.",
      "Even when a big sum goes out at once, you say nothing at the time. At home you go through each item and, if needed, raise it quietly later.",
      "If a shared expense looks off, you collect the receipts and sort them before you ask.",
      "In a year when family events cost a lot, you plan the budget alone ahead of time.",
      "On payday, you work out the fixed costs first.",
      "Even a strong urge to buy something expensive gets a few days to cool before you decide.",
      "Even in a month when income piles up, you leave a cooling-off gap before you spend.",
    ],
  ),
  set(
    [
      "The closer someone is to you, the more openly you say what you feel.",
      "In front of people or family, you say it as you feel it. Even if a word that slipped out lands hard, you leave no grudge once it's cleared up.",
      "When you disagree in a meeting, your hand goes up and you say it.",
      "If your parents hurt your feelings, you call that same day and tell them.",
      "When a teammate slips up, you point it out on the spot and fix it together.",
      "On an angry day, your replies are fast, long and honest.",
      "When a feeling rises, you can't hide it and it shows on your face.",
    ],
    [
      "When money bothers you, you say so right then.",
      "When a big sum goes out all at once, the first thing out of your mouth is how much it hurts. Once you've said it, you feel better and move on quickly.",
      "If a shared expense looks off, you ask to see the receipt there and then.",
      "In a year when family events cost a lot, you bring up who pays how much first.",
      "On payday, you tell your family right away where it's going.",
      "When you feel like buying something, you buy it on the spot and feel relieved.",
      "In a month when income piles up, you tend to tell the people around you right away.",
    ],
  ),
];

// ───── 4. 발산-순환-속전-심화-조기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K04: Pair = [
  set(
    [
      "활발해 보여도 일과가 끝나면 혼자 문을 닫아야 힘이 차는 사람이에요.",
      "낮에는 앞장서서 일을 끌고 가는데 퇴근 후에는 연락을 줄여요. 조용한 저녁을 보내야 다음 날 다시 앞에 설 수 있어요.",
      "하루 종일 회의를 하고 나면 이어폰을 끼고 말 없이 걷고 싶어요.",
      "퇴근 후 회식 제안이 두 번 이어지면 한쪽은 정중히 빠져요.",
      "일 잘하는 사람이라는 말을 들어도 사실 혼자 정리하는 시간이 제일 좋아요.",
      "주말 약속이 연달아 잡히면 하루는 아무도 안 만나는 날로 비워 둬요.",
      "사무실에서 크게 웃고 난 날일수록 집에서는 말이 없어져요.",
    ],
    [
      "돈이 몰린 달에도 혼자 조용히 판단해서 쓰는 사람이에요.",
      "수입이 몰려 들어오면 동료한테 말하지 않고 혼자서 쓸 곳을 골라요. 같이 쓰자는 권유보다 내 계획이 먼저예요.",
      "성과급이 들어와도 회식을 크게 쏘기보다 혼자 쓸 곳을 정해요.",
      "동료가 같이 사자고 해도 혼자 비교해 보고 나서 정해요.",
      "큰돈이 움직이는 일일수록 사람들 모이는 자리 밖에서 결정해요.",
      "혼자 보낼 시간을 사는 데는 돈이 아깝지 않아요.",
      "돈이 몰렸다 비는 달에도 사람 없이 혼자 가계를 조용히 다시 짜요.",
    ],
  ),
  set(
    [
      "일하는 하루 내내 사람들 속에서 힘이 나는 사람이에요.",
      "점심시간부터 퇴근 후 약속까지 사람이 이어질수록 오히려 활기가 붙어요. 혼자 야근하는 날엔 눈에 띄게 처져요.",
      "하루 종일 회의를 하고 나서도 퇴근길에 누굴 불러서 한잔하고 싶어요.",
      "회식 제안이 두 번 이어져도 둘 다 간다고 해요.",
      "일 잘하는 사람이라는 말보다 같이 일하면 재밌다는 말이 더 좋아요.",
      "주말 약속이 연달아 잡혀도 오히려 몸이 가벼워져요.",
      "사무실에서 크게 웃고 난 날엔 집에 가서도 누구한테 전화를 걸어요.",
    ],
    [
      "돈이 몰린 달엔 사람들과 함께 쓰는 데서 기쁨을 느끼는 사람이에요.",
      "수입이 몰려 들어오면 동료들을 불러서 밥이든 술이든 한번 크게 써요. 같이 쓰고 나서 남는 얘기가 큰 보상이에요.",
      "성과급이 들어오면 팀 회식을 먼저 쏘고 나머지를 생각해요.",
      "동료가 같이 사자고 하면 이유를 따지기 전에 같이 산다고 해요.",
      "큰돈이 움직이는 일일수록 사람들 모인 자리에서 정해야 마음이 편해요.",
      "혼자 쓰는 돈보다 같이 쓰는 돈이 덜 아까워요.",
      "돈이 몰렸다 비는 달엔 사람들과 만나면서 다시 벌 구석을 찾아요.",
    ],
  ),
];

const E04: Pair = [
  set(
    [
      "You may look lively, but you only recharge when you shut the door once the workday ends.",
      "In the daytime you lead the way, and after work you cut back on contact. A quiet evening is what lets you step to the front again the next day.",
      "After a full day of meetings, you want to put in earphones and walk without a word.",
      "When a second after-work dinner is proposed in a row, you politely skip one.",
      "People call you good at your job, but the time you like best is sorting things out alone.",
      "When weekend plans stack up, you keep one day completely free of people.",
      "The harder you laughed in the office, the quieter you are at home.",
    ],
    [
      "Even in a month when money piles up, you quietly decide how to spend it by yourself.",
      "When income comes in a rush, you choose where it goes without telling coworkers. Your own plan comes before any invitation to spend together.",
      "Even when a performance bonus arrives, you pick something for yourself rather than treat the whole team.",
      "Even if a coworker suggests buying something together, you compare on your own before deciding.",
      "The bigger the money, the more you decide it away from the group.",
      "Paying for time alone never feels like a waste.",
      "Even in a month when money comes and goes, you quietly redo your budget by yourself.",
    ],
  ),
  set(
    [
      "You get your energy from being around people all through the workday.",
      "From lunch to after-work plans, the more people there are, the livelier you get. On a day you stay late alone, you visibly sag.",
      "After a full day of meetings, you still want to call someone for a drink on the way home.",
      "When a second after-work dinner is proposed in a row, you say yes to both.",
      "You'd rather hear that it's fun to work with you than that you're good at your job.",
      "When weekend plans stack up, your body feels lighter instead of heavier.",
      "On a day you laughed loudly in the office, you call someone as soon as you get home.",
    ],
    [
      "In a month when money piles up, you enjoy spending it with other people.",
      "When income comes in a rush, you call the coworkers over and treat them to a big meal or round. The stories that remain afterward are the real reward.",
      "When a performance bonus arrives, you treat the team first and think about the rest later.",
      "When a coworker suggests buying something together, you say yes before weighing it.",
      "The bigger the money, the more comfortable you are deciding it with people around.",
      "Money spent together stings less than money spent alone.",
      "In a month when money comes and goes, you look for the next way to earn by meeting people.",
    ],
  ),
];

export const SUBTYPE_SENTENCES_01_16: Readonly<
  Record<NarrateLocale, Readonly<Partial<Record<TypeKey, Pair>>>>
> = {
  ko: {
    "발산-순환-속전-확장-만기": K01,
    "발산-순환-속전-확장-조기": K02,
    "발산-순환-속전-심화-만기": K03,
    "발산-순환-속전-심화-조기": K04,
  },
  en: {
    "발산-순환-속전-확장-만기": E01,
    "발산-순환-속전-확장-조기": E02,
    "발산-순환-속전-심화-만기": E03,
    "발산-순환-속전-심화-조기": E04,
  },
};
