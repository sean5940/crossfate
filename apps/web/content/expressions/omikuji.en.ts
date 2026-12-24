/**
 * 영어 산통 뽑기 표현 자료다. 한국어 쪽지를 옮기지 않고 영어로 새로 지었다.
 * 칸마다 세 줄이고 시 번호 `no` 는 한국어 시와 짝이다. 흉 등급의 글은 겁주지 않고 할 일로 끝낸다.
 *
 * 항목은 한국어 문구 2판과 같은 열 개이고 화면에 나오는 차례로 적었다. 1판 쪽지는 이 가운데 여덟 항목만 쓴다.
 * 이름은 한국 산통만 가리킨다. 다른 나라의 뽑기 이름이나 장소 이름을 쓰지 않는다(`check.ts` 가 본다).
 */
import type { OmikujiExpressionPackV2, Sourced } from "./types";

/** 산통과 산가지로 길흉을 보는 풍습을 설명한 글이다(한국민족문화대백과사전 「산통점」, 2026-12-24 확인). */
const SANTONG_SOURCES = ["https://encykorea.aks.ac.kr/Article/E0026384"] as const;
/**
 * 한국의 점이 무엇을 물었는지 적은 글이다(2026-12-24 확인). 차례로 「내학」과 「토정비결」 항목이다.
 * 앞의 글은 재물·혼인·시험·먼 길·이사·잃은 것·질병을, 뒤의 글은 구설을 든다. 영어 이름은 이 사이트가 지었다.
 */
const TOPIC_SOURCES = [
  "https://encykorea.aks.ac.kr/Article/E0012583",
  "https://encykorea.aks.ac.kr/Article/E0059207",
] as const;

const named = (value: string): Sourced<string> => ({ value, sources: SANTONG_SOURCES });
const topic = (value: string): Sourced<string> => ({ value, sources: TOPIC_SOURCES });

