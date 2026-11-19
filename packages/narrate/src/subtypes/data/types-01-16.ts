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

// ───── 5. 발산-순환-만전-확장-만기 (B3: 1 원금을 지키는 쪽 / 2 위험을 감수하는 쪽) ─────

const K05: Pair = [
  set(
    [
      "신나게 움직이다가도 잃을 수 있는 건 미리 따져 보는 사람이에요.",
      "새로운 일에 눈을 반짝이면서도 발을 들이기 전에 최악의 경우를 한 번 그려 봐요. 그래서 크게 넘어지는 일은 드물어요.",
      "처음 가 보는 곳은 돌아올 길을 알아 둔 다음에 마음 놓고 즐겨요.",
      "재밌어 보이는 제안을 받아도 조건을 한 줄씩 읽어 보고 답해요.",
      "모험적인 계획엔 항상 대안 하나를 같이 세워 둬요.",
      "남들이 다 한다는 일도 내가 잃을 게 뭔지 알고 나서 움직여요.",
      "재미와 안전 사이에서 선을 정해 두고 그 안에서 마음껏 놀아요.",
    ],
    [
      "돈이 오가는 시기에도 지킬 몫을 먼저 떼어 두는 사람이에요.",
      "수입이 몰려 들어오는 달에는 먼저 남겨 둘 만큼부터 따로 빼요. 나머지는 마음 편히 쓰고 돌려도 부담이 없어요.",
      "월급날 가장 먼저 하는 일이 통장 쪼개기예요.",
      "크게 벌 수 있다는 얘기를 들어도 잃으면 얼마인지부터 물어봐요.",
      "돈이 뜸한 달을 대비한 몫을 늘 따로 두고 건드리지 않아요.",
      "친구가 같이 돈을 걸자는 일엔 한 발 물러서서 구경해요.",
      "수입이 들쭉날쭉해도 최소한 나가는 돈은 반드시 막아 둬요.",
    ],
  ),
  set(
    [
      "신나는 일이 보이면 잃을 수 있다는 걱정보다 해 볼 마음이 앞서는 사람이에요.",
      "성공할 확률이 낮아도 잘되면 크게 달라지는 일에 마음이 가요. 넘어져도 이야깃거리가 생겼다며 다시 일어나요.",
      "처음 가 보는 곳은 길을 잃을 각오를 하고 일단 들어가요.",
      "재밌어 보이는 제안을 받으면 조건은 하면서 보자고 해요.",
      "모험적인 계획엔 대안 없이 한 길로 밀어붙이는 편이에요.",
      "남들이 아직 안 한 일이라는 말에 오히려 눈이 반짝여요.",
      "안전한 길만 가면 답답해서 일부러 한 번은 선을 넘어 봐요.",
    ],
    [
      "돈이 오가는 시기엔 크게 걸어야 직성이 풀리는 사람이에요.",
      "수입이 몰려 들어오는 달에는 확률이 낮아도 터지면 큰 곳에 마음이 가요. 잃어도 이번엔 이렇게 배웠다고 넘겨요.",
      "월급날 가장 먼저 하는 일이 어디에 크게 걸어 볼지 떠올리는 거예요.",
      "크게 벌 수 있다는 얘기를 들으면 얼마를 벌지부터 물어봐요.",
      "돈이 뜸한 달이 와도 다음 기회를 위해 쓸 수 있는 몫을 열어 둬요.",
      "친구가 같이 돈을 걸자고 하면 이유를 듣기도 전에 반은 넘어가요.",
      "수입이 들쭉날쭉해도 오히려 판이 커지는 쪽을 좋아해요.",
    ],
  ),
];

const E05: Pair = [
  set(
    [
      "Even while you're moving eagerly, you tally up what could be lost first.",
      "You light up at something new, yet before stepping in you picture the worst case once. That's why you rarely fall hard.",
      "In a place you've never been, you learn the way back before you relax and enjoy it.",
      "Even when a fun-looking offer comes in, you read the terms line by line before answering.",
      "Every adventurous plan comes with a backup plan beside it.",
      "Even for something everyone is doing, you move only after you know what you stand to lose.",
      "You set a line between fun and safe, and play to the fullest within it.",
    ],
    [
      "Even when money is moving, you set aside the part to protect first.",
      "In a month when income piles up, you separate what you'll keep before anything else. The rest you can spend or put to work without any weight on your mind.",
      "The first thing you do on payday is split your account.",
      "Even when you hear you could make a lot, you ask first how much you could lose.",
      "You always keep a separate share for thin months and never touch it.",
      "When a friend wants to put money in together, you step back and watch.",
      "Even when income swings, you make sure the bare minimum going out is covered.",
    ],
  ),
  set(
    [
      "When something exciting shows up, your wish to try it comes before any worry about losing.",
      "You're drawn to things with long odds that would change everything if they work. Even when you fall, you get back up saying at least you have a story.",
      "In a place you've never been, you walk in ready to get lost.",
      "When a fun-looking offer comes in, you say let's sort out the terms as we go.",
      "On an adventurous plan, you tend to push down one road with no backup.",
      "When someone says nobody has done it yet, your eyes light up.",
      "If you only take the safe road, you feel stifled, so you step over the line on purpose once in a while.",
    ],
    [
      "When money is moving, you only feel satisfied when you bet big.",
      "In a month when income piles up, you're drawn to long shots with a large payoff. Even when you lose, you shrug and say that's what you learned this time.",
      "The first thing you do on payday is think about where to put in big.",
      "When you hear you could make a lot, you ask first how much you'd make.",
      "Even in a thin month, you leave some room to spend on the next chance.",
      "When a friend wants to put money in together, you're half sold before hearing why.",
      "Even when income swings, you actually like it when the stakes get bigger.",
    ],
  ),
];

// ───── 6. 발산-순환-만전-확장-조기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K06: Pair = [
  set(
    [
      "새로운 사람은 좋아하지만 충전은 꼭 혼자 있는 시간에 하는 사람이에요.",
      "새 모임에 나가서 이야기도 잘 나누고 돌아오는 길엔 완전히 지쳐 있어요. 다음 모임까지 혼자 쉴 시간이 있어야 계속 나갈 수 있어요.",
      "동호회 첫 모임은 재밌게 다녀와도 다음 날 하루는 아무 약속도 안 잡아요.",
      "새로 알게 된 사람과 친해지고 싶어도 연락은 일주일에 한두 번이 편해요.",
      "낯선 사람들 속에서 활기차 보이는 날은 집에서 말 한마디 안 할 때가 많아요.",
      "함께 하는 여행도 하루쯤은 혼자 걷는 시간이 꼭 필요해요.",
      "인맥이 넓다는 말을 들어도 마음 놓고 쉬는 곳은 내 방이에요.",
    ],
    [
      "새로운 일에 돈을 쓰더라도 혼자 조용히 결정하는 사람이에요.",
      "돈이 몰려 들어오면 새로운 배움이나 장비에 쓰지만 누구한테도 의논하지 않아요. 혼자 비교하고 혼자 결제해야 후회가 적어요.",
      "새 동호회에 필요한 장비는 혼자 후기를 며칠씩 찾아보고 골라요.",
      "회비나 모임 비용이 부담스러운 모임이면 조용히 빠져나가요.",
      "큰돈을 쓰기 전엔 아무도 없는 시간에 가계부를 열어 봐요.",
      "수입이 몰린 달엔 혼자 즐길 수 있는 곳에 먼저 써요.",
      "돈이 뜸한 달엔 사람 만나는 비용부터 줄이고 혼자 보내요.",
    ],
  ),
  set(
    [
      "새로운 사람을 만날수록 힘이 나는 사람이에요.",
      "새 모임에 나가면 첫날부터 연락처를 몇 개씩 받아 와요. 돌아오는 길에도 에너지가 남아서 다음 약속을 먼저 잡아요.",
      "동호회 첫 모임이 끝나면 바로 다음 주 모임부터 챙겨요.",
      "새로 알게 된 사람과는 날마다 메시지를 주고받아도 즐거워요.",
      "낯선 사람들 속에서 활기찬 날은 집에 와서도 누구한테 얘기하고 싶어요.",
      "함께 하는 여행은 하루 종일 같이 다녀야 제일 좋아요.",
      "인맥이 넓다는 말을 들으면 그 말대로 사람 사이에서 쉬어요.",
    ],
    [
      "새로운 일에 돈을 쓸 땐 사람들과 같이 쓰는 걸 좋아하는 사람이에요.",
      "돈이 몰려 들어오면 같이 배울 사람을 모아 한꺼번에 등록하고는 해요. 사람들과 함께하면 돈이 덜 아깝고 더 오래 하게 돼요.",
      "새 동호회에 필요한 장비는 먼저 하고 있는 사람한테 물어서 같이 사요.",
      "회비나 모임 비용은 사람 만나는 값이라 생각해서 아끼지 않아요.",
      "큰돈을 쓰기 전엔 사람들한테 의견부터 물어봐요.",
      "수입이 몰린 달엔 사람이 많은 곳에 먼저 써요.",
      "돈이 뜸한 달에도 사람 만나는 비용만큼은 마지막까지 남겨요.",
    ],
  ),
];

