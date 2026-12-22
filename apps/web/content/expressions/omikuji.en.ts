/**
 * 영어 뽑기 표현 자료다. 한국어 쪽지를 옮기지 않고 영어로 새로 지었다.
 * 칸마다 세 줄이고 시 번호 `no` 는 한국어 시와 짝이다. 흉 등급의 글은 겁주지 않고 할 일로 끝낸다.
 */
import type { OmikujiExpressionPack, Sourced } from "./types";

const SOURCES = [
  "https://en.wikipedia.org/wiki/O-mikuji",
  "https://kyoto.travel/en/travel-inspiration/omikuji-fortune/",
] as const;

const named = (value: string): Sourced<string> => ({ value, sources: SOURCES });

export const OMIKUJI_EXPRESSIONS_EN: OmikujiExpressionPack = {
  locale: "en",
  name: named("Omikuji"),
  grades: {
    daikichi: { name: named("Great blessing"), description: "The brightest slip in the box, a good day to begin what you have been putting off." },
    kichi: { name: named("Blessing"), description: "A clear, steady day when ordinary plans go well." },
    chukichi: { name: named("Middle blessing"), description: "Good news comes at a walking pace, so keep going." },
    shokichi: { name: named("Small blessing"), description: "Small pleasures turn up close to home." },
    hankichi: { name: named("Half blessing"), description: "Half is ready now, and the other half waits for your own hands." },
    suekichi: { name: named("Future blessing"), description: "The good part comes later, so leave some room for it." },
    sueshokichi: { name: named("Future small blessing"), description: "A small good thing is on its way, and there is no hurry." },
    shokyo: { name: named("Small misfortune"), description: "A day of small snags, best met by slowing down." },
    kyo: { name: named("Misfortune"), description: "Plans may stall today, so set one down and rest." },
    daikyo: { name: named("Great misfortune"), description: "The quietest slip in the box, a day to stay in, tidy up and wait for tomorrow." },
  },
  items: {
    wish: { name: named("Wishes") },
    waiting: { name: named("Awaited person") },
    lost: { name: named("Lost articles") },
    travel: { name: named("Travel") },
    business: { name: named("Business") },
    study: { name: named("Studies") },
    love: { name: named("Love") },
    health: { name: named("Health") },
  },
  lines: {
    daikichi: {
      wish: [
        "Say the wish out loud today and someone will offer a hand.",
        "The thing you wrote down last winter is about to happen.",
        "Ask once more. This time the answer is yes.",
      ],
      waiting: [
        "They are already on the way, and early.",
        "Your phone lights up with the name you hoped for.",
        "An old friend turns up at the door with a story to tell.",
      ],
      lost: [
        "Look in the coat you wore last. It is in the inside pocket.",
        "Someone kind has picked it up and is holding it for you.",
        "It is at eye level, on a shelf you pass every day.",
      ],
      travel: [
        "Take the window seat. The view is worth it.",
        "A wrong turn leads to the best meal of the trip.",
        "Go with the friend who laughs easily and you will talk all the way home.",
      ],
      business: [
        "Make the offer this morning. They were hoping you would.",
        "A regular brings two new faces through the door.",
        "The work you did carefully last month gets noticed.",
      ],
      study: [
        "The page that made no sense yesterday reads easily today.",
        "Explain it to a friend and you will find you know it.",
        "The question you practised is the one that comes up.",
      ],
      love: [
        "You both reach for the phone at the same moment.",
        "Suggest a walk. The answer comes before you finish asking.",
        "Someone remembers the small thing you said weeks ago.",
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
      waiting: [
        "Expect word by the end of the week.",
        "They are running a little late but in good spirits.",
        "Send a short hello and the reply comes the same day.",
      ],
      lost: [
        "Check beneath the car seat, then the bottom of the bag.",
        "Ask at the last counter you stood at.",
        "It turns up while you are looking for something else.",
      ],
      travel: [
        "A short trip does more good than a long one.",
        "Leave ten minutes early and the whole day runs smoothly.",
        "Follow the street with the most bicycles.",
      ],
      business: [
        "Plain terms and a clear price win the day.",
        "Return the call you missed. It is good news.",
        "Two small orders are better than one large promise.",
      ],
      study: [
        "Forty quiet minutes in the morning are enough.",
        "Copy the hard part out by hand and it stays with you.",
        "Sit near the front and ask the first question.",
      ],
      love: [
        "A plain thank-you says more than a clever line.",
        "Cook something simple together.",
        "They like the way you listen. Keep doing that.",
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
      waiting: [
        "Not today, but the day is already chosen.",
        "They are looking for the right words. Give them time.",
        "News reaches you through a mutual friend.",
      ],
      lost: [
        "Go back over your steps in the order you took them.",
        "It is at home, under something flat.",
        "A child or a neighbour knows where it is.",
      ],
      travel: [
        "Go, but keep one afternoon with no plan.",
        "The second train is the comfortable one.",
        "Pack an umbrella and you can enjoy the rain.",
      ],
      business: [
        "Steady customers matter more than a busy day.",
        "Read the agreement twice, then shake hands.",
        "Tidy the books this week and next week feels lighter.",
      ],
      study: [
        "Go back one chapter. The missing piece is there.",
        "Study with someone slower than you and you both learn.",
        "Finish one page completely before you open another.",
      ],
      love: [
        "Let the talk wander. The good part comes late.",
        "Ask about their day and leave your own for later.",
        "A shared joke does the work of a long letter.",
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
        "Something you had stopped expecting comes in the post.",
      ],
      waiting: [
        "A short message comes, and it is enough.",
        "They will stop by, though not for long.",
        "Someone else you like turns up first.",
      ],
      lost: [
        "Empty the bag onto the table. It is in the lining.",
        "Look where you keep your keys.",
        "You will find the lid today and the jar tomorrow.",
      ],
      travel: [
        "The next neighbourhood is far enough.",
        "Bring a snack. The bench by the river is free.",
        "Take the bus you never take.",
      ],
      business: [
        "A small sale, a warm goodbye, and they will come back.",
        "Fix the squeaky door before you change the sign.",
        "Answer the shortest message first and the rest follow.",
      ],
      study: [
        "Learn five new words and use one before supper.",
        "The library seat by the wall is yours today.",
        "Mark what you do not know in pencil. It is less than you think.",
      ],
      love: [
        "A smile in the lift is a fair beginning.",
        "Share the last slice.",
        "Send the photo that made you think of them.",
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
      waiting: [
        "They are waiting for you to write first.",
        "Meet halfway, at a place you both know.",
        "The plan holds if you confirm the time.",
      ],
      lost: [
        "You will find one of the pair. Keep looking for the other.",
        "Someone has seen it. Ask twice.",
        "It is in the room you have only half searched.",
      ],
      travel: [
        "Book the way there and leave the way back open.",
        "One of you should carry the map.",
        "Good weather until noon, so set out early.",
      ],
      business: [
        "They like the idea and want to see the numbers.",
        "Split the job with someone you trust.",
        "Finish the open order before you take a new one.",
      ],
      study: [
        "You know the first half well. Begin with the second.",
        "Close the book and say it back in your own words.",
        "Trade notes with the person beside you.",
      ],
      love: [
        "They are curious about you. Say a little more.",
        "One of you has to choose the restaurant. Let it be you.",
        "Say the kind half of the thought out loud.",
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
      waiting: [
        "Later than you would like, and gladder than you expect.",
        "They have not forgotten. They are finishing something.",
        "Leave the porch light on this week.",
      ],
      lost: [
        "It comes back when you clean for the new season.",
        "Stop looking for a day and you will remember.",
        "It is safe where it is. You will pass that way again.",
      ],
      travel: [
        "Read about the place this month and go the next.",
        "A postponed trip turns into a better one.",
        "Save the far town for when you have three free days.",
      ],
      business: [
        "Quiet now, busy later. Use the time to prepare.",
        "The customer who only looked today will return.",
        "Write the plan down and leave it for a night.",
      ],
      study: [
        "It feels slow because you are building the base.",
        "What you review tonight you will need next month.",
        "Keep the same hour every day and let it add up.",
      ],
      love: [
        "Friends first. Let it take its time.",
        "The second meeting goes better than the first.",
        "Keep their letter. You will read it differently in spring.",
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
      waiting: [
        "A postcard first, a visit later.",
        "Think of the last joke you shared, then write.",
        "They ask someone else how you are.",
      ],
      lost: [
        "Label the box this time and you will see what is missing.",
        "It is not gone, only put away too well.",
        "Someone returns it with an apology and a laugh.",
      ],
      travel: [
        "Walk one stop further than usual.",
        "Choose the seat first and the destination second.",
        "A day trip is plenty. Be home for supper.",
      ],
      business: [
        "Sweep the front step. Someone is about to stop by.",
        "Small margins today, a loyal customer by autumn.",
        "Try it with one table before you fill the room.",
      ],
      study: [
        "One solved problem is a good evening's work.",
        "Sharpen the pencils, open the book, read a single page.",
        "The part you find dull turns out to be useful later.",
      ],
      love: [
        "Learn how they take their coffee.",
        "A short note keeps better than a long speech.",
        "Sit on the same side of the table.",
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
      waiting: [
        "They are held up. Start supper without them.",
        "No word yet, so go and enjoy your own evening.",
        "Messages cross today. Wait until morning to reply.",
      ],
      lost: [
        "You will not find it in a hurry. Sit down and think first.",
        "Clear one drawer and see what appears.",
        "Let it go for now and use the spare.",
      ],
      travel: [
        "Expect a delay and bring a good book.",
        "Check the timetable twice before you leave.",
        "Stay near home and walk a street you know.",
      ],
      business: [
        "Hold the new idea until the old one is finished.",
        "Count twice, sign tomorrow.",
        "A slow day is a good day to tidy the shelves.",
      ],
      study: [
        "Your mind wanders today. Study in short stretches.",
        "Go over what you know and leave the new chapter closed.",
        "Put the hard one aside and sleep on it.",
      ],
      love: [
        "Words come out crooked today, so listen instead.",
        "Give each other an evening apart.",
        "Say sorry for the small thing and let it end there.",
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
      waiting: [
        "They will not come today. Make tea for one.",
        "Let the silence be and write to someone else.",
        "Close the calendar and pick a new day later.",
      ],
      lost: [
        "Stop searching for today and tidy the room.",
        "Write down where you last saw it, then rest.",
        "You can manage without it this week.",
      ],
      travel: [
        "Put the trip off until the weather settles.",
        "If you must go, travel light and by day.",
        "Unpack the bag and sleep in your own bed.",
      ],
      business: [
        "Make no promises today. Listen and take notes.",
        "Put the plan back in the drawer for a week.",
        "Close early and put the desk in order.",
      ],
      study: [
        "Nothing sticks tonight, so shut the book and rest.",
        "Arrange your notes and leave the reading for tomorrow.",
        "Go back to page one without scolding yourself.",
      ],
      love: [
        "Leave the argument unfinished and get some sleep.",
        "Do not read too much into one short reply. Wait a day.",
        "Spend the evening with an old friend.",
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
      waiting: [
        "Do not wait up tonight. Lock the door and sleep well.",
        "The road between you is long today. Leave it for next month.",
        "Put away the second cup and enjoy the quiet.",
      ],
      lost: [
        "Say goodbye to it kindly and make space on the shelf.",
        "Not today. Look again when you change the sheets.",
        "Give up the search and sort what you still have.",
      ],
      travel: [
        "Stay home and plan the route for another month.",
        "Travel by armchair today, with a map and a blanket.",
        "Let the train leave without you and take the slow road home.",
      ],
      business: [
        "Start nothing new. Finish, file and go home.",
        "Say you will think it over, and then do.",
        "Keep the shutters half down and mend what is worn.",
      ],
      study: [
        "Leave the desk. Sweep the floor and come back tomorrow.",
        "Read something easy, only for pleasure.",
        "Rest is today's lesson.",
      ],
      love: [
        "Write the letter and keep it in the drawer.",
        "Be gentle with yourself first. The rest can wait.",
        "Say goodnight early and talk when the week is over.",
      ],
      health: [
        "Clear the evening and sleep as long as you like.",
        "Take a slow walk around the block and nothing more.",
        "Sit down, breathe out, and leave the dishes for the morning.",
      ],
    },
  },
  poemForm: "sijo, a Korean three-line verse",
  poems: {
    daikichi: [
      { no: 1, lines: ["All night the snow came down and hid the path up to the gate.", "At dawn I took a broom and swept a line as wide as me.", "Who is this, already climbing it with plum blossom in hand?"] },
      { no: 2, lines: ["The tide went out so far today that children walked to the island.", "They filled their hats with shells and sang the whole way back across.", "I had meant to wait for a boat. I took off my shoes instead."] },
      { no: 3, lines: ["One swallow yesterday, and I was careful not to hope.", "Two more this morning, stitching blue above the barley field.", "By noon the eaves are full of wings. Leave every window open!"] },
    ],
    kichi: [
      { no: 1, lines: ["The persimmon tree my father planted leans across the wall.", "This year it bent so low the neighbours picked from their own side.", "They sent the basket back to us with chestnuts in the bottom."] },
      { no: 2, lines: ["Morning mist on the ferry rope, and no one at the landing.", "I ring the bell a single time and sit down on my bundle.", "Look, a lantern on the far bank has begun to move this way."] },
      { no: 3, lines: ["I set a bowl beneath the leak and went to sleep annoyed.", "The rain played on till daybreak, one clear note and then another.", "I woke up humming. Now I am not sure I want it mended."] },
    ],
    chukichi: [
      { no: 1, lines: ["Halfway up the mountain there is a stone shaped like a chair.", "The peak is still in cloud and the village small as buttons.", "I share my rice with a jay. We are neither of us in a hurry."] },
      { no: 2, lines: ["The moon tonight is not yet round, a little flat on one side.", "Still it finds the well, the step, the white cat on the roof.", "It is light enough to read by. What more would I ask of it?"] },
      { no: 3, lines: ["The kite went up, came down, went up, and tangled in the willow.", "My daughter climbed and freed it with a twig between her teeth.", "Now the wind has turned our way and the string hums in her hand."] },
    ],
    shokichi: [
      { no: 1, lines: ["A single radish seed has split the soil beside the step.", "Two leaves, no wider than the nail upon my smallest finger.", "I walk around it all day long as if it were a palace."] },
      { no: 2, lines: ["My sleeve was torn, and so I sat to mend it in the sun.", "The thread was red, the cloth was grey, I had no other colour.", "All afternoon, people asked me who had sewn the little flower."] },
      { no: 3, lines: ["The market closed, the lamps went out, my basket was half empty.", "The bean-cake seller called me back and gave me her last two.", "I ate the first. The second one is warm inside my pocket."] },
    ],
    hankichi: [
      { no: 1, lines: ["One oar is sound, the other cracked. The boat goes round in circles.", "The heron on the sandbar has been watching for an hour.", "Come down, friend, and take a side. Between us we can cross."] },
      { no: 2, lines: ["Clear sky over the eastern hill, and rain upon the western.", "I hung the washing on the line and stood there with the basket.", "Half dry is dry enough, I think, for one who walks in wind."] },
      { no: 3, lines: ["The letter came with one page gone, the middle of the story.", "I read the start, I read the end, and wondered about the river.", "Tonight I light the lamp and write the missing page myself."] },
    ],
    suekichi: [
      { no: 1, lines: ["Under the ice the river speaks too low for me to follow.", "I put my ear against the cold and heard it name the willows.", "They are bare sticks this evening. They have heard it too."] },
      { no: 2, lines: ["The jar of plums I sealed in June stands dark behind the door.", "The children ask me every week. I tell them, not till snowfall.", "This morning there was frost. They have set out the cups already."] },
      { no: 3, lines: ["The night train stops at every town, and no one gets on.", "I count the lamps, I lose my count, I lean against the window.", "Far off, one strip of paler dark. That must be the sea."] },
    ],
    sueshokichi: [
      { no: 1, lines: ["One cricket left, and late in the year, beneath the kitchen floor.", "It sings three notes and stops to rest, then finds the three again.", "I bank the fire on that side. We will both see the spring."] },
      { no: 2, lines: ["I planted bulbs and then forgot which corner I had chosen.", "Snow fell, snow went, I walked across the garden without looking.", "Today I stood on one leg, startled by a tip of green."] },
      { no: 3, lines: ["The lamp is low, the oil is dear, the book has many pages.", "I read one line and shut my eyes and turn it over slowly.", "Tomorrow, one line more. By summer I shall know the ending."] },
    ],
    shokyo: [
      { no: 1, lines: ["The wind has blown my hat across the stream and up the bank.", "I could wade in after it, but the water is still cold.", "Let the scarecrow wear it a while. I will go round by the bridge."] },
      { no: 2, lines: ["I burned the rice, I spilled the tea, I put my coat on backward.", "The sparrows on the fence have seen the whole of it and chatter.", "Fine. I shall sit down among them until the morning is over."] },
      { no: 3, lines: ["The gate is stiff with last night's rain and will not swing for me.", "I pushed it once, I pushed it twice, then hung my bag upon it.", "The sun is on the hinges now. I have an apple to finish."] },
    ],
    kyo: [
      { no: 1, lines: ["Cloud on the pass, and the innkeeper has taken in the lantern.", "She says the road was here last week and will be here tomorrow.", "I untie my shoes. There is soup, and somebody has a flute."] },
      { no: 2, lines: ["The pond froze over in the night with one red leaf inside it.", "I tapped the ice, and nothing moved, and so I left it there.", "It keeps its colour very well. The thaw will know what to do."] },
      { no: 3, lines: ["No fish today. The net came up with weed and one old sandal.", "I spread the net on the stones to dry and look for broken meshes.", "Needle, twine, a patch of sun. The sea can have its day of rest."] },
    ],
    daikyo: [
      { no: 1, lines: ["Snow to the sill, and still it falls. The village has gone quiet.", "I meant to go to seven doors. I cannot see the first.", "Then let me feed the stove and sleep. The snow is no one's fault."] },
      { no: 2, lines: ["The great wind took the autumn leaves, and then it took the fence.", "All night I lay and listened to it searching through the yard.", "Morning, and how wide the sky is! I pick up the boards one by one."] },
      { no: 3, lines: ["The moon is gone, the well is dark, my bucket comes up empty.", "I set it down beside the stones and sit until I am calm.", "Somewhere below, drop after drop, the water is coming back."] },
    ],
  },
};