export const OMIKUJI_EXPRESSIONS_EN: OmikujiExpressionPackV2 = {
  locale: "en",
  name: named("Santong"),
  grades: {
    daikichi: { name: named("Great fortune"), description: "The brightest stick in the box, for a day to begin what you have been putting off." },
    kichi: { name: named("Good fortune"), description: "A clear, steady day when ordinary plans go well." },
    chukichi: { name: named("Fair fortune"), description: "Good news comes at a walking pace, so keep going." },
    shokichi: { name: named("Small fortune"), description: "Small pleasures turn up close to home." },
    hankichi: { name: named("Mixed fortune"), description: "Half sun, half cloud. The next step is yours to choose." },
    suekichi: { name: named("Late fortune"), description: "A slow start, and the good part comes later. Leave some room for it." },
    sueshokichi: { name: named("Calm fortune"), description: "An even day, with nothing to chase." },
    shokyo: { name: named("Small misfortune"), description: "A day of small snags, best met by slowing down." },
    kyo: { name: named("Misfortune"), description: "Plans may stall today, so set one down and rest." },
    daikyo: { name: named("Great misfortune"), description: "The quietest stick in the box, for a day to stay in, tidy up and wait for tomorrow." },
  },
  items: {
    wish: { name: topic("Wishes") },
    business: { name: topic("Work") },
    love: { name: topic("Love") },
    waiting: { name: topic("Helpful people") },
    study: { name: topic("Studies") },
    travel: { name: topic("Travel") },
    move: { name: topic("Moving home") },
    lost: { name: topic("Lost things") },
    gossip: { name: topic("Gossip") },
    health: { name: topic("Health") },
  },
  lines: {
    daikichi: {
      wish: [
        "Say the wish out loud today and someone will offer a hand.",
        "The thing you wrote down last winter is about to happen.",
        "Ask once more. This time the answer is yes.",
      ],
      business: [
        "Make the offer this morning. They were hoping you would.",
        "A regular brings two new faces through the door.",
        "The work you did carefully last month gets noticed.",
      ],
      love: [
        "You both reach for the phone at the same moment.",
        "Suggest a walk. The answer comes before you finish asking.",
        "Someone remembers the small thing you said weeks ago.",
      ],
      waiting: [
        "Someone turns up with exactly the help you needed.",
        "An older friend offers good advice over lunch.",
        "Say yes to the invitation. You will meet someone on your side.",
      ],
      study: [
        "The page that made no sense yesterday reads easily today.",
        "Explain it to a friend and you will find you know it.",
        "The question you practiced is the one that comes up.",
      ],
      travel: [
        "Take the window seat. The view is worth it.",
        "A wrong turn leads to the best meal of the trip.",
        "Go with the friend who laughs easily and you will talk all the way home.",
      ],
      move: [
        "The new place fits like an old coat.",
        "Visit once by day and once in the evening. You will like both.",
        "A friendly neighbor says hello before the boxes are open.",
      ],
      lost: [
        "Look in the coat you wore last. It is in the inside pocket.",
        "Someone kind has picked it up and is holding it for you.",
        "It is at eye level, on a shelf you pass every day.",
      ],
      gossip: [
        "People are saying kind things about you.",
        "An old misunderstanding clears up over one cup of tea.",
        "Thank the person who spoke up for you.",
      ],
      health: [
        "You wake before the alarm, well rested.",
        "Walk home the long way while the evening is warm.",
        "A full glass of water and an early night suit you today.",
      ],
    },
    kichi: {
      wish: [
        "Start with the smallest part of the wish. It gives way first.",
        "Tell one person you trust and the plan gets easier.",
        "What you want is one letter or one call away.",
      ],
      business: [
        "Plain terms and a clear price win the day.",
        "Return the call you missed. It is good news.",
        "Two small orders are better than one large promise.",
      ],
      love: [
        "A plain thank-you says more than a clever line.",
        "Cook something simple together.",
        "They like the way you listen. Keep doing that.",
      ],
      waiting: [
        "Ask the person who has done it before. They will be glad to explain.",
        "A neighbor knows someone who can help.",
        "Return a small favor today and a door opens.",
      ],
      study: [
        "Forty quiet minutes in the morning are enough.",
        "Copy the hard part out by hand and it stays with you.",
        "Sit near the front and ask the first question.",
      ],
      travel: [
        "A short trip does more good than a long one.",
        "Leave ten minutes early and the whole day runs smoothly.",
        "Follow the street with the most bicycles.",
      ],
      move: [
        "List three things the place must have and hold to them.",
        "Walk the street before you decide. You will like the bakery.",
        "The boxes go faster with two friends and some music.",
      ],
      lost: [
        "Check beneath the car seat, then the bottom of the bag.",
        "Ask at the last counter you stood at.",
        "It turns up while you are looking for something else.",
      ],
      gossip: [
        "A rumor fades once you tell the story plainly yourself.",
        "Keep your answer short and friendly.",
        "Someone repeats your words fairly today.",
      ],
      health: [
        "Stretch by the open window before breakfast.",
        "Eat lunch away from your desk today.",
        "Take the stairs at an easy pace.",
      ],
    },
    chukichi: {
      wish: [
        "It is moving, even if you cannot see it from here.",
        "Trim the wish to one sentence and work from that.",
        "Halfway up is a good place to catch your breath and look back.",
      ],
      business: [
        "Steady customers matter more than a busy day.",
        "Read the agreement twice, then shake hands.",
        "Tidy the books this week and next week feels lighter.",
      ],
      love: [
        "Let the talk wander. The good part comes late.",
        "Ask about their day and leave your own for later.",
        "A shared joke does the work of a long letter.",
      ],
      waiting: [
        "Help comes in small pieces from several people.",
        "The one who can help is busy now. Try again after lunch.",
        "A colleague you rarely talk to has the answer.",
      ],
      study: [
        "Go back one chapter. The missing piece is there.",
        "Study with someone slower than you and you both learn.",
        "Finish one page completely before you open another.",
      ],
      travel: [
        "Go, but keep one afternoon with no plan.",
        "The second train is the comfortable one.",
        "Pack an umbrella and you can enjoy the rain.",
      ],
      move: [
        "The second place you see is better than the first.",
        "Measure the doorway, then the sofa.",
        "No hurry. The right room is still being tidied for you.",
      ],
      lost: [
        "Go back over your steps in the order you took them.",
        "It is at home, under something flat.",
        "A child or a neighbor knows where it is.",
      ],
      gossip: [
        "Half the story is going around. Fill in the rest calmly.",
        "Let others talk first and your turn will be easy.",
        "A quick call settles what ten messages could not.",
      ],
      health: [
        "Put the screen away an hour before bed.",
        "An easy walk after dinner sets up a good sleep.",
        "Keep a cup of warm tea near you this afternoon.",
      ],
    },
    shokichi: {
      wish: [
        "A small version of it arrives first. Enjoy that one.",
        "Wish for this week, not for the whole year.",
        "Something you had stopped expecting comes in the mail.",
      ],
      business: [
        "A small sale, a warm goodbye, and they will come back.",
        "Fix the squeaky door before you change the sign.",
        "Answer the shortest message first and the rest follow.",
      ],
      love: [
        "A smile in the elevator is a fair beginning.",
        "Share the last slice.",
        "Send the photo that made you think of them.",
      ],
      waiting: [
        "A stranger holds the door, and the day goes better.",
        "Ask a small favor. Small ones are easy to say yes to.",
        "The person at the next table lends you a pen.",
      ],
      study: [
        "Learn five new words and use one before supper.",
        "The library seat by the wall is yours today.",
        "Mark what you do not know in pencil. It is less than you think.",
      ],
      travel: [
        "The next neighborhood is far enough.",
        "Bring a snack. The bench by the river is free.",
        "Take the bus you never take.",
      ],
      move: [
        "Shift one chair and the room feels new.",
        "Start with a single drawer. The big boxes come later.",
        "A nearby street suits you better than a far one.",
      ],
      lost: [
        "Empty the bag onto the table. It is in the lining.",
        "Look where you keep your keys.",
        "You will find the lid today and the jar tomorrow.",
      ],
      gossip: [
        "Someone teases you fondly. Laugh along.",
        "A small correction is enough. No speech needed.",
        "Share good news about someone else today.",
      ],
      health: [
        "Open the curtains as soon as you are up.",
        "Rest your eyes on something green for a minute.",
        "A warm bath ends the day well.",
      ],
    },
    hankichi: {
      wish: [
        "Half of it is done. Choose the next step yourself.",
        "The door is unlocked but you have to push.",
        "Ask for help with the part you dislike.",
      ],
      business: [
        "They like the idea and want to see the numbers.",
        "Split the job with someone you trust.",
        "Finish the open order before you take a new one.",
      ],
      love: [
        "They are curious about you. Say a little more.",
        "One of you has to choose the restaurant. Let it be you.",
        "Say the kind half of the thought out loud.",
      ],
      waiting: [
        "They will help with half. The other half is yours.",
        "Tell them clearly what you need and they will come.",
        "Offer your help first, then ask for theirs.",
      ],
      study: [
        "You know the first half well. Begin with the second.",
        "Close the book and say it back in your own words.",
        "Trade notes with the person beside you.",
      ],
      travel: [
        "Book the way there and leave the way back open.",
        "One of you should carry the map.",
        "Good weather until noon, so set out early.",
      ],
      move: [
        "You like the light but not the stairs. See one more.",
        "Agree on the kitchen first and the rest follows.",
        "Keep half the boxes closed until you are sure.",
      ],
      lost: [
        "You will find one of the pair. Keep looking for the other.",
        "Someone has seen it. Ask twice.",
        "It is in the room you have only half searched.",
      ],
      gossip: [
        "Both sides are partly right. Say so.",
        "Hear the story from a second person before you answer.",
        "What you leave unsaid today also helps.",
      ],
      health: [
        "Leave the last bite if you are full.",
        "Sit less this afternoon. Stand up when the phone rings.",
        "Go to bed when you first feel sleepy.",
      ],
    },
    suekichi: {
      wish: [
        "Plant it now and look again when the season turns.",
        "The answer is slow because it is being thought over.",
        "Keep the wish and change the date.",
      ],
      business: [
        "Quiet now, busy later. Use the time to prepare.",
        "The customer who only looked today will return.",
        "Write the plan down and leave it for a night.",
      ],
      love: [
        "Friends first. Let it take its time.",
        "The second meeting goes better than the first.",
        "Keep their letter. You will read it differently in spring.",
      ],
      waiting: [
        "The right person arrives after the busy season.",
        "A teacher from long ago is worth a letter.",
        "Keep the phone number. You will be glad of it later.",
      ],
      study: [
        "It feels slow because you are building the base.",
        "What you review tonight you will need next month.",
        "Keep the same hour every day and let it add up.",
      ],
      travel: [
        "Read about the place this month and go the next.",
        "A postponed trip turns into a better one.",
        "Save the far town for when you have three free days.",
      ],
      move: [
        "Look now, choose later.",
        "Start giving away what you will not carry with you.",
        "The place you want comes free when the season turns.",
      ],
      lost: [
        "It comes back when you clean for the new season.",
        "Stop looking for a day and you will remember.",
        "It is safe where it is. You will pass that way again.",
      ],
      gossip: [
        "It sounds loud this week and will be forgotten by the next.",
        "Time is on your side. Let your work speak.",
        "They will see your point later. No need to press it.",
      ],
      health: [
        "Begin with ten minutes of walking and add one each day.",
        "Set tomorrow's clothes out and sleep a little earlier.",
        "Put a water bottle on your desk and let the habit grow.",
      ],
    },
    sueshokichi: {
      wish: [
        "A corner of it shows today. The rest needs time.",
        "Make the wish small enough to carry in a pocket.",
        "Try the side door. It opens in a little while.",
      ],
      business: [
        "Sweep the front step. Someone is about to stop by.",
        "Small margins today, a loyal customer by autumn.",
        "Try it with one table before you fill the room.",
      ],
      love: [
        "Learn how they take their coffee.",
        "A short note keeps better than a long speech.",
        "Sit on the same side of the table.",
      ],
      waiting: [
        "An ordinary hello may lead somewhere. Say it.",
        "Help is near, though it looks like small talk.",
        "Lend an umbrella and make a friend.",
      ],
      study: [
        "One solved problem is a good evening's work.",
        "Sharpen the pencils, open the book, read a single page.",
        "The part you find dull turns out to be useful later.",
      ],
      travel: [
        "Walk one stop further than usual.",
        "Choose the seat first and the destination second.",
        "A day trip is plenty. Be home for supper.",
      ],
      move: [
        "Change the curtains and see how the room feels.",
        "Where you live now still has a good corner. Find it.",
        "Walk through another neighborhood, only to look.",
      ],
      lost: [
        "Label the box this time and you will see what is missing.",
        "It is not gone, only put away too well.",
        "Someone returns it with an apology and a laugh.",
      ],
      gossip: [
        "Nothing much is being said, and that is good.",
        "Answer with a nod and go on with your day.",
        "Keep a friend's secret and yours will be kept.",
      ],
      health: [
        "Loosen your shoulders each time you boil the kettle.",
        "One early night this week is a fair start.",
        "Step outside for a few minutes of daylight.",
      ],
    },
    shokyo: {
      wish: [
        "Not this week. Fold the wish up and keep it dry.",
        "Ask for less today and see what is already there.",
        "Leave the big wish alone and finish a small chore.",
      ],
      business: [
        "Hold the new idea until the old one is finished.",
        "Count twice, sign tomorrow.",
        "A slow day is a good day to tidy the shelves.",
      ],
      love: [
        "Words come out crooked today, so listen instead.",
        "Give each other an evening apart.",
        "Say sorry for the small thing and let it end there.",
      ],
      waiting: [
        "Everyone is busy today. Do the first part yourself.",
        "The advice you get does not fit. Say thanks and set it aside.",
        "Ask tomorrow, when they have had some sleep.",
      ],
      study: [
        "Your mind wanders today. Study in short stretches.",
        "Go over what you know and leave the new chapter closed.",
        "Put the hard one aside and sleep on it.",
      ],
      travel: [
        "Expect a delay and bring a good book.",
        "Check the timetable twice before you leave.",
        "Stay near home and walk a street you know.",
      ],
      move: [
        "Go over your list again before the next viewing.",
        "One thing about the place bothers you. Write it down.",
        "Leave the boxes flat for now and sort one shelf.",
      ],
      lost: [
        "You will not find it in a hurry. Sit down and think first.",
        "Clear one drawer and see what appears.",
        "Let it go for now and use the spare.",
      ],
      gossip: [
        "Words get twisted today. Write less and smile more.",
        "Leave the message unanswered while you are cross.",
        "Get up from the table before the talk turns sour.",
      ],
      health: [
        "Cancel one plan and lie down for a while.",
        "Eat slowly and get to bed on time.",
        "Take a scarf. The evening will be cool.",
      ],
    },
    kyo: {
      wish: [
        "This road is closed for now. Rest before you try another.",
        "Set the wish on a high shelf and come back next month.",
        "Wait. Pushing will not make it come sooner.",
      ],
      business: [
        "Make no promises today. Listen and take notes.",
        "Put the plan back in the drawer for a week.",
        "Close early and put the desk in order.",
      ],
      love: [
        "Leave the argument unfinished and get some sleep.",
        "Do not read too much into one short reply. Wait a day.",
        "Spend the evening with an old friend.",
      ],
      waiting: [
        "No one can fix this for you today. Rest, then try again.",
        "Do not lean on a promise made in a hurry.",
        "Sit with your own thoughts before you ask for others'.",
      ],
      study: [
        "Nothing sticks tonight, so shut the book and rest.",
        "Arrange your notes and leave the reading for tomorrow.",
        "Go back to page one without scolding yourself.",
      ],
      travel: [
        "Put the trip off until the weather settles.",
        "If you must go, travel light and by day.",
        "Unpack the bag and sleep in your own bed.",
      ],
      move: [
        "Give the decision another week.",
        "Read every page before you take the keys.",
        "Make your own room comfortable tonight.",
      ],
      lost: [
        "Stop searching for today and tidy the room.",
        "Write down where you last saw it, then rest.",
        "You can manage without it this week.",
      ],
      gossip: [
        "Say nothing today and let it pass over.",
        "Leave the group chat on mute until evening.",
        "Keep your plans to yourself this week.",
      ],
      health: [
        "Do half of what you planned and rest for the other half.",
        "Turn the lights low and go to bed early.",
        "Drink something warm and sit by the window.",
      ],
    },
    daikyo: {
      wish: [
        "Leave wishing for another day and clean one window.",
        "Let this one rest over the winter.",
        "Hold on to it quietly and tell no one yet. Its time is later.",
      ],
      business: [
        "Start nothing new. Finish, file and go home.",
        "Say you will think it over, and then do.",
        "Keep the shutters half down and mend what is worn.",
      ],
      love: [
        "Write the letter and keep it in the drawer.",
        "Be gentle with yourself first. The rest can wait.",
        "Say goodnight early and talk when the week is over.",
      ],
      waiting: [
        "Walk alone for a day. Company returns soon enough.",
        "Turn down the favor that comes with strings.",
        "Look after yourself tonight. Others can help next week.",
      ],
      study: [
        "Leave the desk. Sweep the floor and come back tomorrow.",
        "Read something easy, only for pleasure.",
        "Rest is today's lesson.",
      ],
      travel: [
        "Stay home and plan the route for another month.",
        "Travel by armchair today, with a map and a blanket.",
        "Let the train leave without you and take the slow road home.",
      ],
      move: [
        "Mend the loose shelf at home first. The search can wait.",
        "Unpack the one box you never opened.",
        "Let this house go by. Another will come up.",
      ],
      lost: [
        "Say goodbye to it kindly and make space on the shelf.",
        "Not today. Look again when you change the sheets.",
        "Give up the search and sort what you still have.",
      ],
      gossip: [
        "Put the phone in a drawer and let them talk.",
        "Skip the explaining today. Tomorrow it will matter less.",
        "Take back one sharp word and end the day quietly.",
      ],
      health: [
        "Clear the evening and sleep as long as you like.",
        "Take a slow walk around the block and nothing more.",
        "Sit down, breathe out, and leave the dishes for the morning.",
      ],
    },
  },
  poemForm: "Three short lines, after the Korean sijo",
  poems: {
    daikichi: [
      { no: 1, lines: ["I swept the snow from the front gate.", "Before the broom was back in its corner,", "a magpie had brought you up the path."] },
      { no: 2, lines: ["The whole valley smells of new rice.", "Every door on the lane stands open.", "Come in, come in. There is a bowl for you."] },
      { no: 3, lines: ["One lantern, then ten along the river,", "then so many the water forgets it is night.", "Yours is the one out in front."] },
    ],
    kichi: [
      { no: 1, lines: ["Ice drips from the eaves all morning.", "The old plum tree counts along.", "By noon it has opened one flower."] },
      { no: 2, lines: ["The ferry is late, the river is calm.", "The boatman hums as he ties the rope.", "There is room for you by the bow."] },
      { no: 3, lines: ["Tea at dawn, a window, a book.", "One line makes me look up and smile.", "Whatever comes now is extra."] },
    ],
    chukichi: [
      { no: 1, lines: ["Halfway up, the wind turns cool.", "The road I climbed looks like thread.", "I share my pear with the view."] },
      { no: 2, lines: ["Not quite round, tonight's moon", "still finds the well and the white cat.", "It will do. It will do nicely."] },
      { no: 3, lines: ["Rain came in the night and left early.", "The bean rows stand a finger taller.", "I pull one weed and call it work."] },
    ],
    shokichi: [
      { no: 1, lines: ["A flower the size of a button", "has come up between two stones.", "I walk around it all day long."] },
      { no: 2, lines: ["Drip by drip the jar fills up.", "A sparrow leaves with one grain.", "Small is how most things arrive."] },
      { no: 3, lines: ["One candle will not light the house.", "It lights the page, the cup, my hand.", "That is enough to begin."] },
    ],
    hankichi: [
      { no: 1, lines: ["Sun on the front hill, rain on the back.", "The washing dries, the jars stay cool.", "I carry a hat and an umbrella."] },
      { no: 2, lines: ["High tide floats the boat off the sand.", "Low tide uncovers a path to the island.", "Either way, I can get across."] },
      { no: 3, lines: ["The letter came with a page missing.", "I know how it starts and how it ends.", "Tonight I will write the middle."] },
    ],
    suekichi: [
      { no: 1, lines: ["Dark on the pass, and colder than I thought.", "Then a rooster, far below.", "Look back. See how much road is done."] },
      { no: 2, lines: ["A knot took up my whole afternoon.", "At dusk one thread came loose.", "I am wearing the scarf tomorrow."] },
      { no: 3, lines: ["The spring greens are bitter at first.", "Keep chewing, my grandmother said.", "There it is, the sweetness."] },
    ],
    sueshokichi: [
      { no: 1, lines: ["A water strider crosses the pond", "without spilling a single cloud.", "Nothing else happened. What a good day."] },
      { no: 2, lines: ["Same step, same sun, same persimmon tree.", "The same bird clears its throat.", "Today I learn its name."] },
      { no: 3, lines: ["The wheel turns, the thread runs on.", "The stream goes where it always goes.", "I hum the tune I know and keep working."] },
    ],
    shokyo: [
      { no: 1, lines: ["A pebble in my shoe again.", "I sit by the road and shake it out.", "The sun is still high. No harm done."] },
      { no: 2, lines: ["I left without looking at the sky.", "Now a stranger and I share one roof edge,", "trading stories until it clears."] },
      { no: 3, lines: ["The lamp burns low over my sewing.", "I put the needle back in its cloth.", "The sleeve can wait until morning."] },
    ],
    kyo: [
      { no: 1, lines: ["Cloud sits on the pass this evening.", "The innkeeper says to try the soup.", "The mountain will be there tomorrow."] },
      { no: 2, lines: ["The stepping stones are under water.", "I put down my bag and listen.", "When the river is done, I will cross."] },
      { no: 3, lines: ["Bare branches, and the wind goes through.", "Underground, the roots are busy.", "They have already started on spring."] },
    ],
    daikyo: [
      { no: 1, lines: ["No footprints on the road but snow.", "I feed the stove and dry my socks.", "Tonight the road can rest as well."] },
      { no: 2, lines: ["The wall came down in the night.", "I set the big stones first, then the small.", "It stands a little straighter now."] },
      { no: 3, lines: ["No moon at all, so I spread a mat", "and lie back to count what is left.", "I lose my place at two hundred stars."] },
    ],
  },
};
