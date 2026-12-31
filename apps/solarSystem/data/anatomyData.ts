export interface AnatomyItem {
  id: string;
  label: string;
  icon: string;
  color: string;
  info: string;
  hint: string;
}

export interface AnatomyWeekData {
  week: number;
  title: string;
  shortTitle: string;
  icon: string;
  accent: string;
  question: string;
  gameScreen?: string;
  gameName?: string;
  items: AnatomyItem[];
}

export const ANATOMY_WEEKS: AnatomyWeekData[] = [
  {
    week: 1,
    title: 'Four Types of Tissue',
    shortTitle: 'Four Types of Tissue',
    icon: '🔬',
    accent: '#38BDF8',
    question: 'What are four types of tissue?',
    gameScreen: 'AnatomyTissueDefense',
    gameName: 'Tissue Defense',
    items: [
      { id: 'connective', label: 'Connective', icon: '🦴', color: '#FFB74D', info: 'Connective tissue holds our body together and supports it! Bones and blood are types of connective tissue.', hint: 'Think of bones and blood supporting the body.' },
      { id: 'muscle', label: 'Muscle', icon: '💪', color: '#E57373', info: 'Muscle tissue helps us move! It makes our heart beat and lets us run and jump.', hint: 'This tissue powers movement and flexing.' },
      { id: 'epithelial', label: 'Epithelial', icon: '🛡️', color: '#FFF176', info: 'Epithelial tissue is the outer layer that protects us, just like our skin!', hint: 'Acts like a protective shield on the outside.' },
      { id: 'nerve', label: 'Nerve', icon: '⚡', color: '#64B5F6', info: 'Nerve tissue sends fast messages to and from the brain, like a super-speed telephone network!', hint: 'Sends electric messages like lightning bolts.' },
    ],
  },
  {
    week: 2,
    title: 'Axial Skeleton',
    shortTitle: 'Axial Skeleton',
    icon: '💀',
    accent: '#FBBF24',
    question: 'Which bones make up the axial skeleton?',
    gameScreen: 'AnatomySkeletonAssembly',
    gameName: 'Skeleton Assembly',
    items: [
      { id: 'skull', label: 'Skull', icon: '💀', color: '#FFB74D', info: 'The skull acts like a tough helmet that protects your brain.', hint: 'Sits at the very top to guard your brain.' },
      { id: 'sternum', label: 'Sternum', icon: '🛡️', color: '#E57373', info: 'The sternum is the flat breastbone in the center of your chest that connects your ribs.', hint: 'Flat bone right down the middle of the chest.' },
      { id: 'ribs', label: 'Ribs', icon: '🩻', color: '#FFF176', info: 'Your ribs curve around your chest like a protective cage for your heart and lungs.', hint: 'Curved cage guarding your heart and lungs.' },
      { id: 'vertebrae', label: 'Vertebrae', icon: '🦴', color: '#64B5F6', info: 'Vertebrae are the stack of small bones that form your spine and help you stand tall.', hint: 'Stacked column of backbones down the center.' },
    ],
  },
  {
    week: 3,
    title: 'Three Kinds of Muscle',
    shortTitle: 'Three Kinds of Muscle',
    icon: '💪',
    accent: '#FF6B6B',
    question: 'What are three kinds of muscle?',
    gameScreen: 'AnatomySystemOperator',
    gameName: 'System Operator',
    items: [
      { id: 'skeletal', label: 'Skeletal', icon: '🏃', color: '#FFB74D', info: 'Skeletal muscles are attached to your bones and help you move when you want to, like running or jumping.', hint: 'Voluntary muscles you use to run and jump.' },
      { id: 'smooth', label: 'Smooth', icon: '🍽️', color: '#E57373', info: 'Smooth muscles work automatically without you thinking about it, like your stomach digesting food.', hint: 'Automatic muscles inside your stomach and organs.' },
      { id: 'cardiac', label: 'Cardiac', icon: '❤️', color: '#64B5F6', info: 'Cardiac muscle is a special, super-strong muscle that makes up your heart and pumps blood nonstop.', hint: 'Found only in your beating heart.' },
    ],
  },
  {
    week: 4,
    title: 'Nervous System',
    shortTitle: 'Nervous System',
    icon: '🧠',
    accent: '#A78BFA',
    question: 'What are three parts of the nervous system?',
    gameScreen: 'AnatomyActionPotential',
    gameName: 'Action Potential',
    items: [
      { id: 'brain', label: 'Brain', icon: '🧠', color: '#FFB74D', info: 'The brain is the boss of your body! It controls everything you do, think, and feel.', hint: 'The command center inside your skull.' },
      { id: 'spinal', label: 'Spinal Cord', icon: '🦴', color: '#E57373', info: 'The spinal cord is a thick bundle of nerves running down your back like a message highway.', hint: 'Main highway running down the spine.' },
      { id: 'nerves', label: 'Nerves', icon: '⚡', color: '#FFF176', info: 'Nerves are tiny wires that carry rapid electrical signals between your brain and your body.', hint: 'Electric wires branching everywhere.' },
    ],
  },
  {
    week: 5,
    title: 'Five Main Senses',
    shortTitle: 'Senses',
    icon: '👁️',
    accent: '#2DD4BF',
    question: 'What are the five main senses?',
    gameScreen: 'AnatomyArcade',
    gameName: 'Sense Matcher',
    items: [
      { id: 'sight', label: 'Sight', icon: '👁️', color: '#FFB74D', info: 'Your eyes detect light so you can see colors, shapes, and motion.', hint: 'Uses your eyes to spot light and color.' },
      { id: 'smell', label: 'Smell', icon: '👃', color: '#E57373', info: 'Your nose detects tiny scent molecules in the air.', hint: 'Uses your nose for scents.' },
      { id: 'hearing', label: 'Hearing', icon: '👂', color: '#FFF176', info: 'Your ears turn sound vibrations into music and voices.', hint: 'Uses your ears to catch sound waves.' },
      { id: 'touch', label: 'Touch', icon: '🖐️', color: '#64B5F6', info: 'Sensors in your skin feel temperature, pressure, and texture.', hint: 'Uses your skin and fingers.' },
      { id: 'taste', label: 'Taste', icon: '👅', color: '#81C784', info: 'Taste buds on your tongue detect sweet, salty, sour, bitter, and savory flavors.', hint: 'Uses taste buds on your tongue.' },
    ],
  },
  {
    week: 6,
    title: 'Digestive System',
    shortTitle: 'Digestive',
    icon: '🥣',
    accent: '#FB923C',
    question: 'What are some parts of the digestive system?',
    gameScreen: 'AnatomyArcade',
    gameName: 'Digestion Pipeline',
    items: [
      { id: 'mouth', label: 'Mouth', icon: '👄', color: '#FFB74D', info: 'Digestion starts here! Teeth chew food and saliva begins breaking it down.', hint: 'Where chewing and saliva start the journey.' },
      { id: 'esophagus', label: 'Esophagus', icon: '🚰', color: '#E57373', info: 'A muscular food tube that pushes chewed food from your throat to your stomach.', hint: 'The tube connecting mouth to stomach.' },
      { id: 'stomach', label: 'Stomach', icon: '🥣', color: '#FFF176', info: 'A stretchy muscular pouch that mixes food with stomach acid.', hint: 'Churns food into a soupy mix.' },
      { id: 'liver', label: 'Liver', icon: '🧪', color: '#64B5F6', info: 'A chemical factory that makes bile to help digest fats and cleans nutrients.', hint: 'Produces bile to break down fats.' },
      { id: 'small_intestine', label: 'Small Intestine', icon: '🍝', color: '#81C784', info: 'A long coiled tube that absorbs nutrients from food into your blood.', hint: 'Long coiled tube that absorbs nutrients.' },
      { id: 'large_intestine', label: 'Large Intestine', icon: '🗑️', color: '#BA68C8', info: 'Absorbs remaining water and prepares leftover waste to leave the body.', hint: 'Final stop that absorbs water.' },
    ],
  },
  {
    week: 7,
    title: 'Excretory System',
    shortTitle: 'Excretory',
    icon: '💧',
    accent: '#38BDF8',
    question: 'What are four parts of the excretory system?',
    gameScreen: 'AnatomyArcade',
    gameName: 'Filter Station',
    items: [
      { id: 'urinary', label: 'Urinary Tract', icon: '💧', color: '#FFB74D', info: 'Kidneys filter your blood and remove liquid waste as urine.', hint: 'Filters liquid waste from blood.' },
      { id: 'lungs', label: 'Lungs', icon: '🫁', color: '#E57373', info: 'Lungs remove carbon dioxide gas every time you breathe out.', hint: 'Breathes out carbon dioxide.' },
      { id: 'skin', label: 'Skin', icon: '💦', color: '#FFF176', info: 'Sweat glands in your skin cool you down and release salt and water waste.', hint: 'Releases sweat when you are hot.' },
      { id: 'intestines', label: 'Intestines', icon: '🌀', color: '#64B5F6', info: 'Remove solid leftover waste after nutrients are absorbed.', hint: 'Clears solid waste after digestion.' },
    ],
  },
  {
    week: 8,
    title: 'Circulatory System',
    shortTitle: 'Circulatory',
    icon: '❤️',
    accent: '#F43F5E',
    question: 'What are six parts of the circulatory system?',
    gameScreen: 'AnatomyArcade',
    gameName: 'Blood Flow Router',
    items: [
      { id: 'heart', label: 'Heart', icon: '❤️', color: '#FFB74D', info: 'A tireless muscular pump that pushes blood through your entire body.', hint: 'The central pump in your chest.' },
      { id: 'arteries', label: 'Arteries', icon: '🔴', color: '#E57373', info: 'Strong vessels that carry oxygen-rich blood away from the heart.', hint: 'Carry blood AWAY from the heart.' },
      { id: 'veins', label: 'Veins', icon: '🔵', color: '#FFF176', info: 'Vessels with one-way valves that bring blood back to the heart.', hint: 'Bring blood BACK to the heart.' },
      { id: 'capillaries', label: 'Capillaries', icon: '🕸️', color: '#64B5F6', info: 'Microscopic thin vessels connecting arteries and veins where oxygen crosses into cells.', hint: 'Microscopic web connecting arteries and veins.' },
      { id: 'cells', label: 'Blood Cells', icon: '🩸', color: '#81C784', info: 'Red cells deliver oxygen; white cells fight off germs.', hint: 'Red oxygen carriers and white germ fighters.' },
      { id: 'platelets', label: 'Platelets', icon: '🩹', color: '#BA68C8', info: 'Tiny cell helpers that clump together to seal cuts and stop bleeding.', hint: 'Bandage helpers that stop bleeding.' },
    ],
  },
  {
    week: 9,
    title: 'Lymph System',
    shortTitle: 'Lymph',
    icon: '🛡️',
    accent: '#34D399',
    question: 'What are four parts of the lymph system?',
    gameScreen: 'AnatomyArcade',
    gameName: 'Germ Checkpoint',
    items: [
      { id: 'vessels', label: 'Lymph Vessels', icon: '🛤️', color: '#FFB74D', info: 'Channels that carry clear lymph fluid back toward your bloodstream.', hint: 'Highways carrying clear lymph fluid.' },
      { id: 'nodes', label: 'Lymph Nodes', icon: '🟢', color: '#E57373', info: 'Bean-shaped checkpoints packed with immune cells that trap germs.', hint: 'Germ-trapping filter checkpoints.' },
      { id: 'spleen', label: 'Spleen', icon: '🛡️', color: '#FFF176', info: 'An organ that filters old blood cells and launches germ defenses.', hint: 'Filters blood and fights infections.' },
      { id: 'thymus', label: 'Thymus', icon: '🏫', color: '#64B5F6', info: 'A special training center where T-cells learn to defend your body.', hint: 'Training school for white blood cells.' },
    ],
  },
  {
    week: 10,
    title: 'Respiratory System',
    shortTitle: 'Respiratory',
    icon: '🫁',
    accent: '#60A5FA',
    question: 'What are some parts of the respiratory system?',
    gameScreen: 'AnatomyArcade',
    gameName: 'Airway Explorer',
    items: [
      { id: 'nose', label: 'Nose', icon: '👃', color: '#FFB74D', info: 'Warms, moistens, and filters dust from the air you breathe in.', hint: 'First entry that warms and filters air.' },
      { id: 'pharynx', label: 'Pharynx', icon: '🗣️', color: '#E57373', info: 'Your throat passage shared by both air and food.', hint: 'The throat passage behind your mouth.' },
      { id: 'larynx', label: 'Larynx', icon: '🎤', color: '#FFF176', info: 'Your voice box where vocal cords vibrate to make sound.', hint: 'Your voice box.' },
      { id: 'trachea', label: 'Trachea', icon: '🚰', color: '#64B5F6', info: 'The sturdy windpipe leading down toward your chest.', hint: 'The windpipe.' },
      { id: 'bronchi', label: 'Bronchi', icon: '🌿', color: '#81C784', info: 'Two main air branches splitting into your left and right lungs.', hint: 'Two large branches entering the lungs.' },
      { id: 'bronchioles', label: 'Bronchioles', icon: '🍃', color: '#BA68C8', info: 'Tiny air twigs branching deeper inside your lungs.', hint: 'Smaller twigs inside the lungs.' },
      { id: 'alveoli', label: 'Alveoli', icon: '🍇', color: '#FF8A65', info: 'Millions of tiny grape-like air sacs where oxygen enters the blood.', hint: 'Tiny grape-like air sacs.' },
      { id: 'lungs', label: 'Lungs', icon: '🫁', color: '#90CAF9', info: 'Two big spongy organs in your chest that fill with air when you inhale.', hint: 'The two spongy breathing organs.' },
    ],
  },
  {
    week: 11,
    title: 'Endocrine System',
    shortTitle: 'Endocrine',
    icon: '🧪',
    accent: '#C084FC',
    question: 'What is the endocrine system?',
    gameScreen: 'AnatomyArcade',
    gameName: 'Hormone Courier',
    items: [
      { id: 'glands', label: 'Glands & Organs', icon: '🏭', color: '#FFB74D', info: 'Special factories in your body that produce chemical messengers.', hint: 'Factories that create chemical signals.' },
      { id: 'hormones', label: 'Hormones', icon: '✉️', color: '#E57373', info: 'Chemical message packets that tell cells how to grow and use energy.', hint: 'Chemical mail envelopes.' },
      { id: 'bloodstream', label: 'Bloodstream', icon: '🩸', color: '#FFF176', info: 'The delivery highway hormones ride to reach faraway organs.', hint: 'The delivery stream carrying hormones.' },
      { id: 'body', label: 'To the Body', icon: '🏃', color: '#64B5F6', info: 'Target tissues receive the hormone instructions to control growth, sleep, and energy.', hint: 'Where the messages arrive to guide growth.' },
    ],
  },
  {
    week: 12,
    title: 'Purposes of Blood',
    shortTitle: 'Blood',
    icon: '🩸',
    accent: '#EF4444',
    question: 'What are the major purposes of blood?',
    gameScreen: 'AnatomyArcade',
    gameName: 'Blood Dispatch',
    items: [
      { id: 'transportation', label: 'Transportation', icon: '🚚', color: '#FFB74D', info: 'Delivers oxygen and food nutrients to every cell and hauls waste away.', hint: 'Acts like delivery trucks for oxygen and food.' },
      { id: 'protection', label: 'Protection', icon: '🛡️', color: '#E57373', info: 'White blood cells and platelets guard against germs and seal cuts.', hint: 'Fights germs and heals scrapes.' },
      { id: 'communication', label: 'Communication', icon: '📱', color: '#FFF176', info: 'Carries hormone messages from glands to organs all over your body.', hint: 'Delivers hormone messages.' },
      { id: 'temperature', label: 'Temperature', icon: '🌡️', color: '#64B5F6', info: 'Spreads warmth evenly and helps cool your skin when you play hard.', hint: 'Acts like a thermostat keeping you warm.' },
    ],
  },
];

export function getAnatomyWeek(week: number): AnatomyWeekData | undefined {
  return ANATOMY_WEEKS.find((w) => w.week === week);
}
