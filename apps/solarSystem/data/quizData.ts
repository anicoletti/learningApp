export interface QuizQuestion {
  id: number;
  planetId: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export const quizQuestions: QuizQuestion[] = [
  {
    id: 1,
    planetId: 'mars',
    question: 'Which planet is known as the Red Planet?',
    options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
    correctAnswer: 'Mars',
    explanation: 'Mars looks rusty red because its soil is full of iron oxide (the same stuff as rust!).',
  },
  {
    id: 2,
    planetId: 'jupiter',
    question: 'Which planet is the largest in our solar system?',
    options: ['Saturn', 'Neptune', 'Earth', 'Jupiter'],
    correctAnswer: 'Jupiter',
    explanation: 'Jupiter is so massive that more than 1,300 Earths could fit inside it!',
  },
  {
    id: 3,
    planetId: 'venus',
    question: 'Which planet spins backwards relative to most others?',
    options: ['Venus', 'Uranus', 'Mercury', 'Pluto'],
    correctAnswer: 'Venus',
    explanation: 'On Venus, the Sun rises in the west and sets in the east because Venus spins clockwise!',
  },
  {
    id: 4,
    planetId: 'saturn',
    question: 'Which planet has the most spectacular ring system?',
    options: ['Jupiter', 'Uranus', 'Saturn', 'Neptune'],
    correctAnswer: 'Saturn',
    explanation: 'Saturn has thousands of dazzling ringlets made of icy chunks and rock.',
  },
  {
    id: 5,
    planetId: 'mercury',
    question: 'What is the smallest major planet in our solar system?',
    options: ['Mars', 'Mercury', 'Earth', 'Venus'],
    correctAnswer: 'Mercury',
    explanation: 'Mercury is only slightly bigger than Earth\'s Moon!',
  },
  {
    id: 6,
    planetId: 'venus',
    question: 'Which planet is the hottest in the solar system?',
    options: ['Mercury', 'Venus', 'Mars', 'Jupiter'],
    correctAnswer: 'Venus',
    explanation: 'Venus has thick carbon dioxide clouds that trap heat like a giant blanket, reaching 462°C!',
  },
  {
    id: 7,
    planetId: 'uranus',
    question: 'Which planet is an "Ice Giant" that rotates completely on its side?',
    options: ['Neptune', 'Saturn', 'Uranus', 'Jupiter'],
    correctAnswer: 'Uranus',
    explanation: 'Uranus is tilted about 98 degrees, so it rolls around the Sun like a barrel!',
  },
  {
    id: 8,
    planetId: 'jupiter',
    question: 'Which planet has a massive storm known as the Great Red Spot?',
    options: ['Mars', 'Venus', 'Jupiter', 'Neptune'],
    correctAnswer: 'Jupiter',
    explanation: 'The Great Red Spot is a raging storm on Jupiter that is wider than our entire planet Earth!',
  },
  {
    id: 10,
    planetId: 'sun',
    question: "Which celestial body holds 99.8% of the entire solar system's mass?",
    options: ['Jupiter', 'The Sun', 'Saturn', 'Earth'],
    correctAnswer: 'The Sun',
    explanation: 'The Sun is enormous! Its massive gravity keeps every planet in orbit around it.',
  },
  {
    id: 11,
    planetId: 'pluto',
    question: 'Which dwarf planet features a famous heart-shaped glacier?',
    options: ['Ceres', 'Eris', 'Pluto', 'Makemake'],
    correctAnswer: 'Pluto',
    explanation: 'NASA\'s New Horizons spacecraft photographed Pluto\'s bright nitrogen-ice heart, Tombaugh Regio.',
  },
  {
    id: 12,
    planetId: 'neptune',
    question: 'Which planet is the windiest in our solar system?',
    options: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'],
    correctAnswer: 'Neptune',
    explanation: 'Neptune\'s supersonic winds whip clouds at up to 2,100 km/h, faster than the speed of sound!',
  },
  {
    id: 13,
    planetId: 'saturn',
    question: 'Which planet has the most known moons?',
    options: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'],
    correctAnswer: 'Saturn',
    explanation: 'Saturn leads the solar system with over 146 confirmed moons, including giant Titan.',
  },
  {
    id: 14,
    planetId: 'venus',
    question: 'A day on this planet is actually longer than its year.',
    options: ['Mercury', 'Venus', 'Mars', 'Pluto'],
    correctAnswer: 'Venus',
    explanation: 'Venus takes 243 Earth days to spin once, but only 225 Earth days to orbit the Sun!',
  },
  {
    id: 15,
    planetId: 'mars',
    question: 'Which planet is home to Olympus Mons, the largest volcano in the solar system?',
    options: ['Venus', 'Earth', 'Mars', 'Mercury'],
    correctAnswer: 'Mars',
    explanation: 'Olympus Mons on Mars is nearly three times taller than Mount Everest!',
  },
  {
    id: 17,
    planetId: 'earth',
    question: 'Which planet is the only one known to currently support life?',
    options: ['Mars', 'Venus', 'Earth', 'Titan'],
    correctAnswer: 'Earth',
    explanation: 'Earth sits in the "Goldilocks Zone" with liquid water oceans and a breathable atmosphere.',
  },
  {
    id: 18,
    planetId: 'mercury',
    question: 'Which planet is closest to the Sun?',
    options: ['Venus', 'Mercury', 'Earth', 'Mars'],
    correctAnswer: 'Mercury',
    explanation: 'Mercury zips around the Sun in just 88 Earth days because it is so close!',
  },
  {
    id: 19,
    planetId: 'saturn',
    question: "What are Saturn's spectacular rings primarily made of?",
    options: ['Gas and Dust', 'Iron and Rock', 'Ice and Rock', 'Pure Diamond'],
    correctAnswer: 'Ice and Rock',
    explanation: 'Saturn\'s rings are billions of glittering pieces of water ice and rocky debris.',
  },
  {
    id: 20,
    planetId: 'earth',
    question: 'About how much of Earth\'s surface is covered by liquid water?',
    options: ['25%', '50%', '70%', '95%'],
    correctAnswer: '70%',
    explanation: 'Roughly 70% of Earth is covered by oceans, which is why astronauts call it the Blue Marble.',
  },
  {
    id: 21,
    planetId: 'mars',
    question: 'What are the names of the two small moons orbiting Mars?',
    options: ['Io and Europa', 'Phobos and Deimos', 'Titan and Mimas', 'Charon and Nix'],
    correctAnswer: 'Phobos and Deimos',
    explanation: 'Mars has two tiny, potato-shaped moons named Phobos and Deimos.',
  },
  {
    id: 22,
    planetId: 'neptune',
    question: 'How was the planet Neptune first discovered in 1846?',
    options: ['By a space probe', 'By mathematical predictions', 'With binoculars', 'During a solar eclipse'],
    correctAnswer: 'By mathematical predictions',
    explanation: 'Astronomers noticed Uranus wobbling and used math to predict exactly where Neptune was hiding!',
  },
];

export function selectQuizQuestions(planetId?: string, count: number = 5): QuizQuestion[] {
  if (!planetId) {
    return [...quizQuestions].sort(() => 0.5 - Math.random()).slice(0, count);
  }
  const matching = quizQuestions.filter((q) => q.planetId === planetId);
  const others = quizQuestions
    .filter((q) => q.planetId !== planetId)
    .sort(() => 0.5 - Math.random());
  const combined = [...matching, ...others].slice(0, count);
  return combined.sort(() => 0.5 - Math.random());
}
