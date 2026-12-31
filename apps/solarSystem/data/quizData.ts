export type QuizScope = 'planet' | 'solar-system';

export interface QuizQuestion {
  id: number;
  planetId: string;
  scope: QuizScope;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export const PLANET_QUIZ_IDS = [
  'sun',
  'mercury',
  'venus',
  'earth',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'pluto',
] as const;

export const quizQuestions: QuizQuestion[] = [
  // General Solar System trivia (16 questions)
  {
    id: 1,
    planetId: 'mars',
    scope: 'solar-system',
    question: 'Which planet is known as the Red Planet?',
    options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
    correctAnswer: 'Mars',
    explanation: 'Mars looks rusty red because its soil is full of iron oxide (the same stuff as rust!).',
  },
  {
    id: 2,
    planetId: 'jupiter',
    scope: 'solar-system',
    question: 'Which planet is the largest in our solar system?',
    options: ['Saturn', 'Neptune', 'Earth', 'Jupiter'],
    correctAnswer: 'Jupiter',
    explanation: 'Jupiter is so massive that more than 1,300 Earths could fit inside it!',
  },
  {
    id: 3,
    planetId: 'venus',
    scope: 'solar-system',
    question: 'Which planet spins backwards relative to most others?',
    options: ['Venus', 'Uranus', 'Mercury', 'Pluto'],
    correctAnswer: 'Venus',
    explanation: 'On Venus, the Sun rises in the west and sets in the east because Venus spins clockwise!',
  },
  {
    id: 4,
    planetId: 'saturn',
    scope: 'solar-system',
    question: 'Which planet has the most spectacular ring system?',
    options: ['Jupiter', 'Uranus', 'Saturn', 'Neptune'],
    correctAnswer: 'Saturn',
    explanation: 'Saturn has thousands of dazzling ringlets made of icy chunks and rock.',
  },
  {
    id: 5,
    planetId: 'mercury',
    scope: 'solar-system',
    question: 'What is the smallest major planet in our solar system?',
    options: ['Mars', 'Mercury', 'Earth', 'Venus'],
    correctAnswer: 'Mercury',
    explanation: "Mercury is only slightly bigger than Earth's Moon!",
  },
  {
    id: 6,
    planetId: 'venus',
    scope: 'solar-system',
    question: 'Which planet is the hottest in the solar system?',
    options: ['Mercury', 'Venus', 'Mars', 'Jupiter'],
    correctAnswer: 'Venus',
    explanation: 'Venus has thick carbon dioxide clouds that trap heat like a giant blanket, reaching 462°C!',
  },
  {
    id: 7,
    planetId: 'uranus',
    scope: 'solar-system',
    question: 'Which planet is an "Ice Giant" that rotates completely on its side?',
    options: ['Neptune', 'Saturn', 'Uranus', 'Jupiter'],
    correctAnswer: 'Uranus',
    explanation: 'Uranus is tilted about 98 degrees, so it rolls around the Sun like a barrel!',
  },
  {
    id: 8,
    planetId: 'jupiter',
    scope: 'solar-system',
    question: 'Which planet has a massive storm known as the Great Red Spot?',
    options: ['Mars', 'Venus', 'Jupiter', 'Neptune'],
    correctAnswer: 'Jupiter',
    explanation: 'The Great Red Spot is a raging storm on Jupiter that is wider than our entire planet Earth!',
  },
  {
    id: 10,
    planetId: 'sun',
    scope: 'solar-system',
    question: "Which celestial body holds 99.8% of the entire solar system's mass?",
    options: ['Jupiter', 'The Sun', 'Saturn', 'Earth'],
    correctAnswer: 'The Sun',
    explanation: 'The Sun is enormous! Its massive gravity keeps every planet in orbit around it.',
  },
  {
    id: 11,
    planetId: 'pluto',
    scope: 'solar-system',
    question: 'Which dwarf planet features a famous heart-shaped glacier?',
    options: ['Ceres', 'Eris', 'Pluto', 'Makemake'],
    correctAnswer: 'Pluto',
    explanation: "NASA's New Horizons spacecraft photographed Pluto's bright nitrogen-ice heart, Tombaugh Regio.",
  },
  {
    id: 12,
    planetId: 'neptune',
    scope: 'solar-system',
    question: 'Which planet is the windiest in our solar system?',
    options: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'],
    correctAnswer: 'Neptune',
    explanation: "Neptune's supersonic winds whip clouds at up to 2,100 km/h, faster than the speed of sound!",
  },
  {
    id: 13,
    planetId: 'saturn',
    scope: 'solar-system',
    question: 'Which planet has the most known moons?',
    options: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'],
    correctAnswer: 'Saturn',
    explanation: 'Saturn leads the solar system with over 146 confirmed moons, including giant Titan.',
  },
  {
    id: 14,
    planetId: 'venus',
    scope: 'solar-system',
    question: 'A day on this planet is actually longer than its year.',
    options: ['Mercury', 'Venus', 'Mars', 'Pluto'],
    correctAnswer: 'Venus',
    explanation: 'Venus takes 243 Earth days to spin once, but only 225 Earth days to orbit the Sun!',
  },
  {
    id: 15,
    planetId: 'mars',
    scope: 'solar-system',
    question: 'Which planet is home to Olympus Mons, the largest volcano in the solar system?',
    options: ['Venus', 'Earth', 'Mars', 'Mercury'],
    correctAnswer: 'Mars',
    explanation: 'Olympus Mons on Mars is nearly three times taller than Mount Everest!',
  },
  {
    id: 17,
    planetId: 'earth',
    scope: 'solar-system',
    question: 'Which planet is the only one known to currently support life?',
    options: ['Mars', 'Venus', 'Earth', 'Titan'],
    correctAnswer: 'Earth',
    explanation: 'Earth sits in the "Goldilocks Zone" with liquid water oceans and a breathable atmosphere.',
  },
  {
    id: 18,
    planetId: 'mercury',
    scope: 'solar-system',
    question: 'Which planet is closest to the Sun?',
    options: ['Venus', 'Mercury', 'Earth', 'Mars'],
    correctAnswer: 'Mercury',
    explanation: 'Mercury zips around the Sun in just 88 Earth days because it is so close!',
  },

  // Sun-specific questions (5)
  {
    id: 101,
    planetId: 'sun',
    scope: 'planet',
    question: 'About how many Earths could fit inside the Sun?',
    options: ['About 100', 'About 1,000', 'About 10,000', 'About 1 million'],
    correctAnswer: 'About 1 million',
    explanation: 'The Sun is roughly 1.39 million km wide, so around one million Earths could fit inside it!',
  },
  {
    id: 102,
    planetId: 'sun',
    scope: 'planet',
    question: 'Which gas makes up the largest share (about 73%) of the Sun?',
    options: ['Hydrogen', 'Oxygen', 'Carbon dioxide', 'Nitrogen'],
    correctAnswer: 'Hydrogen',
    explanation: 'The Sun is roughly 73% hydrogen and 25% helium, with only about 2% other elements.',
  },
  {
    id: 103,
    planetId: 'sun',
    scope: 'planet',
    question: 'About how long does sunlight take to travel from the Sun to Earth?',
    options: ['8 seconds', '8 minutes', '8 hours', '8 days'],
    correctAnswer: '8 minutes',
    explanation: 'Even at the speed of light, sunshine takes about 8 minutes to cross space to Earth!',
  },
  {
    id: 104,
    planetId: 'sun',
    scope: 'planet',
    question: "Which NASA spacecraft launched in 2018 became the first to \"touch\" the Sun's corona?",
    options: ['Parker Solar Probe', 'Voyager 2', 'New Horizons', 'Cassini'],
    correctAnswer: 'Parker Solar Probe',
    explanation: 'Parker Solar Probe uses a thick carbon-composite heat shield to handle temperatures up to 1,400°C!',
  },
  {
    id: 105,
    planetId: 'sun',
    scope: 'planet',
    question: "About how hot is the Sun's visible surface?",
    options: ['460°C', '1,200°C', '5,500°C', '100,000°C'],
    correctAnswer: '5,500°C',
    explanation: "The Sun's surface burns around 5,500°C, while its core reaches an incredible 15 million °C!",
  },

  // Mercury-specific questions (5)
  {
    id: 201,
    planetId: 'mercury',
    scope: 'planet',
    question: 'How long is one year (a full orbit around the Sun) on Mercury?',
    options: ['28 Earth days', '88 Earth days', '225 Earth days', '365 Earth days'],
    correctAnswer: '88 Earth days',
    explanation: 'Because Mercury is closest to the Sun, it zips around in 88 Earth days, giving you 4 birthdays per Earth year!',
  },
  {
    id: 202,
    planetId: 'mercury',
    scope: 'planet',
    question: 'How many moons orbit Mercury?',
    options: ['0', '1', '2', '5'],
    correctAnswer: '0',
    explanation: 'Mercury has no moons because the nearby Sun pulls so strongly with its gravity.',
  },
  {
    id: 203,
    planetId: 'mercury',
    scope: 'planet',
    question: 'What surprising discovery did the MESSENGER orbiter make in shadowed craters near Mercury\'s poles?',
    options: ['Liquid lava lakes', 'Water ice', 'Thick green clouds', 'Tiny moonlets'],
    correctAnswer: 'Water ice',
    explanation: 'Even though Mercury is right next to the Sun, permanently shadowed polar craters stay cold enough to hide water ice!',
  },
  {
    id: 204,
    planetId: 'mercury',
    scope: 'planet',
    question: 'Why does Mercury swing from -173°C at night to 427°C during the day?',
    options: [
      'It has no thick atmosphere to trap heat',
      'Giant ice geysers erupt each night',
      'Its rings block sunlight every hour',
      'Its moons cast long shadows',
    ],
    correctAnswer: 'It has no thick atmosphere to trap heat',
    explanation: 'With only a trace exosphere, Mercury heats up fast in sunlight and loses heat quickly on the dark side.',
  },
  {
    id: 205,
    planetId: 'mercury',
    scope: 'planet',
    question: 'Which spacecraft became the first to fly past Mercury in 1974-1975?',
    options: ['Mariner 10', 'Viking 1', 'Juno', 'New Horizons'],
    correctAnswer: 'Mariner 10',
    explanation: 'Mariner 10 photographed nearly half of Mercury and showed off its heavily cratered surface.',
  },

  // Venus-specific questions (5)
  {
    id: 301,
    planetId: 'venus',
    scope: 'planet',
    question: 'In which direction does the Sun rise on Venus?',
    options: ['In the west', 'In the east', 'In the north', 'It never rises'],
    correctAnswer: 'In the west',
    explanation: 'Venus spins backwards compared to most planets, so the Sun rises in the west and sets in the east!',
  },
  {
    id: 302,
    planetId: 'venus',
    scope: 'planet',
    question: 'Which gas makes up about 96.5% of Venus\'s thick atmosphere?',
    options: ['Carbon Dioxide', 'Oxygen', 'Hydrogen', 'Methane'],
    correctAnswer: 'Carbon Dioxide',
    explanation: 'Carbon dioxide traps heat like a giant blanket, making Venus about 462°C on the surface!',
  },
  {
    id: 303,
    planetId: 'venus',
    scope: 'planet',
    question: 'What are the thick clouds surrounding Venus made of?',
    options: ['Sulfuric acid', 'Frozen methane', 'Water ice', 'Rusty dust'],
    correctAnswer: 'Sulfuric acid',
    explanation: 'Venus is wrapped in dense sulfuric acid clouds driven by winds up to 360 km/h.',
  },
  {
    id: 304,
    planetId: 'venus',
    scope: 'planet',
    question: 'How does one day (243 Earth days) on Venus compare to one year (225 Earth days)?',
    options: [
      'A day is longer than its year',
      'A day is half as long as its year',
      'A day and a year are exactly equal',
      'A day is only 10 hours long',
    ],
    correctAnswer: 'A day is longer than its year',
    explanation: 'Venus rotates so slowly that it finishes an orbit around the Sun before completing one full spin!',
  },
  {
    id: 305,
    planetId: 'venus',
    scope: 'planet',
    question: 'How did NASA\'s Magellan spacecraft map Venus\'s surface through its thick clouds?',
    options: ['Using radar', 'By landing a rover', 'With a parachute camera', 'Using solar flares'],
    correctAnswer: 'Using radar',
    explanation: 'Magellan bounced radar waves through the clouds from 1989 to 1994, revealing thousands of volcanoes and lava plains.',
  },

  // Earth-specific questions (5)
  {
    id: 20,
    planetId: 'earth',
    scope: 'planet',
    question: "About how much of Earth's surface is covered by liquid water?",
    options: ['25%', '50%', '70%', '95%'],
    correctAnswer: '70%',
    explanation: 'Roughly 70% of Earth is covered by oceans, which is why astronauts call it the Blue Marble.',
  },
  {
    id: 401,
    planetId: 'earth',
    scope: 'planet',
    question: "Which gas makes up the largest share (about 78%) of Earth's atmosphere?",
    options: ['Nitrogen', 'Oxygen', 'Argon', 'Carbon dioxide'],
    correctAnswer: 'Nitrogen',
    explanation: "Earth's air is mostly nitrogen (78%), with oxygen making up about 21%!",
  },
  {
    id: 402,
    planetId: 'earth',
    scope: 'planet',
    question: 'About how many sunrises do astronauts on the International Space Station see each day?',
    options: ['1', '4', '16', '50'],
    correctAnswer: '16',
    explanation: 'Because the ISS zooms around Earth 400 km above us, astronauts witness 16 sunrises every single day!',
  },
  {
    id: 403,
    planetId: 'earth',
    scope: 'planet',
    question: 'Who became the first human to orbit Earth in 1961?',
    options: ['Yuri Gagarin', 'Neil Armstrong', 'Galileo Galilei', 'Clyde Tombaugh'],
    correctAnswer: 'Yuri Gagarin',
    explanation: 'Yuri Gagarin completed one orbit around Earth in 108 minutes aboard Vostok 1.',
  },
  {
    id: 404,
    planetId: 'earth',
    scope: 'planet',
    question: 'About how fast does Earth zoom around the Sun?',
    options: ['1,000 km/h', '10,700 km/h', '107,000 km/h', '1,000,000 km/h'],
    correctAnswer: '107,000 km/h',
    explanation: 'Earth travels at roughly 107,000 km/h around the Sun while keeping our oceans and air safely in place!',
  },

  // Mars-specific questions (5)
  {
    id: 21,
    planetId: 'mars',
    scope: 'planet',
    question: 'What are the names of the two small moons orbiting Mars?',
    options: ['Io and Europa', 'Phobos and Deimos', 'Titan and Mimas', 'Charon and Nix'],
    correctAnswer: 'Phobos and Deimos',
    explanation: 'Mars has two tiny, potato-shaped moons named Phobos and Deimos.',
  },
  {
    id: 501,
    planetId: 'mars',
    scope: 'planet',
    question: 'What gives Mars its famous rusty red color?',
    options: ['Iron oxide (rust) in the ground', 'Thick red clouds', 'Hot flowing lava', 'Red ocean plants'],
    correctAnswer: 'Iron oxide (rust) in the ground',
    explanation: 'Dust and rocks on Mars contain lots of iron oxide, the very same compound as rust on Earth.',
  },
  {
    id: 502,
    planetId: 'mars',
    scope: 'planet',
    question: 'What is Olympus Mons on Mars?',
    options: [
      'The largest volcano in the solar system',
      'A deep underground ocean',
      'A giant ice ring',
      'Mars\'s largest crater lake',
    ],
    correctAnswer: 'The largest volcano in the solar system',
    explanation: 'Olympus Mons towers nearly three times taller than Mount Everest!',
  },
  {
    id: 503,
    planetId: 'mars',
    scope: 'planet',
    question: 'Which aircraft made the first powered helicopter flights on another planet at Mars in 2021?',
    options: ['Ingenuity', 'Sputnik 1', 'Cassini', 'Mariner 2'],
    correctAnswer: 'Ingenuity',
    explanation: 'NASA\'s Ingenuity helicopter completed 72 powered flights in the thin Martian air!',
  },
  {
    id: 504,
    planetId: 'mars',
    scope: 'planet',
    question: 'Compared to Earth, about how high could you jump on Mars because of its weaker gravity?',
    options: ['Nearly 3 times higher', 'Half as high', 'The exact same height', '100 times higher'],
    correctAnswer: 'Nearly 3 times higher',
    explanation: "Mars's gravity is 3.7 m/s², much weaker than Earth's 9.8 m/s², letting you leap much higher!",
  },

  // Jupiter-specific questions (5)
  {
    id: 601,
    planetId: 'jupiter',
    scope: 'planet',
    question: "What is Jupiter's famous Great Red Spot?",
    options: [
      'A giant storm larger than Earth',
      'A tall snowy volcano',
      'A deep rocky canyon',
      'A ring of red dust',
    ],
    correctAnswer: 'A giant storm larger than Earth',
    explanation: 'The Great Red Spot is a raging, swirling storm wider than our entire planet Earth!',
  },
  {
    id: 602,
    planetId: 'jupiter',
    scope: 'planet',
    question: 'About how long is one day (one full spin) on Jupiter?',
    options: ['Less than 10 hours', '24 hours', '59 Earth days', '243 Earth days'],
    correctAnswer: 'Less than 10 hours',
    explanation: 'Jupiter spins so fast that one day lasts only about 9.93 hours, the shortest of any planet!',
  },
  {
    id: 603,
    planetId: 'jupiter',
    scope: 'planet',
    question: 'What are Jupiter\'s four largest moons (Io, Europa, Ganymede, and Callisto) called?',
    options: ['Galilean moons', 'Kuiper moons', 'Solar twins', 'Titan group'],
    correctAnswer: 'Galilean moons',
    explanation: 'Galileo discovered those four giant moons in 1610 using an early telescope.',
  },
  {
    id: 604,
    planetId: 'jupiter',
    scope: 'planet',
    question: 'Which two gases make up almost all of Jupiter\'s atmosphere?',
    options: [
      'Hydrogen and Helium',
      'Nitrogen and Oxygen',
      'Carbon Dioxide and Argon',
      'Sulfur and Methane',
    ],
    correctAnswer: 'Hydrogen and Helium',
    explanation: 'Jupiter is about 89.8% hydrogen and 10.2% helium, similar to the ingredients of a star!',
  },
  {
    id: 605,
    planetId: 'jupiter',
    scope: 'planet',
    question: 'About how many Earths could fit inside giant Jupiter?',
    options: ['About 10', 'About 95', 'Over 1,300', 'Only 2'],
    correctAnswer: 'Over 1,300',
    explanation: 'Jupiter is the biggest planet in our solar system with a diameter of 139,820 km!',
  },

  // Saturn-specific questions (5)
  {
    id: 19,
    planetId: 'saturn',
    scope: 'planet',
    question: "What are Saturn's spectacular rings primarily made of?",
    options: ['Gas and Dust', 'Iron and Rock', 'Ice and Rock', 'Pure Diamond'],
    correctAnswer: 'Ice and Rock',
    explanation: "Saturn's rings are billions of glittering pieces of water ice and rocky debris.",
  },
  {
    id: 701,
    planetId: 'saturn',
    scope: 'planet',
    question: 'If you had an ocean big enough to hold Saturn, what would happen?',
    options: [
      'Saturn would float',
      'Saturn would sink right away',
      'Saturn would turn into rock',
      'Saturn would explode',
    ],
    correctAnswer: 'Saturn would float',
    explanation: 'Saturn is less dense than liquid water, making it the only planet light enough to float!',
  },
  {
    id: 702,
    planetId: 'saturn',
    scope: 'planet',
    question: "What unusual geometric shape sits at Saturn's north pole jet stream?",
    options: ['A six-sided hexagon', 'A flat square', 'A three-sided triangle', 'A five-point star'],
    correctAnswer: 'A six-sided hexagon',
    explanation: 'A giant, spinning six-sided hexagon jet stream swirls around Saturn\'s north pole!',
  },
  {
    id: 703,
    planetId: 'saturn',
    scope: 'planet',
    question: 'Which mission orbited Saturn for 13 years and landed a probe on its moon Titan?',
    options: ['Cassini-Huygens', 'New Horizons', 'Mariner 10', 'Perseverance'],
    correctAnswer: 'Cassini-Huygens',
    explanation: 'From 2004 to 2017, Cassini-Huygens studied Saturn, its dazzling rings, and its moons up close.',
  },
  {
    id: 704,
    planetId: 'saturn',
    scope: 'planet',
    question: 'What did Cassini discover erupting from Saturn\'s icy moon Enceladus?',
    options: ['Icy water geysers', 'Burning lava rivers', 'Gold clouds', 'Lightning storms'],
    correctAnswer: 'Icy water geysers',
    explanation: 'Cassini spotted plumes of icy water shooting into space from cracks in Enceladus!',
  },

  // Uranus-specific questions (5)
  {
    id: 801,
    planetId: 'uranus',
    scope: 'planet',
    question: 'Which gas in Uranus\'s atmosphere gives the planet its pale cyan-blue color?',
    options: ['Methane', 'Oxygen', 'Sulfur dioxide', 'Nitrogen'],
    correctAnswer: 'Methane',
    explanation: 'Methane absorbs red sunlight and reflects soft blue-green light back toward space.',
  },
  {
    id: 802,
    planetId: 'uranus',
    scope: 'planet',
    question: 'What makes Uranus\'s spin unusual compared to other planets?',
    options: [
      'It rotates on its side like a rolling barrel',
      'It does not spin at all',
      'It spins upside down every day',
      'It wobbles into Earth\'s orbit',
    ],
    correctAnswer: 'It rotates on its side like a rolling barrel',
    explanation: 'Uranus is tilted dramatically on its side, giving it the strangest seasons in the solar system!',
  },
  {
    id: 803,
    planetId: 'uranus',
    scope: 'planet',
    question: 'Because Uranus rolls on its side, how long is straight sunlight followed by winter at each pole?',
    options: ['42 years each', '6 months each', '10 days each', '2 years each'],
    correctAnswer: '42 years each',
    explanation: 'During Uranus\'s 84-year orbit, each pole sees 42 straight years of daylight and 42 years of darkness!',
  },
  {
    id: 804,
    planetId: 'uranus',
    scope: 'planet',
    question: 'Which spacecraft is the only one to fly past Uranus so far (in 1986)?',
    options: ['Voyager 2', 'Juno', 'Cassini', 'SOHO'],
    correctAnswer: 'Voyager 2',
    explanation: 'Voyager 2 discovered 10 new moons and two faint rings during its historic 1986 flyby.',
  },
  {
    id: 805,
    planetId: 'uranus',
    scope: 'planet',
    question: 'Who became the first astronomer to discover Uranus with a telescope in 1781?',
    options: ['William Herschel', 'Galileo Galilei', 'Urbain Le Verrier', 'Clyde Tombaugh'],
    correctAnswer: 'William Herschel',
    explanation: "Herschel's discovery doubled the known size of our solar system overnight!",
  },

  // Neptune-specific questions (5)
  {
    id: 22,
    planetId: 'neptune',
    scope: 'planet',
    question: 'How was the planet Neptune first discovered in 1846?',
    options: ['By a space probe', 'By mathematical predictions', 'With binoculars', 'During a solar eclipse'],
    correctAnswer: 'By mathematical predictions',
    explanation: 'Astronomers noticed Uranus wobbling and used math to predict exactly where Neptune was hiding!',
  },
  {
    id: 901,
    planetId: 'neptune',
    scope: 'planet',
    question: 'How fast can Neptune\'s supersonic winds blow?',
    options: ['Up to 2,100 km/h', 'Up to 100 km/h', 'Up to 360 km/h', 'Up to 50 km/h'],
    correctAnswer: 'Up to 2,100 km/h',
    explanation: 'Neptune whips clouds around faster than the speed of sound, making it the windiest planet!',
  },
  {
    id: 902,
    planetId: 'neptune',
    scope: 'planet',
    question: 'How long does it take Neptune to complete one full orbit around the Sun?',
    options: ['165 Earth years', '12 Earth years', '29 Earth years', '84 Earth years'],
    correctAnswer: '165 Earth years',
    explanation: 'Neptune is so far out that it completed its first full orbit since 1846 in the year 2011!',
  },
  {
    id: 903,
    planetId: 'neptune',
    scope: 'planet',
    question: 'Which backwards-orbiting moon of Neptune did Voyager 2 spot erupting with nitrogen ice geysers?',
    options: ['Triton', 'Titan', 'Europa', 'Charon'],
    correctAnswer: 'Triton',
    explanation: 'Triton is Neptune\'s largest moon and shoots icy nitrogen plumes high into its thin sky.',
  },
  {
    id: 904,
    planetId: 'neptune',
    scope: 'planet',
    question: 'About how far from the Sun is Neptune compared to Earth?',
    options: ['More than 30 times farther', 'Twice as far', '5 times farther', '100 times farther'],
    correctAnswer: 'More than 30 times farther',
    explanation: 'Neptune orbits roughly 4.5 billion km from the Sun, more than 30 times Earth\'s distance!',
  },

  // Pluto-specific questions (5)
  {
    id: 1001,
    planetId: 'pluto',
    scope: 'planet',
    question: 'In which icy region at the edge of our solar system does Pluto orbit?',
    options: ['The Kuiper Belt', 'The inner asteroid belt', 'Between Mars and Jupiter', 'Inside the corona'],
    correctAnswer: 'The Kuiper Belt',
    explanation: 'The Kuiper Belt is a vast ring of icy worlds and dwarf planets beyond Neptune.',
  },
  {
    id: 1002,
    planetId: 'pluto',
    scope: 'planet',
    question: 'What is Pluto\'s bright, heart-shaped plain (Tombaugh Regio) made of?',
    options: ['Frozen nitrogen ice', 'Liquid water', 'Molten lava', 'Yellow sand'],
    correctAnswer: 'Frozen nitrogen ice',
    explanation: 'Pluto is so cold (-225°C) that nitrogen freezes solid into giant glaciers forming a heart shape!',
  },
  {
    id: 1003,
    planetId: 'pluto',
    scope: 'planet',
    question: 'Which spacecraft flew past Pluto in 2015 after a 9-year journey?',
    options: ['New Horizons', 'Voyager 2', 'Cassini', 'MESSENGER'],
    correctAnswer: 'New Horizons',
    explanation: 'New Horizons snapped the first close-up photos of Pluto\'s mountains and heart-shaped glacier.',
  },
  {
    id: 1004,
    planetId: 'pluto',
    scope: 'planet',
    question: 'Who suggested the name "Pluto" after Clyde Tombaugh discovered the dwarf planet in 1930?',
    options: [
      '11-year-old Venetia Burney',
      'Astronaut Yuri Gagarin',
      'William Herschel',
      'Galileo Galilei',
    ],
    correctAnswer: '11-year-old Venetia Burney',
    explanation: 'A young student in England suggested naming the distant, cold world after the Roman god of the underworld!',
  },
  {
    id: 1005,
    planetId: 'pluto',
    scope: 'planet',
    question: 'Which of these is Pluto\'s largest moon?',
    options: ['Charon', 'Phobos', 'Titan', 'Triton'],
    correctAnswer: 'Charon',
    explanation: 'Pluto has 5 known moons: Charon, Nix, Hydra, Kerberos, and Styx.',
  },
];

function shuffleCopy<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function cloneWithShuffledOptions(q: QuizQuestion): QuizQuestion {
  return {
    ...q,
    options: shuffleCopy(q.options),
  };
}

export function selectQuizQuestions(planetId?: string, count: number = 5): QuizQuestion[] {
  if (count <= 0) {
    return [];
  }

  if (planetId) {
    const matching = quizQuestions.filter(
      (q) => q.scope === 'planet' && q.planetId === planetId
    );
    if (matching.length > 0) {
      return shuffleCopy(matching).slice(0, count).map(cloneWithShuffledOptions);
    }
  }

  const pool = shuffleCopy(quizQuestions);
  const picked: QuizQuestion[] = [];
  const usedIds = new Set<number>();
  const usedPlanets = new Set<string>();

  for (const q of pool) {
    if (picked.length >= count) break;
    if (!usedPlanets.has(q.planetId)) {
      picked.push(q);
      usedIds.add(q.id);
      usedPlanets.add(q.planetId);
    }
  }

  if (picked.length < count) {
    for (const q of pool) {
      if (picked.length >= count) break;
      if (!usedIds.has(q.id)) {
        picked.push(q);
        usedIds.add(q.id);
      }
    }
  }

  return picked.map(cloneWithShuffledOptions);
}
