import type { Line, Mission } from "./types";

export const WORLD_INTRO: Line[] = [
  { who: "narrator", text: "Far above the clouds, a little ship called the Skylark is waking up.", mood: "calm" },
  { who: "luna", text: "Good morning, {name}! I'm Luna. I love the Moon, planets and big questions.", mood: "cheer" },
  { who: "nova", text: "Beep! I'm Nova. I love measuring things. Exactly. Precisely. Beep.", mood: "happy" },
  { who: "luna", text: "Kids from Earth send us questions. We fly out and find the answers.", nav: "Kids from Earth send us their questions. We fly out, collect clues, test our ideas, and find out what is really true.", mood: "happy" },
  { who: "nova", text: "Sometimes I guess wrong. Then I learn something new! Beep boop.", mood: "oops" },
  { who: "luna", text: "Our first stop is the Moon. Ready, {name}? Let's fly!", mood: "cheer" },
];

export const MOON_MISSIONS: Mission[] = [
  {
    id: "moon-shapes",
    world: "moon",
    number: 1,
    title: "Moon Shapes",
    question: "Why does the Moon change shape?",
    scene: "orbit",
    icon: "phases",
    needsStars: 0,
    hook: [
      { who: "narrator", text: "A message arrives from Earth.", mood: "calm" },
      { who: "kid", text: "Hi Luna and Nova! Last week the Moon was round. Now it's a thin smile. Why does it change shape?" },
      { who: "nova", text: "Beep! I know! Earth's shadow covers part of it. Ninety-nine percent sure.", nav: "Beep! Easy. Earth's shadow falls on the Moon and covers part of it. I am ninety-nine percent sure.", mood: "happy" },
      { who: "luna", text: "Hmm, maybe. Let's not guess. Let's test it!", nav: "Hmm. That's one idea, Nova. Good scientists test ideas. Let's fly out and test it!", mood: "think" },
    ],
    predict: {
      question: "What do YOU think makes the Moon change shape?",
      options: [
        { id: "shadow", label: "Earth's shadow covers it", art: "shadow" },
        { id: "angle", label: "We see different parts of its sunny side", art: "angle" },
        { id: "clouds", label: "Clouds hide part of it", art: "clouds" },
      ],
      correct: "angle",
      right: [{ who: "luna", text: "You predicted it! We see different parts of the Moon's sunny side.", mood: "cheer" }],
      wrong: [
        { who: "luna", text: "Great guess! Lots of grown-ups think that too. Now you know the real reason!", mood: "happy" },
      ],
    },
    reveal: [
      { who: "nova", text: "Beep... Earth's shadow only touched the Moon once. At full Moon. I was wrong!", mood: "oops" },
      { who: "luna", text: "The Sun always lights half of the Moon. Like a ball under a lamp.", nav: "The Sun always lights exactly half of the Moon, like a ball held near a lamp. As the Moon goes around Earth, we see more or less of that lit half.", mood: "happy" },
      { who: "nova", text: "When Earth's shadow DOES hit the Moon, that's a lunar eclipse. Rare! Beep!", mood: "wow" },
    ],
    word: { word: "Phase", meaning: "The shape of the Moon's lit part that we see from Earth.", navMeaning: "A phase is how much of the Moon's sunlit half we can see from Earth. It depends on where the Moon is in its orbit." },
    journal: { title: "Why the Moon changes shape", fact: "The Sun lights half the Moon. We see different amounts of that half as the Moon orbits Earth." },
    sky: "Tonight, look for the Moon. What shape is it? Tell us in the Star Journal!",
  },
  {
    id: "phase-catcher",
    world: "moon",
    number: 2,
    title: "Phase Camera",
    question: "Can you photograph every Moon shape?",
    scene: "catcher",
    icon: "camera",
    needsStars: 0,
    hook: [
      { who: "luna", text: "Nova built a Moon camera! We need photos of every Moon shape.", mood: "cheer" },
      { who: "nova", text: "Watch the Moon go round. Snap when the shape matches the card. Beep!", nav: "The Moon will travel around Earth. Watch the view from Earth and press SNAP when it matches the card. Careful: some shapes come twice a month, lit on different sides!", mood: "happy" },
    ],
    reveal: [
      { who: "luna", text: "Look at your album! The shapes always come in the same order.", mood: "happy" },
      { who: "nova", text: "Growing bigger is called waxing. Shrinking is called waning. Beep!", nav: "When the lit part grows, the Moon is waxing. When it shrinks, it is waning. From the northern half of Earth, a waxing Moon is lit on the right.", mood: "wow" },
    ],
    word: { word: "Waxing", meaning: "When the Moon's lit part gets bigger each night.", navMeaning: "Waxing means the lit part is growing, from new Moon to full Moon. Waning means it is shrinking again." },
    journal: { title: "The Moon's photo album", fact: "Moon shapes always come in the same order: new, crescent, half, gibbous, full, and back again." },
  },
  {
    id: "moon-month",
    world: "moon",
    number: 3,
    title: "Moon Month",
    question: "How long does the Moon take to show all its shapes?",
    scene: "month",
    icon: "calendar",
    needsStars: 2,
    hook: [
      { who: "kid", text: "How long does the Moon take to go through all its shapes?" },
      { who: "luna", text: "Let's put the Moon cards in the right places around Earth. Then we'll time it!", mood: "happy" },
    ],
    predict: {
      question: "How long does the Moon take to show all its shapes?",
      options: [
        { id: "week", label: "About a week", art: "week" },
        { id: "month", label: "About a month", art: "month" },
        { id: "year", label: "About a year", art: "year" },
      ],
      correct: "month",
      right: [{ who: "nova", text: "Correct! Twenty-nine and a half days. Beep beep!", mood: "cheer" }],
      wrong: [{ who: "nova", text: "Good guess! It's actually about a month. Twenty-nine and a half days!", mood: "happy" }],
    },
    reveal: [
      { who: "luna", text: "One trip through all the shapes takes about a month.", nav: "From one new Moon to the next takes about 29.5 days. People long ago used the Moon as a calendar!", mood: "happy" },
      { who: "nova", text: "Fun fact! The word 'month' comes from the word 'Moon'. Beep!", mood: "wow" },
    ],
    word: { word: "Orbit", meaning: "The path one thing takes around another, like the Moon around Earth.", navMeaning: "An orbit is the curved path an object follows around another because of gravity. The Moon orbits Earth; Earth orbits the Sun." },
    journal: { title: "A Moon month", fact: "The Moon goes through all its shapes in about 29.5 days. That's where the word 'month' comes from." },
  },
  {
    id: "same-face",
    world: "moon",
    number: 4,
    title: "Same Face",
    question: "Why do we always see the same side of the Moon?",
    scene: "sameface",
    icon: "face",
    needsStars: 2,
    hook: [
      { who: "kid", text: "My grandma says we always see the same Moon face. Is that true?" },
      { who: "nova", text: "Then I'll park on the face we see. I want to see Earth all the time!", mood: "happy" },
      { who: "luna", text: "Help the Moon spin just right, so Nova can always see Earth.", nav: "Your job: set how fast the Moon spins while it orbits, so Earth always stays in Nova's sky.", mood: "think" },
    ],
    predict: {
      question: "Is the far side of the Moon always dark?",
      options: [
        { id: "dark", label: "Yes, always dark", art: "dark" },
        { id: "sunny", label: "No, it gets sunshine too", art: "sunny" },
      ],
      correct: "sunny",
      right: [{ who: "luna", text: "Yes! The far side gets day and night too.", mood: "cheer" }],
      wrong: [{ who: "luna", text: "Lots of people think so! But it gets sunshine too. It's just far, not dark.", mood: "happy" }],
    },
    reveal: [
      { who: "luna", text: "The Moon spins once each time it goes around Earth. So one face always looks at us.", nav: "The Moon spins exactly once for every trip around Earth. Earth's gravity slowed its spin long ago until it matched. That's why one face always points at us.", mood: "happy" },
      { who: "nova", text: "And the far side has day and night. It's far, not dark. Beep!", mood: "cheer" },
    ],
    word: { word: "Far side", meaning: "The side of the Moon we never see from Earth. It still gets sunshine!", navMeaning: "The far side is the half of the Moon that always faces away from Earth. It gets as much sunlight as the near side, just at different times." },
    journal: { title: "The Moon's hidden face", fact: "The Moon spins once per orbit, so the same side always faces Earth. The far side gets sunlight too." },
  },
  {
    id: "moon-hop",
    world: "moon",
    number: 5,
    title: "Moon Hop",
    question: "What would it feel like to jump on the Moon?",
    scene: "hop",
    icon: "jump",
    needsStars: 5,
    hook: [
      { who: "kid", text: "If I jumped on the Moon, what would happen?" },
      { who: "nova", text: "Time for a jump test! Then you land my lander. Gently please. Beep.", mood: "happy" },
    ],
    predict: {
      question: "If Nova jumps on the Moon, how high will it go?",
      options: [
        { id: "higher", label: "Higher than on Earth", art: "higher" },
        { id: "same", label: "The same", art: "same" },
        { id: "lower", label: "Lower than on Earth", art: "lower" },
      ],
      correct: "higher",
      right: [{ who: "nova", text: "Yes! Way higher! Wheeee! Beep!", mood: "cheer" }],
      wrong: [{ who: "nova", text: "Surprise! It went much higher. Wheeee! Beep!", mood: "wow" }],
    },
    reveal: [
      { who: "luna", text: "The Moon is smaller than Earth, so its pull is weaker.", nav: "The Moon has much less mass than Earth, so its gravity pulls only about one sixth as hard. You'd weigh less and jump about six times higher.", mood: "happy" },
      { who: "nova", text: "On the Moon you could jump six times higher. Boing boing!", mood: "cheer" },
    ],
    word: { word: "Gravity", meaning: "The pull that makes things fall down.", navMeaning: "Gravity is the pull between things with mass. Bigger, heavier worlds pull harder. Moon gravity is about 1/6 of Earth's." },
    journal: { title: "Moon jumping", fact: "Moon gravity is about one sixth of Earth's, so you could jump about six times higher." },
  },
  {
    id: "crater-maker",
    world: "moon",
    number: 6,
    title: "Crater Maker",
    question: "Why does the Moon have so many holes?",
    scene: "craters",
    icon: "crater",
    needsStars: 5,
    hook: [
      { who: "kid", text: "Why does the Moon have so many holes?" },
      { who: "luna", text: "Those are craters! Let's make some. Pick a space rock and aim.", mood: "cheer" },
    ],
    predict: {
      question: "Why does the Moon have more craters than Earth?",
      options: [
        { id: "more", label: "More rocks hit the Moon", art: "more" },
        { id: "air", label: "No air or weather to stop or erase them", art: "air" },
        { id: "soft", label: "The Moon is soft like cheese", art: "soft" },
      ],
      correct: "air",
      right: [{ who: "luna", text: "Spot on! No air, no rain, no wind. Craters stay for ages.", mood: "cheer" }],
      wrong: [{ who: "luna", text: "Good thinking! The real reason is: no air and no weather on the Moon.", mood: "happy" }],
    },
    reveal: [
      { who: "nova", text: "On Earth, air burns up small rocks. They become shooting stars!", mood: "wow" },
      { who: "luna", text: "The Moon has no air and no weather. So its craters stay for billions of years.", nav: "Earth's air burns up most small rocks, and wind, rain and moving rock slowly erase old craters. The Moon has none of that, so its craters last for billions of years.", mood: "happy" },
    ],
    word: { word: "Crater", meaning: "A round hole made when a space rock crashes into the ground.", navMeaning: "A crater is a bowl-shaped hole blasted out when a fast space rock hits a surface. Faster and bigger rocks make bigger craters." },
    journal: { title: "Crater collector", fact: "Craters form when space rocks hit. The Moon keeps them because it has no air or weather." },
  },
];

export function missionById(id: string): Mission | undefined {
  return MOON_MISSIONS.find((m) => m.id === id);
}