const E06: Pair = [
  set(
    [
      "You like meeting new people, but you recharge only in time alone.",
      "You go to a new group, talk well, and come home completely spent. You can keep going only if you have time to rest alone before the next one.",
      "Even after a fun first club meeting, you keep the next day free of any plans.",
      "Even when you want to get close to someone new, once or twice a week is the right amount of contact.",
      "On days you seem energetic among strangers, you often say nothing at home.",
      "Even on a trip with others, you need at least a day of walking by yourself.",
      "People say you know everyone, but the place you truly relax is your own room.",
    ],
    [
      "Even when you spend on something new, you decide it quietly by yourself.",
      "When money comes in a rush, you put it into a class or gear without asking anyone. You regret less when you compare alone and pay alone.",
      "For gear a new club needs, you read reviews alone for days before choosing.",
      "If dues or group costs feel heavy, you quietly slip out of the group.",
      "Before a big purchase, you open your budget in a time when nobody is around.",
      "In a month when money piles up, you spend first on something you can enjoy alone.",
      "In a thin month, you cut meeting-up costs first and spend the time alone.",
    ],
  ),
  set(
    [
      "The more new people you meet, the more energy you have.",
      "At a new group, you come away with a few contacts on the first day. You still have energy on the way home, so you set up the next meetup first.",
      "As soon as the first club meeting ends, you start planning for next week's.",
      "Even trading messages every day with someone new is fun for you.",
      "On days you're lively among strangers, you want to tell someone about it when you get home.",
      "On a trip with others, being together all day is the best part.",
      "When people say you know everyone, you take that to heart and rest among people.",
    ],
    [
      "When you spend on something new, you like to spend it together with others.",
      "When money comes in a rush, you gather people to learn with and sign up all at once. Doing it together makes the money feel lighter and you keep at it longer.",
      "For gear a new club needs, you ask someone already in it and buy together.",
      "You treat dues and group costs as the price of meeting people and don't skimp.",
      "Before a big purchase, you ask people what they think first.",
      "In a month when money piles up, you spend first where there are lots of people.",
      "Even in a thin month, meeting-up money is the last thing to go.",
    ],
  ),
];

// ───── 7. 발산-순환-만전-심화-만기 (A3: 1 한곳에 오래 머묾 / 2 새 곳으로 옮겨 다님) ─────

const K07: Pair = [
  set(
    [
      "같은 동네 같은 단골집에서 편안함을 느끼는 사람이에요.",
      "사람들과 어울리는 걸 좋아해도 늘 돌아오는 자리가 정해져 있어요. 한곳에 오래 있을수록 사람과 일이 깊어져서 신뢰를 얻어요.",
      "십 년 넘게 다닌 미용실이나 식당이 있어요.",
      "이사 얘기가 나오면 짐 싸는 것보다 동네 사람들과 헤어지는 게 먼저 걸려요.",
      "같은 곳에서 오래 일한 덕에 그 자리에서 믿을 만한 사람으로 통해요.",
      "여행을 가도 마음에 든 숙소에 다음 해에 또 가요.",
      "자리를 옮기고 나면 한동안 마음 붙일 곳을 못 찾아 헤매요.",
    ],
    [
      "돈이 오가는 일도 오래 알고 지낸 곳에서 하는 사람이에요.",
      "수입이 몰려 들어와도 새 곳을 찾기보다 단골이나 아는 사람에게 써요. 오래 거래한 곳에서는 덤도 받고 믿고 맡길 수 있어요.",
      "물건은 늘 가던 가게에서 사는 게 마음이 편해요.",
      "이사나 이직 때문에 드는 돈이 부담이라 한곳에 오래 머물러요.",
      "오래 거래한 사람이 알려 주는 정보를 제일 믿어요.",
      "자주 가는 곳에서는 외상처럼 믿고 맡겨 주는 경우도 있어요.",
      "수입이 몰린 달에도 쓰는 곳은 거의 같아서 지출 패턴이 눈에 보여요.",
    ],
  ),
  set(
    [
      "한곳에 오래 있으면 시들해져서 새 곳을 찾아 나서는 사람이에요.",
      "사람들과 어울리는 건 좋아하지만 같은 자리가 반복되면 답답해져요. 환경이 바뀌면 표정도 손도 빨라져서 새 판에서 더 빛나요.",
      "가던 가게도 몇 번 가면 다른 곳을 찾아보고 싶어져요.",
      "이사 얘기가 나오면 짐 싸는 설렘이 동네 사람들과 헤어지는 아쉬움보다 커요.",
      "같은 곳에서 오래 일하면 몸이 근질거려서 자리를 옮기고 싶어져요.",
      "여행을 가면 같은 숙소를 다시 가는 일은 거의 없어요.",
      "자리를 옮기고 나면 일주일 안에 새 단골을 만들어요.",
    ],
    [
      "돈이 오가는 일도 새로운 곳으로 옮겨 다니며 하는 사람이에요.",
      "수입이 몰려 들어오면 새로 생긴 곳이나 낯선 방법에 먼저 써 봐요. 옮겨 다니면서 알게 된 정보가 돈이 될 때가 많아요.",
      "물건은 새로 생긴 가게나 다른 지역의 가게에서 사 보는 편이에요.",
      "이사나 이직으로 드는 돈은 새 출발의 값으로 여겨서 덜 아까워요.",
      "처음 만난 사람이 알려 준 정보도 일단 들어 봐요.",
      "새로운 곳에서는 첫 방문 혜택을 챙기는 재미가 있어요.",
      "수입이 몰린 달마다 쓰는 곳이 달라서 지출 패턴을 잡기 어려워요.",
    ],
  ),
];

const E07: Pair = [
  set(
    [
      "You feel at ease in the same neighborhood and the same regular spots.",
      "You love being with people, but there's always a place you come back to. The longer you stay in one place, the deeper your people and your work get, and you earn trust.",
      "You've been going to the same salon or restaurant for over ten years.",
      "When moving comes up, leaving the neighbors weighs on you more than packing.",
      "Because you've worked in one place so long, you're the one people count on there.",
      "Even on trips, you return to the same lodging you liked the year before.",
      "After a move, you wander for a while before you find a place to settle in.",
    ],
    [
      "You do your money business with places you've known for a long time.",
      "Even when income piles up, you spend at regular spots and with people you know instead of hunting for new ones. Places you've dealt with for years give you extras and you can trust them.",
      "You feel better buying from the shop you always go to.",
      "Moves and job changes cost money, so you stay put for a long time.",
      "You trust information from people you've dealt with for years most.",
      "At places you visit often, they sometimes let you pay later on trust.",
      "Even in a month when income piles up, you spend in much the same places, so your pattern is easy to see.",
    ],
  ),
  set(
    [
      "When you stay in one place too long you wilt, so you go looking for somewhere new.",
      "You like being with people, but a repeating setting makes you restless. Once your surroundings change, your face and hands both speed up and you shine in the new place.",
      "After a few visits to a shop, you start wanting to find another one.",
      "When moving comes up, the excitement of packing is bigger than the sadness of leaving the neighbors.",
      "When you've worked in one place for long, you get itchy and want to switch.",
      "On trips, you almost never go back to the same lodging.",
      "Within a week of moving, you've found new regular spots.",
    ],
    [
      "You do your money business by moving around to new places.",
      "When income piles up, you try newly opened places and unfamiliar methods first. Information you pick up while moving around often turns into money.",
      "You tend to buy from newly opened shops or shops in a different area.",
      "You count the cost of moves and job changes as the price of a fresh start, so it stings less.",
      "You listen to tips from people you've just met.",
      "In new places, you enjoy catching first-visit deals.",
      "The places you spend change every month income piles up, so your pattern is hard to pin down.",
    ],
  ),
];

