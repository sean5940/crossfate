/**
 * 유형 키 뒤 열여섯 개(`TYPE_KEYS` 의 16~31번) 가운데 나눌 수 있는 대유형의 세부형 문장 자료.
 * 로캘마다 유형 키 하나에 세부형 1·2 문장 묶음을 차례로 둔다.
 * 나눌 수 없는 대유형(`축적-순환-만전-심화-조기`·`축적-축적-속전-심화-조기`)에는 자료를 두지 않는다.
 * 세부형 1 은 가르는 소축 값이 낮은 쪽, 2 는 높은 쪽이다(`SUBTYPE_SPEC`).
 * 목록은 slot 순이다. 0 은 제목줄, 1 은 설명, 2~6 은 짚을 점이다.
 */

import type { TypeKey } from "@crossfate/axes";

import type { NarrateLocale } from "../../timing";
import type { SubtypeSentenceSet } from "../subtype-sentences";

export const SUBTYPE_SENTENCES_17_32: Readonly<
  Record<NarrateLocale, Readonly<Partial<Record<TypeKey, readonly [SubtypeSentenceSet, SubtypeSentenceSet]>>>>
> = {
  ko: {
    // 가르는 소축 A1(낮은 쪽이 혼자 충전하는 쪽). 직장·회식 장면.
    "축적-순환-속전-확장-만기": [
      {
        personality: [
          "회식 자리에서 제일 먼저 집에 갈 방법을 찾는 사람이에요.",
          "자리에는 끝까지 앉아 있는데 마음은 벌써 현관에 가 있어요. 다음 날 아침 한 줄 안부에는 오히려 길게 답해요.",
          "점심은 혼자 먹는 날이 하루는 있어야 오후를 버텨요.",
          "단체 대화방에서는 읽기만 하고 따로 온 메시지에만 답해요.",
          "회의에서 하고 싶던 말을 퇴근길에야 정리해 낼 때가 많아요.",
          "팀 행사가 이어지는 주에는 금요일 저녁 약속을 일부러 비워 둬요.",
          "동료가 이름을 먼저 외워 불러 주면 낯을 풀기까지 시간이 훨씬 줄어요.",
        ],
        wealth: [
          "사람 만날 일이 적은데도 통장은 이상하게 빨리 비는 편이에요.",
          "회식비는 아끼는데 택배 상자는 매주 와요. 혼자 있는 시간에 쓰는 돈이 모이면 생각보다 커요.",
          "밤에 휴대폰으로 장바구니를 채우고 아침에 결제했는지 확인하는 일이 있어요.",
          "월급날 이틀 뒤에 이미 구독료와 할부가 빠져나가 있어요.",
          "부업은 번역이나 글쓰기처럼 혼자 하는 일이 벌이가 돼요.",
          "수당이 크게 들어온 달에는 취미 장비부터 사고 나서 후회해요.",
          "자동이체 날짜를 월급날 바로 다음 날로 모아 두면 한 달이 편해져요.",
        ],
      },
      {
        personality: [
          "사람 많은 자리도 버티고 마지막 한 시간쯤은 즐기는 사람이에요.",
          "회식에서 말수는 적어도 옆자리 한 사람과는 꽤 오래 얘기해요. 집에 와서야 피곤이 한꺼번에 몰려와요.",
          "아는 얼굴이 두세 명만 있어도 회식 분위기에 금방 섞여요.",
          "한 사람과 길게 얘기하는 자리라면 시간 가는 줄 몰라요.",
          "발표가 끝나고 나면 뒤풀이에 한 번쯤은 남아 있어요.",
          "새 팀에 오면 첫 주만 조용하고 셋째 주쯤엔 농담도 던져요.",
          "사람 만난 날은 집에서 한 시간만 멍하니 있으면 다시 괜찮아져요.",
        ],
        wealth: [
          "벌이가 들쭉날쭉한 달에도 사람 만나는 데 쓰는 돈은 줄이지 못해요.",
          "회식과 모임에 쓰는 돈이 통장을 가장 크게 흔들어요. 한턱낸 달이 지나면 한동안 뜸하게 살아요.",
          "친구 생일이 몰린 달에는 선물값만으로 월급 일부가 사라져요.",
          "회식 2차 계산을 맡았다가 다음 주 점심을 도시락으로 때운 적이 있어요.",
          "동료와 같이 하는 소소한 부업이 혼자 할 때보다 꾸준히 이어져요.",
          "모임 회비를 한 번에 모아서 정산하면 새는 돈이 눈에 띄게 줄어요.",
          "한 달에 모임에 쓸 상한을 정해 두면 월말이 훨씬 가벼워요.",
        ],
      },
    ],
    // 가르는 소축 A1. 동창·동호회 모임 장면.
    "축적-순환-속전-확장-조기": [
      {
        personality: [
          "동창 모임 알림이 뜨면 가기 전부터 마음이 무거워지는 사람이에요.",
          "막상 가면 반가운 얼굴도 있는데 두 시간이 지나면 말수가 확 줄어요. 돌아오는 길에는 이어폰부터 꽂아요.",
          "동호회 단체 사진에서는 늘 가장자리 한 칸을 찾아 서요.",
          "처음 가는 모임은 도착 십 분 전에 근처를 한 바퀴 돌고 들어가요.",
          "대화가 한꺼번에 오가면 한 마디도 못 끼고 듣기만 하다 끝나요.",
          "모임 다음 날은 아무 약속도 없어야 마음이 놓여요.",
          "소수 정예로 만나는 모임이라야 마음에 있는 말을 꺼내요.",
        ],
        wealth: [
          "평소에는 거의 안 쓰다가 한 번 쓸 때 금액이 커지는 사람이에요.",
          "한 달 내내 점심을 도시락으로 때워도 마음에 든 장비는 일시불로 질러요. 그 뒤 한동안은 통장을 열어 보기도 싫어해요.",
          "택배를 뜯고 영수증을 접어 서랍에 넣어 두는 버릇이 있어요.",
          "세일 마지막 날까지 고민하다 끝내 한꺼번에 사는 일이 많아요.",
          "강의나 수업을 결제할 때 여러 개를 묶어서 사요.",
          "상여금이 들어온 주에 큰 지출이 몰려서 다음 달 초가 빠듯해져요.",
          "큰 지출 전에 이틀만 기다려 보면 살 것과 안 살 것이 선명하게 나뉘어요.",
        ],
      },
      {
        personality: [
          "처음에는 낯을 가려도 한 달만 지나면 모임의 단골이 되는 사람이에요.",
          "첫 모임에서는 구석에 앉아도 두 번째부터 먼저 인사를 건네요. 사람이 익으면 의외로 말이 많아져요.",
          "같은 동호회에 오래 나가면 총무 일을 맡게 되는 일이 있어요.",
          "아는 얼굴이 하나만 있어도 처음 간 자리가 훨씬 편해져요.",
          "모임이 끝나고 둘이 남아서 얘기하는 시간이 제일 길어요.",
          "단체방은 조용해도 직접 만나면 농담이 늘어요.",
          "새 모임에 나가기 전에는 약속 하루 전부터 마음을 먹어 두어야 해요.",
        ],
        wealth: [
          "사람 챙기느라 쓴 돈이 한 달 끝에 크게 보이는 사람이에요.",
          "동기 모임과 경조사가 겹치는 달에는 쓴 돈의 절반이 사람 몫이에요. 그 달을 지나면 한동안 지갑을 닫고 살아요.",
          "후배 밥을 사 주고 나서 영수증을 보면 한숨이 나와요.",
          "단체로 걷는 회비가 있으면 늘 먼저 내고 나중에 받아요.",
          "모임 장소로 정한 가게가 비싸도 말을 못 꺼내고 따라가요.",
          "모임 달력을 미리 보고 그달 예산을 짜면 새는 돈이 줄어요.",
          "정산 앱에 받을 돈을 바로 적어 두면 덜 아까워요.",
        ],
      },
    ],
    // KO-END
  },
  en: {
    "축적-순환-속전-확장-만기": [
      {
        personality: [
          "At a company dinner, you start looking for the quickest way home.",
          "You stay in your seat until the end, but your mind is already at the front door. The next morning, a one-line check-in from a coworker gets a surprisingly long reply.",
          "You need at least one lunch a week eaten alone to get through the afternoon.",
          "In the team chat you only read along and answer only the messages sent to you directly.",
          "What you wanted to say in the meeting finally comes together on the commute home.",
          "In a week full of team events, you deliberately leave Friday night empty.",
          "When a coworker learns your name early and uses it, you warm up much faster.",
        ],
        wealth: [
          "Even with few social plans, your account drains faster than you'd expect.",
          "You skimp on dinners out, but a delivery box arrives every week. The money you spend alone adds up to more than you think.",
          "You fill your cart on your phone at night and check in the morning whether you actually paid.",
          "Two days after payday, the subscriptions and installments have already come out.",
          "Side jobs you do alone, like translating or writing, are the ones that actually earn.",
          "In a month with a big bonus, you buy hobby gear first and regret it later.",
          "Setting every automatic payment for the day after payday makes the month calmer.",
        ],
      },
      {
        personality: [
          "You can sit through a crowded gathering and even enjoy its last hour.",
          "You may not say much at a company dinner, but you'll talk with the person beside you for quite a while. The tiredness only hits all at once when you get home.",
          "With two or three familiar faces there, you blend into the mood quickly.",
          "Give you one long conversation with one person and time disappears.",
          "After a presentation, you usually stay for at least a little of the after-party.",
          "On a new team you're quiet the first week and cracking jokes by the third.",
          "After a day with people, one quiet hour at home and you're fine again.",
        ],
        wealth: [
          "Even in a month when income is uneven, you can't cut back on what you spend to see people.",
          "Dinners and gatherings shake your account the most. After a month of picking up the tab, you live quietly for a while.",
          "In a month crowded with friends' birthdays, gifts alone swallow part of your pay.",
          "You once covered the second round and ate a packed lunch the whole next week.",
          "A small side job you do with a coworker lasts longer than one you do alone.",
          "Collecting group dues in one go and settling up at once visibly cuts the leaks.",
          "Setting a monthly cap for gatherings makes the end of the month much lighter.",
        ],
      },
    ],
    "축적-순환-속전-확장-조기": [
      {
        personality: [
          "When a reunion notification pops up, you feel heavy before you've even gone.",
          "Once you're there, some faces are a joy to see, but after two hours you've gone nearly silent. On the way home, the earbuds go in first.",
          "In a club group photo, you always look for a spot at the edge.",
          "For a first-time meetup, you walk around the block once ten minutes before arriving.",
          "When everyone talks at once, you can't get a word in and just listen until it ends.",
          "You only relax if the day after a gathering has nothing planned.",
          "You say what's really on your mind only in a small, hand-picked group.",
        ],
        wealth: [
          "You barely spend most of the time, then spend big when you finally do.",
          "You can eat a packed lunch all month and still pay in full for gear you love. For a while afterward you don't even want to open your bank app.",
          "You have a habit of folding the receipt and tucking it into a drawer after opening a package.",
          "You agonize until the last day of the sale and end up buying everything at once.",
          "When you sign up for classes, you buy several in one bundle.",
          "In the week a bonus arrives, big purchases pile up and early next month gets tight.",
          "Wait two days before a big purchase and what you want and what you don't become clear.",
        ],
      },
      {
        personality: [
          "You start out shy, but a month later you're a regular at the gathering.",
          "At the first meeting you sit in the corner, but from the second one you say hello first. Once people feel familiar, you turn out to talk a lot.",
          "Stay in the same club long enough and you end up handling its treasurer duties.",
          "Just one familiar face makes a first-time gathering far easier.",
          "The longest talks happen after the meeting ends, when just two of you are left.",
          "You're quiet in the group chat, but in person the jokes start coming.",
          "Before joining a new group, you have to start psyching yourself up the day before.",
        ],
        wealth: [
          "The money you spend looking after people looms large at the end of the month.",
          "In a month when reunions and weddings overlap, half of what you spend is for other people. After that month, you keep your wallet shut for a while.",
          "After buying a junior colleague a meal, the receipt makes you sigh.",
          "If there's a group fee being collected, you pay first and get paid back later.",
          "Even when the restaurant they picked is expensive, you can't say so and just follow along.",
          "Look at the gathering calendar early and plan that month's budget, and the leaks shrink.",
          "Writing down what you're owed in a splitting app right away makes it hurt less.",
        ],
      },
    ],
    // EN-END
  },
};
