export interface ArcadeOption {
  id: string;
  label: string;
  icon: string;
  color: string;
}

export interface ArcadeScenario {
  prompt: string;
  answerId: string;
  hint: string;
}

export interface PipelineStep {
  id: string;
  label: string;
  icon: string;
  color: string;
  hint: string;
}

export interface AnatomyArcadeGame {
  week: number;
  title: string;
  mechanic: 'pipeline' | 'dispatcher' | 'checkpoint';
  instructions: string;
  accent: string;
  steps?: PipelineStep[];
  options?: ArcadeOption[];
  scenarios?: ArcadeScenario[];
}

export const ANATOMY_ARCADE_GAMES: Record<number, AnatomyArcadeGame> = {
  5: {
    week: 5,
    title: 'Sense Matcher',
    mechanic: 'dispatcher',
    instructions: 'Route each real-world signal to the right sense organ!',
    accent: '#2DD4BF',
    options: [
      { id: 'sight', label: 'Sight', icon: '👁️', color: '#FFB74D' },
      { id: 'smell', label: 'Smell', icon: '👃', color: '#E57373' },
      { id: 'hearing', label: 'Hearing', icon: '👂', color: '#FFF176' },
      { id: 'touch', label: 'Touch', icon: '🖐️', color: '#64B5F6' },
      { id: 'taste', label: 'Taste', icon: '👅', color: '#81C784' },
    ],
    scenarios: [
      { prompt: 'Spotting a bright rainbow after the rain', answerId: 'sight', hint: 'Your eyes detect light and colors.' },
      { prompt: 'Noticing warm cookies baking in the kitchen', answerId: 'smell', hint: 'Tiny scent molecules enter your nose.' },
      { prompt: 'Listening to a drum beat in your favorite song', answerId: 'hearing', hint: 'Sound vibrations enter your ears.' },
      { prompt: 'Feeling chilly snow on your fingertips', answerId: 'touch', hint: 'Skin sensors feel temperature and pressure.' },
      { prompt: 'Enjoying the sour zing of a fresh lemon', answerId: 'taste', hint: 'Taste buds live on your tongue.' },
      { prompt: 'Reading road signs from the car window', answerId: 'sight', hint: 'Eyes focus light onto the retina.' },
      { prompt: 'Petting a soft, fluffy golden retriever', answerId: 'touch', hint: 'Fingertips feel soft textures.' },
      { prompt: 'Hearing an alarm bell ring at school', answerId: 'hearing', hint: 'Ears turn vibrations into sounds.' },
    ],
  },
  6: {
    week: 6,
    title: 'Digestion Pipeline',
    mechanic: 'pipeline',
    instructions: 'Tap each digestive station in order to build the food journey!',
    accent: '#FB923C',
    steps: [
      { id: 'mouth', label: 'Mouth', icon: '👄', color: '#FFB74D', hint: 'Starts where teeth chew and saliva wets food.' },
      { id: 'esophagus', label: 'Esophagus', icon: '🚰', color: '#E57373', hint: 'Food tube carrying chewed bites down from the throat.' },
      { id: 'stomach', label: 'Stomach', icon: '🥣', color: '#FFF176', hint: 'Stretchy pouch churning food with acid.' },
      { id: 'liver', label: 'Liver', icon: '🧪', color: '#64B5F6', hint: 'Chemical helper making bile to digest fats.' },
      { id: 'small_intestine', label: 'Small Intestine', icon: '🍝', color: '#81C784', hint: 'Long coiled tube absorbing nutrients.' },
      { id: 'large_intestine', label: 'Large Intestine', icon: '🗑️', color: '#BA68C8', hint: 'Final stop absorbing leftover water.' },
    ],
  },
  7: {
    week: 7,
    title: 'Filter Station',
    mechanic: 'dispatcher',
    instructions: 'Send each waste item to the excretory organ that clears it!',
    accent: '#38BDF8',
    options: [
      { id: 'urinary', label: 'Urinary Tract', icon: '💧', color: '#FFB74D' },
      { id: 'lungs', label: 'Lungs', icon: '🫁', color: '#E57373' },
      { id: 'skin', label: 'Skin', icon: '💦', color: '#FFF176' },
      { id: 'intestines', label: 'Intestines', icon: '🌀', color: '#64B5F6' },
    ],
    scenarios: [
      { prompt: 'Carbon dioxide gas after running a sprint', answerId: 'lungs', hint: 'You breathe out carbon dioxide gas.' },
      { prompt: 'Extra water and dissolved salts cooled off as sweat', answerId: 'skin', hint: 'Sweat glands release salty cooling drops.' },
      { prompt: 'Liquid waste filtered out of your blood by kidneys', answerId: 'urinary', hint: 'Kidneys turn filtered waste into urine.' },
      { prompt: 'Solid food leftovers after nutrients are absorbed', answerId: 'intestines', hint: 'Clears solid leftover waste.' },
      { prompt: 'Warm breath clouding up a cold windowpane', answerId: 'lungs', hint: 'Air waste leaves through your lungs.' },
      { prompt: 'Salty beads on your forehead during soccer practice', answerId: 'skin', hint: 'Skin sweats to regulate heat.' },
      { prompt: 'Clearing urea and excess minerals from the bloodstream', answerId: 'urinary', hint: 'The urinary system filters blood.' },
      { prompt: 'Moving fiber waste out after dinner finishes digesting', answerId: 'intestines', hint: 'Intestines move solid leftovers out.' },
    ],
  },
  8: {
    week: 8,
    title: 'Blood Flow Router',
    mechanic: 'checkpoint',
    instructions: 'Keep blood flowing! Route each circulatory mission with your shield intact.',
    accent: '#F43F5E',
    options: [
      { id: 'heart', label: 'Heart', icon: '❤️', color: '#FFB74D' },
      { id: 'arteries', label: 'Arteries', icon: '🔴', color: '#E57373' },
      { id: 'veins', label: 'Veins', icon: '🔵', color: '#FFF176' },
      { id: 'capillaries', label: 'Capillaries', icon: '🕸️', color: '#64B5F6' },
      { id: 'cells', label: 'Blood Cells', icon: '🩸', color: '#81C784' },
      { id: 'platelets', label: 'Platelets', icon: '🩹', color: '#BA68C8' },
    ],
    scenarios: [
      { prompt: 'Power-pump fresh blood out to the whole body!', answerId: 'heart', hint: 'The central muscular pump.' },
      { prompt: 'Carry oxygen-rich blood AWAY from the heart!', answerId: 'arteries', hint: 'Arteries start with A for Away.' },
      { prompt: 'Guide used blood BACK to the heart using valves!', answerId: 'veins', hint: 'Veins return blood back home.' },
      { prompt: 'Pass oxygen across hair-thin walls into cells!', answerId: 'capillaries', hint: 'Microscopic bridge vessels.' },
      { prompt: 'Quick! Patch a scraped knee to stop bleeding!', answerId: 'platelets', hint: 'Tiny clot-making bandage helpers.' },
      { prompt: 'Load oxygen onto red carriers and fight germs!', answerId: 'cells', hint: 'Red and white blood cells.' },
      { prompt: 'Handle high-pressure pulse straight off the pump!', answerId: 'arteries', hint: 'Strong thick vessels leaving the heart.' },
    ],
  },
  9: {
    week: 9,
    title: 'Germ Checkpoint',
    mechanic: 'checkpoint',
    instructions: 'Activate the right lymph system defender at each germ alert!',
    accent: '#34D399',
    options: [
      { id: 'vessels', label: 'Lymph Vessels', icon: '🛤️', color: '#FFB74D' },
      { id: 'nodes', label: 'Lymph Nodes', icon: '🟢', color: '#E57373' },
      { id: 'spleen', label: 'Spleen', icon: '🛡️', color: '#FFF176' },
      { id: 'thymus', label: 'Thymus', icon: '🏫', color: '#64B5F6' },
    ],
    scenarios: [
      { prompt: 'Move clear lymph fluid along body-wide highways!', answerId: 'vessels', hint: 'Fluid transport channels.' },
      { prompt: 'Trap germs at a bean-shaped checkpoint in your neck!', answerId: 'nodes', hint: 'Small filter checkpoints.' },
      { prompt: 'Train fresh T-cells into smart immune defenders!', answerId: 'thymus', hint: 'Training school for white blood cells.' },
      { prompt: 'Recycle old worn-out blood cells and battle infection!', answerId: 'spleen', hint: 'Big blood-filtering organ.' },
      { prompt: 'Drain extra fluid back into the bloodstream!', answerId: 'vessels', hint: 'Channels carry lymph fluid.' },
      { prompt: 'Swell up slightly while trapping cold viruses!', answerId: 'nodes', hint: 'Checkpoints that pack immune cells.' },
    ],
  },
  10: {
    week: 10,
    title: 'Airway Explorer',
    mechanic: 'pipeline',
    instructions: 'Trace one breath of fresh oxygen from Nose down to the Lungs!',
    accent: '#60A5FA',
    steps: [
      { id: 'nose', label: 'Nose', icon: '👃', color: '#FFB74D', hint: 'First doorway that warms and filters air.' },
      { id: 'pharynx', label: 'Pharynx', icon: '🗣️', color: '#E57373', hint: 'Shared throat passage behind your mouth.' },
      { id: 'larynx', label: 'Larynx', icon: '🎤', color: '#FFF176', hint: 'Voice box holding your vocal cords.' },
      { id: 'trachea', label: 'Trachea', icon: '🚰', color: '#64B5F6', hint: 'Sturdy ringed windpipe.' },
      { id: 'bronchi', label: 'Bronchi', icon: '🌿', color: '#81C784', hint: 'Two big air tubes splitting left and right.' },
      { id: 'bronchioles', label: 'Bronchioles', icon: '🍃', color: '#BA68C8', hint: 'Smaller twigs inside the lungs.' },
      { id: 'alveoli', label: 'Alveoli', icon: '🍇', color: '#FF8A65', hint: 'Grape-like tiny sacs trading O2 and CO2.' },
      { id: 'lungs', label: 'Lungs', icon: '🫁', color: '#90CAF9', hint: 'Two giant spongy chest organs holding it all.' },
    ],
  },
  11: {
    week: 11,
    title: 'Hormone Courier',
    mechanic: 'checkpoint',
    instructions: 'Deliver each chemical message through the endocrine relay!',
    accent: '#C084FC',
    options: [
      { id: 'glands', label: 'Glands & Organs', icon: '🏭', color: '#FFB74D' },
      { id: 'hormones', label: 'Hormones', icon: '✉️', color: '#E57373' },
      { id: 'bloodstream', label: 'Bloodstream', icon: '🩸', color: '#FFF176' },
      { id: 'body', label: 'To the Body', icon: '🏃', color: '#64B5F6' },
    ],
    scenarios: [
      { prompt: 'Step 1: Where are chemical messengers manufactured?', answerId: 'glands', hint: 'The factories making messages.' },
      { prompt: 'Step 2: What are the chemical message packets called?', answerId: 'hormones', hint: 'Tiny chemical envelopes.' },
      { prompt: 'Step 3: Which highway carries them far away?', answerId: 'bloodstream', hint: 'They ride along inside your blood.' },
      { prompt: 'Step 4: Where do they finally deliver growth instructions?', answerId: 'body', hint: 'Target cells and organs everywhere.' },
      { prompt: 'A sleepy-time melatonin packet leaves a gland!', answerId: 'hormones', hint: 'Melatonin is a hormone messenger.' },
      { prompt: 'Cells receive a signal to burst with energy!', answerId: 'body', hint: 'Tissues all over the body respond.' },
    ],
  },
  12: {
    week: 12,
    title: 'Blood Dispatch',
    mechanic: 'dispatcher',
    instructions: 'Match every job to the right major purpose of blood!',
    accent: '#EF4444',
    options: [
      { id: 'transportation', label: 'Transportation', icon: '🚚', color: '#FFB74D' },
      { id: 'protection', label: 'Protection', icon: '🛡️', color: '#E57373' },
      { id: 'communication', label: 'Communication', icon: '📱', color: '#FFF176' },
      { id: 'temperature', label: 'Temperature', icon: '🌡️', color: '#64B5F6' },
    ],
    scenarios: [
      { prompt: 'Hauling oxygen from lungs to hardworking leg muscles', answerId: 'transportation', hint: 'Delivery trucks moving oxygen.' },
      { prompt: 'White blood cells swarming a sneaky flu virus', answerId: 'protection', hint: 'Defending against germs.' },
      { prompt: 'Delivering growth hormones from brain glands to bones', answerId: 'communication', hint: 'Carrying chemical messages.' },
      { prompt: 'Keeping your fingers warm during winter recess', answerId: 'temperature', hint: 'Spreading body heat evenly.' },
      { prompt: 'Carrying food nutrients from the small intestine to cells', answerId: 'transportation', hint: 'Moving nutrients around.' },
      { prompt: 'Sealing a small paper cut so germs stay outside', answerId: 'protection', hint: 'Platelets protect and heal cuts.' },
      { prompt: 'Cooling down your skin after jumping rope fast', answerId: 'temperature', hint: 'Acting like a thermostat.' },
      { prompt: 'Sending adrenaline signals to make your heart race', answerId: 'communication', hint: 'Chemical mail across organs.' },
    ],
  },
};

export function getAnatomyArcadeGame(week: number): AnatomyArcadeGame | undefined {
  return ANATOMY_ARCADE_GAMES[week];
}