// ───── 8. 발산-순환-만전-심화-조기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K08: Pair = [
  set(
    [
      "친구도 애인도 좋지만 혼자 있는 시간이 있어야 마음이 정리되는 사람이에요.",
      "가까운 사람 곁에서도 활기차게 웃다가 어느 순간 혼자가 되고 싶어져요. 그 시간이 지나면 더 다정한 모습으로 돌아와요.",
      "애인과 보내는 주말이 이어지면 평일 저녁 하루는 혼자 보내고 싶어요.",
      "친구들 단체 대화방은 읽기만 하고 답은 한참 뒤에 달아요.",
      "깊은 이야기를 나눈 날일수록 집에 와서 한참 가만히 있어요.",
      "혼자 있다고 하면 무슨 일 있냐고 걱정하는 사람이 많아요.",
      "사람이 많은 연말 모임 뒤에는 며칠 연락을 쉬어야 회복돼요.",
    ],
    [
      "친한 사람과 돈을 쓰다가도 혼자 쓰는 시간이 따로 필요한 사람이에요.",
      "수입이 몰려 들어오면 친구나 애인과 쓰고 나서 남은 건 혼자만의 시간에 써요. 혼자 쓰는 몫을 챙겨 둬야 마음이 안 지쳐요.",
      "모임에서 크게 한턱을 내고 나면 며칠은 혼자 소박하게 지내요.",
      "애인 선물은 오래 고르고 내 것은 혼자 조용히 사요.",
      "친구들과 여행 경비를 나누고도 혼자 쓸 용돈은 따로 빼 둬요.",
      "돈이 몰렸다 비는 달엔 사람 만나는 횟수부터 조정해요.",
      "큰돈이 들어오면 사람들 몰래 먼저 혼자 계획을 세워요.",
    ],
  ),
  set(
    [
      "친구든 애인이든 곁에 사람이 있어야 마음이 차오르는 사람이에요.",
      "가까운 사람과 있을 때 가장 환하게 웃고 그 에너지로 일주일을 버텨요. 혼자 있는 날이 길어지면 쉽게 가라앉아요.",
      "애인과 보내는 주말이 이어져도 평일 저녁에 친구를 또 불러요.",
      "친구들 단체 대화방엔 읽자마자 답을 달아요.",
      "깊은 이야기를 나눈 날일수록 집에 와서도 계속 연락을 이어 가요.",
      "혼자 있는 시간이 길어지면 먼저 누구한테라도 연락해요.",
      "사람이 많은 연말 모임 뒤에는 오히려 더 놀고 싶어져요.",
    ],
    [
      "친한 사람들과 돈을 쓸 때 가장 흥이 나는 사람이에요.",
      "수입이 몰려 들어오면 친구나 애인과 함께 쓰는 데 먼저 나눠요. 같이 쓴 기억이 남아야 돈이 제값을 했다고 느껴요.",
      "모임에서 크게 한턱을 내고 나면 다음 모임이 더 기다려져요.",
      "애인 선물도 친구 선물도 고르는 시간이 즐거워서 자주 사요.",
      "친구들과 여행 경비를 나누면 혼자 쓸 용돈은 따로 안 빼도 불안하지 않아요.",
      "돈이 몰렸다 비는 달에도 사람 만나는 횟수는 줄이지 않으려 해요.",
      "큰돈이 들어오면 사람들한테 제일 먼저 소식을 전해요.",
    ],
  ),
];

const E08: Pair = [
  set(
    [
      "You love your friends and your partner, but your mind only settles when you have time alone.",
      "Even beside someone close you laugh brightly, then at some point you want to be alone. After that time, you come back even warmer.",
      "After weekends with your partner pile up, you want one weeknight to yourself.",
      "You read the friends' group chat and reply a long while later.",
      "The deeper the conversation you had, the longer you sit quietly at home afterward.",
      "Many people worry something is wrong when you say you're staying in alone.",
      "After a crowded year-end party, you need a few days off contact to recover.",
    ],
    [
      "You spend money with close people, but you also need a share for yourself.",
      "When income piles up, you spend it with friends or your partner first and put what's left into time alone. Keeping a share just for yourself keeps you from wearing out.",
      "After treating everyone at a get-together, you live simply and alone for a few days.",
      "You take ages choosing a gift for your partner and buy your own things quietly by yourself.",
      "Even after splitting a trip with friends, you keep pocket money aside to spend alone.",
      "In a month when money comes and goes, you adjust how often you meet people first.",
      "When a big sum arrives, you make a plan on your own before telling anyone.",
    ],
  ),
  set(
    [
      "You feel full only when someone, friend or partner, is by your side.",
      "You smile brightest around close people and get through the week on that energy. When days alone stretch on, you sink easily.",
      "Even when weekends with your partner stack up, you call a friend over on weeknights too.",
      "In the friends' group chat, you reply as soon as you read.",
      "The deeper the conversation you had, the more you keep texting at home afterward.",
      "When time alone gets long, you reach out to somebody first.",
      "After a crowded year-end party, you want to go out even more.",
    ],
    [
      "You're happiest when you spend money with the people you're close to.",
      "When income piles up, you share it first by spending with friends or your partner. Only when there's a memory of spending together does the money feel well spent.",
      "After treating everyone at a get-together, you look forward to the next one even more.",
      "You enjoy picking gifts for your partner and friends so much that you buy often.",
      "When you split a trip with friends, you don't feel anxious without separate pocket money.",
      "Even in a month when money comes and goes, you try not to cut back on seeing people.",
      "When a big sum arrives, the first thing you do is tell the people around you.",
    ],
  ),
];

// ───── 9. 발산-축적-속전-확장-만기 (B2: 1 모아 두는 쪽 / 2 굴려서 키우는 쪽) ─────

const K09: Pair = [
  set(
    [
      "나서길 좋아해도 손에 쥔 건 꼭 쥐고 있는 사람이에요.",
      "여럿이 있을 땐 분위기를 이끌고 돈 앞에서는 차분해져요. 한 번 모으기 시작하면 목표 금액까지 쉬지 않고 가요.",
      "친구들 사이에서 가장 먼저 목돈을 만든 사람이라는 소리를 들어요.",
      "새 일을 시작할 때도 이미 모아 둔 돈으로 해결하려고 해요.",
      "신나게 놀다가도 월말이 되면 통장부터 확인해요.",
      "무슨 일이 생겨도 믿을 구석이 있어서 표정에 여유가 있어요.",
      "쌓여 가는 숫자를 보는 게 취미 같은 일이에요.",
    ],
    [
      "들어온 돈을 차곡차곡 모아 두는 데서 힘을 얻는 사람이에요.",
      "월급이 들어오면 쓸 몫을 빼고 나머지는 손대지 않아요. 잔고가 늘어나는 걸 보면 마음이 든든해서 다시 아끼게 돼요.",
      "남들이 이것저것 시도하는 동안 나는 통장에 쌓인 숫자를 믿어요.",
      "큰 지출이 생겨도 따로 모은 돈에서 해결하는 일이 많아요.",
      "돈을 굴리자는 제안엔 일단 내 통장부터 확인하고 대답해요.",
      "모은 돈이 일정 선을 넘으면 그때서야 조금 써도 되겠다고 생각해요.",
      "쓸 곳이 있어도 돈이 줄어드는 게 불편해서 한 번 더 고민해요.",
    ],
  ),
  set(
    [
      "나서길 좋아하고 돈도 움직이게 해서 키우는 사람이에요.",
      "여럿이 있을 땐 분위기를 이끌고 돈 앞에서도 가만있지 못해요. 모아 둔 돈을 이리저리 돌려서 늘리는 데서 재미를 느껴요.",
      "친구들 사이에서 돈 얘기가 나오면 늘 새로운 방법을 아는 사람으로 통해요.",
      "새 일을 시작할 때 모아 둔 돈을 종잣돈 삼아 판을 키워요.",
      "신나게 놀다가도 월말이 되면 돈이 어디서 일하고 있는지 점검해요.",
      "잔고는 적어도 여기저기 넣어 둔 돈이 꽤 돼서 든든해요.",
      "돈이 돌아다니면서 늘어나는 걸 보는 게 취미 같은 일이에요.",
    ],
    [
      "들어온 돈을 굴려서 키우는 데서 힘을 얻는 사람이에요.",
      "월급이 들어오면 쓸 몫을 빼고 나머지는 어디에 돌릴지 궁리해요. 돈을 쓰고 나면 이상하게 그만큼 다시 들어와서 겁이 덜 나요.",
      "남들이 통장만 불리는 동안 나는 돈이 돌 수 있는 길을 찾아요.",
      "큰 지출이 생겨도 다시 벌 구석을 찾아서 메꿔요.",
      "돈을 굴리자는 제안엔 일단 어떻게 돌아가는지부터 물어봐요.",
      "잔고가 늘면 쉬게 두기보다 다음에 돌릴 곳을 찾아요.",
      "쓸 곳이 있으면 쓰는 만큼 다시 벌면 된다고 생각해요.",
    ],
  ),
];

const E09: Pair = [
  set(
    [
      "You love stepping up, but you hold tight to what's in your hands.",
      "In a group, you lead the mood and then become calm in front of money. Once you start saving, you keep going without a break until the target.",
      "Among friends, you're the one known for having built a lump sum first.",
      "Even when you start something new, you try to cover it with money you've already saved.",
      "Even in the middle of a good time, you check your account when the month ends.",
      "Whatever happens, you have something to fall back on, so your face stays relaxed.",
      "Watching the number pile up is practically a hobby.",
    ],
    [
      "You draw strength from putting the money that comes in away bit by bit.",
      "When your pay arrives, you take out what you'll spend and don't touch the rest. Seeing the balance grow reassures you, which makes you save even more.",
      "While others try one thing after another, you trust the number piling up in your account.",
      "When a big expense appears, you often cover it from the money you set aside.",
      "When someone suggests putting money to work, you check your own account first before answering.",
      "Only after your savings pass a certain line do you think it's okay to spend a little.",
      "Even when you have somewhere to spend, you hesitate once more because shrinking money bothers you.",
    ],
  ),
  set(
    [
      "You love stepping up, and you like to keep money moving so it grows.",
      "In a group, you lead the mood, and in front of money you can't sit still either. You enjoy turning what you've saved around to make it bigger.",
      "When money comes up among friends, you're known as the one who always knows a new way.",
      "When you start something new, you use savings as seed money and make it bigger.",
      "Even in the middle of a good time, you check at month's end where your money is working.",
      "Your balance is small, but the money you've placed here and there adds up, which steadies you.",
      "Watching money grow as it travels around is practically a hobby.",
    ],
    [
      "You draw strength from putting the money that comes in to work so it grows.",
      "When your pay arrives, you take out what you'll spend and think about where to turn the rest. Somehow after you spend, as much comes back, so you're less afraid.",
      "While others only grow their account, you look for paths for money to travel.",
      "Even when a big expense appears, you find another way to earn and cover it.",
      "When someone suggests putting money to work, you first ask how it actually runs.",
      "When your balance grows, you look for the next place to put it rather than let it rest.",
      "If there's something to spend on, you figure you'll just earn it back.",
    ],
  ),
];

// ───── 10. 발산-축적-속전-확장-조기 (B1: 1 수입이 일정한 쪽 / 2 몰렸다 비었다 하는 쪽) ─────

const K10: Pair = [
  set(
    [
      "활발하게 움직여도 하루의 틀은 일정하게 지키는 사람이에요.",
      "사람 만나고 일 벌이는 건 좋아해도 출근 시간과 식사 시간은 늘 비슷해요. 같은 리듬이 있어야 마음 놓고 새로운 걸 시도해요.",
      "주말에 약속이 많아도 일요일 밤에는 월요일 준비를 해 둬요.",
      "새로운 일을 벌여도 본업의 시간은 건드리지 않아요.",
      "매달 같은 날 같은 일을 하는 루틴이 오히려 편해요.",
      "갑자기 일정이 바뀌면 활발한 사람이라도 한참 정리가 필요해요.",
      "하루 일과가 어긋난 날엔 이유 없이 불안해요.",
    ],
    [
      "정해진 날 정해진 만큼 들어오는 돈이 있어야 마음이 놓이는 사람이에요.",
      "월급처럼 때가 일정한 수입이 있으면 거기에 맞춰 적금도 생활비도 척척 짜요. 모아 두는 힘이 이 안정에서 나와요.",
      "한 달 수입을 물으면 바로 숫자로 대답할 수 있어요.",
      "부업을 하더라도 본업 월급이 밑바탕에 있어야 해요.",
      "자동이체 날짜를 월급날 다음 날로 맞춰 두면 마음이 편해요.",
      "수입이 들쭉날쭉한 일은 아무리 좋아 보여도 선뜻 못 해요.",
      "같은 금액이 꾸준히 들어올 때 저축 계획이 제일 잘 지켜져요.",
    ],
  ),
  set(
    [
      "그날그날 판이 달라지는 걸 오히려 즐기는 사람이에요.",
      "사람 만나고 일 벌이는 걸 좋아하고 하루의 틀은 그때그때 바뀌어요. 바쁜 날과 한가한 날의 차이가 커도 크게 개의치 않아요.",
      "주말에 약속이 많으면 일요일 밤에도 일정이 이어져요.",
      "새로운 일을 벌이면 본업의 시간도 거기에 맞춰 바꿔요.",
      "매달 다른 일이 들어오는 게 오히려 신이 나요.",
      "일정이 갑자기 바뀌면 오히려 의욕이 생겨요.",
      "하루 일과가 어긋난 날엔 뜻밖의 기회를 만나기도 해요.",
    ],
    [
      "돈이 한꺼번에 몰려 들어왔다가 한동안 뜸해도 크게 놀라지 않는 사람이에요.",
      "한 군데서만 버는 걸로는 성에 안 차서 여러 곳에서 돈을 만들어요. 많이 들어온 달과 빈 달의 차이가 커서 계획은 시기에 맞춰 바꿔요.",
      "한 달 수입을 물으면 이번 달은 이렇고 지난달은 저랬다고 설명해요.",
      "본업 외의 일에서 더 쏠쏠하게 버는 때가 있어요.",
      "큰 입금이 들어오는 날을 기준으로 지출 날짜를 정해요.",
      "수입이 일정한 일은 안정적이어도 조금 답답하게 느껴져요.",
      "돈이 몰린 달엔 바로 뜸한 달 몫을 따로 빼 두려 해요.",
    ],
  ),
];

const E10: Pair = [
  set(
    [
      "You move energetically, but you keep the frame of your day steady.",
      "You like meeting people and starting things, yet your start time and mealtimes are always about the same. With that same rhythm, you feel free to try something new.",
      "Even when the weekend is full of plans, you set up for Monday on Sunday night.",
      "Even when you start something new, you leave your main job's hours alone.",
      "A routine of doing the same thing on the same day each month actually feels comfortable.",
      "Even an outgoing person needs a good while to reorganize when the schedule suddenly changes.",
      "On a day when your routine slips, you feel uneasy for no reason.",
    ],
    [
      "You feel secure only when money arrives on a set day in a set amount.",
      "With income that comes on a fixed schedule, like a salary, you fit savings and living costs around it smoothly. Your power to save comes from this stability.",
      "If someone asks your monthly income, you can answer in numbers right away.",
      "Even when you take a side gig, you need your main salary underneath it.",
      "You feel at ease when auto-transfers fall the day after payday.",
      "You can't bring yourself to take on work with uneven income, however good it looks.",
      "Your savings plan holds best when the same amount comes in steadily.",
    ],
  ),
  set(
    [
      "You actually enjoy it when each day turns out different.",
      "You like meeting people and starting things, and the frame of your day shifts as needed. Even with a big gap between busy and slow days, it doesn't bother you much.",
      "When the weekend is full of plans, your schedule runs on into Sunday night.",
      "When you start something new, you change your main job's hours to fit.",
      "Different work coming in every month actually excites you.",
      "When the schedule suddenly changes, you actually get more motivated.",
      "On a day when your routine slips, you sometimes run into an unexpected chance.",
    ],
    [
      "You aren't shaken when money floods in all at once and then goes quiet for a while.",
      "Earning in only one place isn't enough for you, so you make money in several. The gap between a big month and an empty one is wide, so you shift your plans to fit the season.",
      "If someone asks your monthly income, you explain that this month was like this and last month like that.",
      "There are times you earn more from work outside your main job.",
      "You set spending dates based on the day a big deposit arrives.",
      "Work with steady income may be stable but feels a bit confining.",
      "In a month when money piles up, you try to set aside the share for the quiet month right away.",
    ],
  ),
];

// ───── 12. 발산-축적-속전-심화-조기 (A2: 1 지켜보다 들어감 / 2 먼저 움직임) ─────

const K12: Pair = [
  set(
    [
      "팀에서 목소리는 큰데 막상 판이 벌어지면 한 걸음 물러나 보는 사람이에요.",
      "아이디어를 말하는 건 빠르지만 실제로 손을 대는 건 다른 사람이 길을 낸 뒤예요. 한 번 들어가면 끝까지 깊게 파고들어서 믿음을 얻어요.",
      "새 프로젝트가 나오면 다들 지원할 때까지 며칠은 상황을 봐요.",
      "동네에 모임이 생기면 몇 번 지켜본 뒤에야 가입해요.",
      "회의에서 의견을 물으면 한 번 정리하고 나서 짧게 답해요.",
      "처음 해 보는 일은 먼저 해 본 사람에게 순서부터 물어요.",
      "일단 해 보자는 분위기엔 조건부터 확인하고 따라가요.",
    ],
    [
      "돈이 걸린 일에서는 남들이 움직인 뒤에야 따라가는 사람이에요.",
      "새로운 지출이나 모임 회비 앞에서 한 번쯤 주변이 어떻게 하는지 살펴봐요. 확인을 마치면 이미 모아 둔 돈 안에서만 움직여서 크게 흔들리지 않아요.",
      "공동 구매는 주문이 몇 건 쌓인 걸 확인한 뒤에 참여해요.",
      "새로운 정기 결제는 한 달 쓰고 있는 사람의 후기를 듣고 나서 시작해요.",
      "친구가 돈 되는 일이라며 권해도 일단 지켜보겠다고 해요.",
      "큰 지출은 한 번에 결정하지 않고 몇 주 동안 지켜보다 정해요.",
      "모아 둔 돈에 손대기 전에 다른 방법이 없는지 몇 번을 따져 봐요.",
    ],
  ),
  set(
    [
      "팀에서 목소리도 크고 판이 벌어지면 제일 먼저 뛰어드는 사람이에요.",
      "아이디어를 말하자마자 직접 손을 대서 길을 내요. 한번 맡은 일은 끝까지 깊게 파고들어서 믿음을 얻어요.",
      "새 프로젝트가 나오면 공지가 뜨자마자 지원서부터 써요.",
      "동네에 모임이 생기면 첫 모임부터 가서 이것저것 도와요.",
      "회의에서 의견을 물으면 바로 손을 들고 길게 답해요.",
      "처음 해 보는 일도 일단 시작하고 순서는 하면서 익혀요.",
      "일단 해 보자는 분위기엔 앞장서서 따라붙어요.",
    ],
    [
      "돈이 걸린 일에서도 먼저 움직이는 사람이에요.",
      "새로운 지출이나 모임 회비 앞에서 주변을 기다리지 않고 먼저 내요. 그래도 모아 둔 돈의 틀은 지키니까 크게 흔들리지는 않아요.",
      "공동 구매는 주문을 연 쪽이 나라서 첫 번째로 참여해요.",
      "새로운 정기 결제는 일단 써 보고 마음에 들면 후기를 남겨요.",
      "친구가 돈 되는 일이라며 권하면 어떤 일인지부터 물으러 나서요.",
      "큰 지출도 마음이 정해지면 그 주 안에 결정해요.",
      "모아 둔 돈에 손대는 일도 필요하다고 판단하면 주저 없이 해요.",
    ],
  ),
];

const E12: Pair = [
  set(
    [
      "You're loud on the team, but when a game really starts you step back and watch.",
      "You're quick to voice ideas, but you put your hands to the real work only after someone else has cleared the way. Once you're in, you dig deep to the end and earn trust.",
      "When a new project comes up, you watch the situation for a few days until everyone has applied.",
      "When a neighborhood group forms, you join only after observing a few times.",
      "When asked your opinion in a meeting, you sort your thoughts first and answer briefly.",
      "For something you've never done, you ask someone who has what the order of steps is.",
      "When the mood is let's just try it, you check the conditions first and then follow.",
    ],
    [
      "When money is on the line, you follow after others have moved.",
      "Facing a new expense or group fee, you look at what the people around you do first. After checking, you stay inside the money you've already saved, so you don't get shaken.",
      "For a group order, you join after seeing a few orders pile up.",
      "For a new subscription, you start after hearing from someone who has used it for a month.",
      "When a friend recommends something as a money-maker, you say you'll watch for now.",
      "You don't decide on a big expense at once but watch it for a few weeks before settling.",
      "Before touching your savings, you check several times whether there's another way.",
    ],
  ),
  set(
    [
      "You're loud on the team and the first to jump in when a game starts.",
      "You voice an idea and put your hands on it right away to clear the way. Whatever you take on, you dig deep to the end and earn trust.",
      "When a new project comes up, you write your application the moment it's announced.",
      "When a neighborhood group forms, you go to the first meeting and help with one thing or another.",
      "When asked your opinion in a meeting, your hand goes up and you answer at length.",
      "Even for something you've never done, you start first and learn the steps as you go.",
      "When the mood is let's just try it, you step out in front and follow through.",
    ],
    [
      "Even when money is on the line, you move first.",
      "Facing a new expense or group fee, you pay first without waiting on the people around you. You still keep to the frame of your savings, so you don't get shaken much.",
      "For a group order, you're the one who opens it, so you join first.",
      "For a new subscription, you just try it and leave a review if you like it.",
      "When a friend recommends something as a money-maker, you go and ask what it is first.",
      "Even a big expense you decide within the week once your mind is made up.",
      "Even touching your savings, you do it without hesitation if you judge it necessary.",
    ],
  ),
];

// ───── 13. 발산-축적-만전-확장-만기 (C4: 1 붙어 있어야 편함 / 2 거리가 있어야 편함) ─────

const K13: Pair = [
  set(
    [
      "사람을 좋아하고 마음을 주면 곁에 꼭 붙어 있어야 편한 사람이에요.",
      "여러 사람과 어울리면서도 정이 든 사이는 매일 얼굴을 봐야 마음이 놓여요. 하루 연락이 끊기면 괜히 무슨 일 있나 싶어서 먼저 안부를 물어요.",
      "친한 사람과는 매일 영상통화나 메시지를 주고받는 게 자연스러워요.",
      "며칠 연락이 뜸하면 마음이 식었나 싶어서 불안해져요.",
      "같이 있는 시간이 길수록 사이가 더 단단해진다고 믿어요.",
      "서로의 하루를 시시콜콜 아는 사이가 제일 편해요.",
      "혼자 보내는 주말이 길어지면 누구라도 만나려고 연락해요.",
    ],
    [
      "돈을 쓸 때도 가까운 사람과 함께 모으고 함께 쓰는 사람이에요.",
      "알뜰하게 모으는 쪽이라 가까운 사람이 생기면 공동 통장이나 같은 목표를 만들어요. 함께 모으는 돈이 있으면 혼자일 때보다 더 오래 버텨요.",
      "가족이나 연인과 생활비를 합쳐서 쓰는 게 마음 편해요.",
      "같이 여행 갈 돈을 매달 함께 모으는 게 즐거워요.",
      "큰돈을 쓰기 전엔 가까운 사람과 먼저 상의해야 마음이 놓여요.",
      "내 돈 네 돈을 딱 나누는 사이는 어딘가 서먹하게 느껴져요.",
      "함께 쓸 때 돈이 아깝지 않고 오히려 불어나는 기분이에요.",
    ],
  ),
  set(
    [
      "사람을 좋아해도 각자 시간을 가져야 사이가 좋아지는 사람이에요.",
      "여러 사람과 어울리면서도 정이 든 사이일수록 적당한 거리를 두어야 편해요. 며칠 연락이 뜸해도 마음이 식은 게 아니라서 다시 만나면 반가워요.",
      "친한 사람과도 매일 연락하자는 약속은 부담스러워요.",
      "며칠 연락이 뜸해도 마음은 그대로라고 믿어요.",
      "각자 시간을 보내고 만났을 때 할 얘기가 더 많아진다고 느껴요.",
      "서로의 하루를 다 알지 못해도 믿을 수 있는 사이가 제일 편해요.",
      "혼자 보내는 주말이 길어져도 오히려 개운해요.",
    ],
    [
      "돈을 쓸 때도 가까운 사람과 각자 몫을 따로 관리하는 사람이에요.",
      "알뜰하게 모으는 쪽이라 가까운 사이일수록 통장은 따로 두어야 마음이 편해요. 각자 모은 돈이 있어야 서로 부담을 안 주고 오래가요.",
      "가족이나 연인과 생활비는 나누어 내고 개인 돈은 서로 묻지 않아요.",
      "같이 여행 갈 돈도 각자 모아서 당일에 맞춰 봐요.",
      "큰돈을 쓰기 전엔 혼자 정리하고 나중에 알려 줘도 괜찮다고 느껴요.",
      "내 돈 네 돈을 딱 나누는 사이가 오히려 깔끔하게 느껴져요.",
      "혼자 쓸 돈이 따로 있을 때 마음이 가장 가벼워요.",
    ],
  ),
];

const E13: Pair = [
  set(
    [
      "You love people, and once you give your heart you feel best staying close.",
      "You mix with many people, but with someone you care about, you only feel at ease seeing them every day. If a day passes without contact, you wonder if something is wrong and check in first.",
      "With close people, daily video calls or messages feel natural.",
      "When contact goes quiet for a few days, you get anxious that their feelings cooled.",
      "You believe a bond gets firmer the more time you spend together.",
      "A relationship where you know each other's day down to the details is the most comfortable.",
      "When a weekend alone drags on, you reach out to meet anyone at all.",
    ],
    [
      "When it comes to money, you save and spend together with those close to you.",
      "You tend to save carefully, and once someone gets close, you make a joint account or a shared goal. Money saved together keeps you going longer than when you're alone.",
      "Pooling living costs with family or a partner feels comfortable.",
      "Saving together every month for a shared trip is a joy.",
      "Before a big purchase, you feel at ease only after talking it over with someone close.",
      "A relationship where yours and mine are cleanly split feels somehow distant.",
      "When you spend together, the money doesn't feel wasted and even feels like it grows.",
    ],
  ),
  set(
    [
      "You love people, but a relationship does best when each of you has your own time.",
      "You mix with many people, but the closer someone is, the more you need a fitting distance. Even when contact goes quiet for days, your feelings haven't cooled, and you're glad when you meet again.",
      "Even with close people, a promise to contact each other every day feels heavy.",
      "You believe feelings stay the same even when contact goes quiet for a few days.",
      "You feel you have more to say when you meet after spending time apart.",
      "A relationship you can trust without knowing each other's whole day is the most comfortable.",
      "Even when a weekend alone drags on, you feel refreshed.",
    ],
    [
      "When it comes to money, you manage your own share separately even with close people.",
      "You tend to save carefully, and the closer someone is, the more comfortable you are keeping separate accounts. Having your own savings keeps you from burdening each other and lasts longer.",
      "With family or a partner, you split living costs and don't ask about each other's personal money.",
      "Even for a shared trip, each of you saves separately and you match up on the day.",
      "You feel fine sorting out a big purchase alone and telling them later.",
      "A relationship where yours and mine are cleanly split feels clean.",
      "You feel lightest when you have money that's yours alone to spend.",
    ],
  ),
];

// ───── 14. 발산-축적-만전-확장-조기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K14: Pair = [
  set(
    [
      "여행을 좋아하지만 혼자 떠나는 길에서 가장 편안한 사람이에요.",
      "새로운 곳에 가면 눈이 반짝이고 말도 잘 걸지만 일정은 혼자 짜야 편해요. 여럿이 가는 여행은 하루쯤은 따로 다니는 시간이 있어야 끝까지 즐거워요.",
      "휴가를 앞두면 같이 갈 사람보다 혼자 쓸 일정부터 짜 봐요.",
      "여행지에서 만난 사람과 반나절 얘기하고 헤어지는 게 딱 좋아요.",
      "단체 여행에서는 점심만 같이 먹고 오후는 따로 보내고 싶어요.",
      "숙소에 돌아와 조용히 하루를 정리하는 시간이 여행의 하이라이트예요.",
      "휴가가 끝나면 사람 만나는 약속 없이 하루는 푹 쉬어요.",
    ],
    [
      "여행이나 휴가에 쓰는 돈도 혼자 계획해서 모으는 사람이에요.",
      "휴가비는 일 년 내내 조금씩 따로 모아서 혼자 쓸 곳을 정해 둬요. 같이 가자는 말에 흔들려서 쓰는 일은 별로 없어요.",
      "여행 경비는 내 몫만큼만 미리 계산해서 모아 둬요.",
      "비싼 단체 투어보다 내 속도에 맞는 소박한 일정에 돈을 써요.",
      "휴가를 위해 매달 일정액을 떼어 두는 게 즐거워요.",
      "친구들이 갑자기 가자고 해도 예산이 없으면 정중히 다음을 기약해요.",
      "혼자만의 휴가에 쓰는 돈은 아까워하지 않고 다른 지출은 줄여요.",
    ],
  ),
  set(
    [
      "여행을 좋아하고 사람들과 함께 떠날 때 가장 신나는 사람이에요.",
      "새로운 곳에 가면 눈이 반짝이고 처음 보는 사람한테도 먼저 말을 걸어요. 일정도 여럿이 함께 짤 때가 제일 즐거워요.",
      "휴가를 앞두면 누구랑 갈지부터 단체 대화방을 열어요.",
      "여행지에서 만난 사람과 연락처를 주고받고 다음 여행을 약속해요.",
      "단체 여행에서는 하루 종일 같이 다니는 게 제일 좋아요.",
      "숙소에 돌아와서도 일행과 밤늦게까지 수다를 떨어요.",
      "휴가가 끝나면 여행 사진을 같이 본다는 핑계로 또 모여요.",
    ],
    [
      "여행이나 휴가에 쓰는 돈도 사람들과 함께 나눠서 쓰는 사람이에요.",
      "휴가비는 같이 갈 사람들과 함께 모아서 쓸 곳을 정해요. 같이 낼 때 돈이 덜 무겁고 추억은 더 커지는 기분이에요.",
      "여행 경비는 일행과 공동 통장을 만들어서 모아요.",
      "혼자 하는 소박한 일정보다 여럿이 하는 단체 투어에 기꺼이 써요.",
      "휴가를 위해 일행과 함께 모으는 날짜를 정해 두는 게 즐거워요.",
      "친구들이 갑자기 가자고 하면 예산을 어떻게든 맞춰 봐요.",
      "사람들과 보내는 휴가엔 쓰는 돈이 아깝지 않아서 다른 지출을 줄여요.",
    ],
  ),
];

const E14: Pair = [
  set(
    [
      "You love travel, but you're most comfortable on a trip you take alone.",
      "In a new place your eyes light up and you strike up conversations, yet you like planning the schedule alone. Even on a group trip, you enjoy it to the end only if you have a stretch to wander on your own.",
      "Before a vacation, you sketch your own schedule before you think about who might join.",
      "Chatting half a day with someone you met on the road and then parting ways is just right.",
      "On a group trip, you'd like to share lunch and spend the afternoon apart.",
      "Sorting out the day quietly back at the lodging is the highlight of the trip.",
      "After a vacation, you take a full day to rest with no plans to see anyone.",
    ],
    [
      "You plan and save for travel money by yourself.",
      "You set a little aside all year for vacation and decide where to spend it alone. You rarely spend it because someone said let's go together.",
      "You work out only your own share of the trip costs and save it in advance.",
      "You spend on a modest plan at your own pace rather than an expensive group tour.",
      "Setting aside a fixed amount every month for a vacation is a pleasure.",
      "When friends suddenly say let's go and there's no budget, you politely say another time.",
      "You don't begrudge the money spent on a solo vacation and trim other spending instead.",
    ],
  ),
  set(
    [
      "You love travel, and you're happiest setting out with other people.",
      "In a new place your eyes light up and you speak first even to someone you've never met. You enjoy planning the schedule most when you do it together.",
      "As a vacation approaches, you open a group chat to see who's coming first.",
      "You trade contacts with people you meet on the road and make plans for the next trip.",
      "On a group trip, the best part is being together all day.",
      "Even after returning to the lodging, you chat late into the night with your group.",
      "After the vacation, you gather again on the excuse of looking at trip photos.",
    ],
    [
      "You share the cost of travel with other people.",
      "You save for a vacation together with whoever's coming and decide where to spend it. Paying together makes the money feel lighter and the memories feel bigger.",
      "For trip costs, you set up a joint account with your group and save into it.",
      "You gladly pay for a group tour over a modest plan done alone.",
      "Setting the dates to save together for a vacation is a pleasure.",
      "When friends suddenly say let's go, you find a way to fit it into the budget.",
      "Money spent on a vacation with others doesn't feel wasted, so you trim other spending.",
    ],
  ),
];

// ───── 15. 발산-축적-만전-심화-만기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K15: Pair = [
  set(
    [
      "가족이나 오래된 친구 앞에서 활발하지만 힘은 혼자 있을 때 채우는 사람이에요.",
      "명절에 친척들이 모이면 분위기를 띄우고 다 같이 웃게 해 줘요. 집에 돌아오면 아무 말 없이 한참 누워 있어야 기운이 돌아와요.",
      "명절 연휴가 길면 중간에 하루는 혼자 산책을 나가요.",
      "가족 모임에서 말을 많이 한 날은 밤에 전화기를 꺼 두고 싶어요.",
      "오래 알고 지낸 친구도 한 달에 한두 번 만나는 게 딱 알맞아요.",
      "집들이를 하면 손님이 가고 나서 혼자 정리하는 시간이 제일 편해요.",
      "큰 행사를 치르고 난 뒤에는 며칠 조용히 지내야 나다워져요.",
    ],
    [
      "가족 행사나 모임에 쓰는 돈은 아끼지 않지만 혼자만의 몫도 따로 두는 사람이에요.",
      "명절이나 경조사에는 넉넉하게 챙기고 나머지는 차분히 모아요. 사람들 사이에서 쓴 만큼 혼자 쉬는 날에 쓸 돈도 따로 챙겨 둬요.",
      "경조사비는 미리 한 해 치를 따로 모아 두고 써요.",
      "집들이 같은 큰 모임 뒤에는 한동안 외식을 줄여서 균형을 맞춰요.",
      "혼자 쉴 수 있는 공간에 쓰는 돈은 우선순위가 높아요.",
      "가족 모임 회비는 낼 때 내고 나머지 지출은 혼자 정해요.",
      "모임이 많은 달엔 혼자 쉬는 날을 하나 정해 그날 쓸 몫을 지켜 둬요.",
    ],
  ),
  set(
    [
      "가족이나 오래된 친구 틈에 있을 때 가장 힘이 나는 사람이에요.",
      "명절에 친척들이 모이면 분위기를 띄우고 제일 늦게까지 남아 있어요. 집에 돌아와도 단체 대화방에서 한참 더 얘기해요.",
      "명절 연휴가 길어도 하루도 빠짐없이 누구든 만나요.",
      "가족 모임에서 말을 많이 한 날은 밤에도 전화로 이야기를 이어 가요.",
      "오래 알고 지낸 친구는 매주 만나도 얘깃거리가 남아요.",
      "집들이를 하면 손님이 가고 나서 허전해서 누구한테 전화해요.",
      "큰 행사를 치르고 난 뒤에는 그 여운으로 다시 모임을 잡아요.",
    ],
    [
      "가족 행사나 모임에 쓰는 돈을 아까워하지 않는 사람이에요.",
      "명절이나 경조사에는 넉넉하게 쓰고 사람들 사이에서 쓴 돈은 아쉬워하지 않아요. 나머지는 차분히 모아서 다음 모임을 준비해요.",
      "경조사비는 얼마가 들든 마음 가는 대로 챙겨요.",
      "집들이 같은 큰 모임 뒤에도 외식 약속이 빠지지 않아요.",
      "사람들이 모일 수 있는 공간에 쓰는 돈은 우선순위가 높아요.",
      "가족 모임 회비는 넉넉히 내고 모임 뒤풀이도 챙겨요.",
      "모임이 많은 달엔 다른 지출을 줄여서라도 사람 만나는 돈은 지켜요.",
    ],
  ),
];

const E15: Pair = [
  set(
    [
      "You're lively around family and old friends, but you refill your energy alone.",
      "When relatives gather for the holiday, you lift the mood and get everyone laughing. Once home, you need to lie quietly for a long while before your energy returns.",
      "When a holiday break is long, you slip out for a solo walk partway through.",
      "After a day of talking a lot at a family gathering, you want to switch your phone off at night.",
      "Even with a friend you've known for years, once or twice a month is just right.",
      "After a housewarming, the time spent tidying up alone once the guests leave is the most comfortable.",
      "After a big event, you need a few quiet days before you feel like yourself again.",
    ],
    [
      "You don't skimp on family events, but you keep a share just for yourself.",
      "For holidays and family occasions, you're generous and save the rest calmly. As much as you spend among people, you also make sure to keep money for yourself.",
      "You set aside a year's worth of gift money ahead of time and spend from it.",
      "After a big get-together like a housewarming, you cut eating out for a while to balance things.",
      "Money spent on a space where you can rest alone ranks high.",
      "You pay family gathering dues when they're due and decide the rest of your spending alone.",
      "In a month with many gatherings, you pick one day to rest alone and protect the money set aside for it.",
    ],
  ),
  set(
    [
      "You get your strongest energy among family and old friends.",
      "When relatives gather for the holiday, you lift the mood and stay till the very end. Even after you get home, you keep chatting in the group chat.",
      "Even when a holiday break is long, you meet someone every single day.",
      "After a day of talking a lot at a family gathering, you keep going over the phone at night.",
      "With friends you've known for years, you still have things to talk about when you meet every week.",
      "After a housewarming, the quiet once the guests leave feels empty, so you call someone.",
      "After a big event, you set up another get-together on the afterglow.",
    ],
    [
      "You don't begrudge money spent on family events and gatherings.",
      "For holidays and family occasions, you spend generously and don't regret what you spend among people. You save the rest calmly and prepare for the next gathering.",
      "For gift money, you give however much your heart tells you.",
      "Even after a big get-together like a housewarming, the dinner plans don't stop.",
      "Money spent on a place where people can gather ranks high.",
      "You pay family gathering dues generously and cover the after-party too.",
      "In a month with many gatherings, you trim other spending to protect the money for seeing people.",
    ],
  ),
];

// ───── 16. 발산-축적-만전-심화-조기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K16: Pair = [
  set(
    [
      "학교나 모임에서 중심에 서도 충전은 혼자 하는 사람이에요.",
      "동기들 사이에서 분위기를 이끌지만 수업이나 회식이 끝나면 곧장 집으로 가요. 사람 속에서 쓴 힘을 혼자 있는 시간에 다시 채워요.",
      "동기 모임이 끝나면 뒤풀이는 한 번만 가고 먼저 일어나요.",
      "회식에서 건배사를 하고 나면 조용한 자리로 옮겨서 숨을 돌려요.",
      "과제나 일은 혼자 있을 때 훨씬 빨리 끝나요.",
      "같이 공부하자는 말보다 각자 하고 만나서 얘기하자는 쪽이 편해요.",
      "사람이 많은 학기 초에는 주말마다 혼자 쉬는 시간을 꼭 확보해요.",
    ],
    [
      "모임에서 중심이 되어도 돈은 혼자 차분히 관리하는 사람이에요.",
      "총무나 회비 담당을 맡으면 깔끔하게 정리하지만 개인 돈은 혼자 모아요. 모임에서 쓰는 몫과 내 몫을 분명히 나눠야 마음이 편해요.",
      "회식비는 정해 둔 한도 안에서 쓰고 그다음은 혼자 모아요.",
      "동기들이 같이 사자고 해도 내 계획에 맞지 않으면 정중히 빠져요.",
      "모임 지출은 가계부에 따로 적어서 한도를 넘지 않게 해요.",
      "혼자 쓸 공부 자료나 장비에는 아끼지 않고 돈을 써요.",
      "사람이 많은 시기엔 모임 비용이 늘지 않게 한 달 예산을 미리 정해 둬요.",
    ],
  ),
  set(
    [
      "학교나 모임에서 중심에 서면 점점 힘이 나는 사람이에요.",
      "동기들 사이에서 분위기를 이끌고 수업이나 회식이 끝나도 아쉬워서 뒤풀이까지 챙겨요. 사람 속에서 힘을 얻어 다음 날도 활기차게 시작해요.",
      "동기 모임이 끝나도 뒤풀이를 두 번 세 번 이어 가요.",
      "회식에서 건배사를 하고 나면 더 신나서 다른 테이블까지 돌아요.",
      "과제나 일은 같이 앉아서 해야 더 잘 풀려요.",
      "각자 하고 만나자는 말보다 같이 공부하자는 쪽이 편해요.",
      "사람이 많은 학기 초에는 주말마다 새 사람을 만날 약속을 잡아요.",
    ],
    [
      "모임에서 중심이 되면 돈도 사람들 속에서 아낌없이 쓰는 사람이에요.",
      "총무나 회비 담당을 맡으면 앞장서서 챙기고 모임 분위기를 위해 먼저 내기도 해요. 모임에서 쓰는 돈은 아쉽지 않고 나머지는 알뜰히 모아요.",
      "회식비가 조금 넘쳐도 분위기가 좋으면 아쉬워하지 않아요.",
      "동기들이 같이 사자고 하면 계획에 없어도 기꺼이 합류해요.",
      "모임 지출은 가계부에 따로 적지 않아도 큰 부담이 없어요.",
      "같이 쓸 공부 자료나 장비는 아낌없이 사서 나눠요.",
      "사람이 많은 시기엔 모임 비용이 늘어도 다른 곳에서 줄여서 메워요.",
    ],
  ),
];

const E16: Pair = [
  set(
    [
      "Even at the center of school or a group, you recharge alone.",
      "You lead the mood among classmates, but once class or dinner ends you head straight home. You refill the energy you spent among people in time alone.",
      "When a classmates' get-together ends, you go to just one after-party and leave first.",
      "After giving a toast at a team dinner, you move somewhere quiet to catch your breath.",
      "Assignments and work get done much faster when you're alone.",
      "You'd rather each do your part and meet to talk than say let's study together.",
      "At the busy start of a term, you always secure some time to rest alone each weekend.",
    ],
    [
      "Even at the center of a group, you manage your money calmly on your own.",
      "If you're put in charge of dues, you keep them tidy, but your own money you save alone. You feel at ease only when you clearly separate what you spend for the group from your own share.",
      "You spend dinner money within a set limit and save alone after that.",
      "Even when classmates suggest buying something together, you politely skip it if it doesn't fit your plan.",
      "You write group expenses separately in your budget so they don't pass the limit.",
      "You don't skimp on study materials or gear you'll use alone.",
      "In busy seasons, you fix the month's budget in advance so group costs don't grow.",
    ],
  ),
  set(
    [
      "You grow more energetic the more you're at the center of school or a group.",
      "You lead the mood among classmates, and even when class or dinner ends, you don't want to stop and arrange the after-party. You gain strength from people and start the next day lively.",
      "Even after a classmates' get-together ends, you carry the after-party on a second and third round.",
      "After giving a toast at a team dinner, you get even more excited and go around to other tables.",
      "Assignments and work go better when you sit down and do them together.",
      "You'd rather say let's study together than each do your part and meet.",
      "At the busy start of a term, you line up plans to meet new people every weekend.",
    ],
    [
      "When you're at the center of a group, you spend money freely among people.",
      "If you're put in charge of dues, you take the lead and sometimes pay first to keep the mood good. Money spent on the group doesn't sting, and you save the rest carefully.",
      "Even if the dinner bill runs a bit over, you don't mind when the mood is good.",
      "When classmates suggest buying something together, you gladly join even if it wasn't in your plan.",
      "Even without writing group expenses separately in your budget, it isn't much of a burden.",
      "You buy study materials or gear to share without hesitation.",
      "In busy seasons, even when group costs grow, you cover them by cutting somewhere else.",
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
    "발산-순환-만전-확장-만기": K05,
    "발산-순환-만전-확장-조기": K06,
    "발산-순환-만전-심화-만기": K07,
    "발산-순환-만전-심화-조기": K08,
    "발산-축적-속전-확장-만기": K09,
    "발산-축적-속전-확장-조기": K10,
    "발산-축적-속전-심화-조기": K12,
    "발산-축적-만전-확장-만기": K13,
    "발산-축적-만전-확장-조기": K14,
    "발산-축적-만전-심화-만기": K15,
    "발산-축적-만전-심화-조기": K16,
  },
  en: {
    "발산-순환-속전-확장-만기": E01,
    "발산-순환-속전-확장-조기": E02,
    "발산-순환-속전-심화-만기": E03,
    "발산-순환-속전-심화-조기": E04,
    "발산-순환-만전-확장-만기": E05,
    "발산-순환-만전-확장-조기": E06,
    "발산-순환-만전-심화-만기": E07,
    "발산-순환-만전-심화-조기": E08,
    "발산-축적-속전-확장-만기": E09,
    "발산-축적-속전-확장-조기": E10,
    "발산-축적-속전-심화-조기": E12,
    "발산-축적-만전-확장-만기": E13,
    "발산-축적-만전-확장-조기": E14,
    "발산-축적-만전-심화-만기": E15,
    "발산-축적-만전-심화-조기": E16,
  },
};
