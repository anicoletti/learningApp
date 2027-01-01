export type AnatomyStageType = 'cutaway' | 'conveyor' | 'vessel' | 'bloodstream';

export interface ArcadeOption {
  id: string;
  label: string;
  icon: string;
  spriteKey: string;
  color: string;
}

export interface ArcadeScenario {
  prompt: string;
  shortLabel: string;
  answerId: string;
  hint: string;
  orbSpriteKey?: string;
}

export interface PipelineStep {
  id: string;
  label: string;
  icon: string;
  spriteKey: string;
  color: string;
  hint: string;
  /** Normalized position (0..1) on the holographic body cutaway stage */
  slotX: number;
  slotY: number;
}

export interface AnatomyArcadeGame {
  week: number;
  title: string;
  mechanic: 'pipeline' | 'dispatcher' | 'checkpoint';
  stageType: AnatomyStageType;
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
    stageType: 'conveyor',
    instructions: 'Route each real-world signal to the right sense organ!',
    accent: '#2DD4BF',
    options: [
      { id: 'sight', label: 'Sight', icon: '👁️', spriteKey: 'sense_sight', color: '#38BDF8' },
      { id: 'smell', label: 'Smell', icon: '👃', spriteKey: 'sense_smell', color: '#2DD4BF' },
      { id: 'hearing', label: 'Hearing', icon: '👂', spriteKey: 'sense_hearing', color: '#FBBF24' },
      { id: 'touch', label: 'Touch', icon: '🖐️', spriteKey: 'sense_touch', color: '#FF6B6B' },
      { id: 'taste', label: 'Taste', icon: '👅', spriteKey: 'sense_taste', color: '#C084FC' },
    ],
    scenarios: [
      { prompt: 'Spotting a bright rainbow after the rain', shortLabel: 'Rainbow Light', answerId: 'sight', hint: 'Your eyes detect light and colors.', orbSpriteKey: 'orb_rainbow' },
      { prompt: 'Noticing warm cookies baking in the kitchen', shortLabel: 'Warm Cookies', answerId: 'smell', hint: 'Tiny scent molecules enter your nose.', orbSpriteKey: 'orb_cookies' },
      { prompt: 'Listening to a drum beat in your favorite song', shortLabel: 'Drum Beat', answerId: 'hearing', hint: 'Sound vibrations enter your ears.', orbSpriteKey: 'orb_drum' },
      { prompt: 'Feeling chilly snow on your fingertips', shortLabel: 'Chilly Snow', answerId: 'touch', hint: 'Skin sensors feel temperature and pressure.', orbSpriteKey: 'orb_snow' },
      { prompt: 'Enjoying the sour zing of a fresh lemon', shortLabel: 'Sour Lemon', answerId: 'taste', hint: 'Taste buds live on your tongue.', orbSpriteKey: 'sense_taste' },
      { prompt: 'Reading road signs from the car window', shortLabel: 'Road Signs', answerId: 'sight', hint: 'Eyes focus light onto the retina.', orbSpriteKey: 'orb_rainbow' },
      { prompt: 'Petting a soft, fluffy golden retriever', shortLabel: 'Soft Fur', answerId: 'touch', hint: 'Fingertips feel soft textures.', orbSpriteKey: 'orb_snow' },
      { prompt: 'Hearing an alarm bell ring at school', shortLabel: 'School Bell', answerId: 'hearing', hint: 'Ears turn vibrations into sounds.', orbSpriteKey: 'orb_drum' },
    ],
  },
  6: {
    week: 6,
    title: 'Digestion Pipeline',
    mechanic: 'pipeline',
    stageType: 'cutaway',
    instructions: 'Tap each digestive organ in order to build the food journey!',
    accent: '#FB923C',
    steps: [
      { id: 'mouth', label: 'Mouth', icon: '👄', spriteKey: 'organ_mouth', color: '#FFB74D', hint: 'Starts where teeth chew and saliva wets food.', slotX: 0.50, slotY: 0.14 },
      { id: 'esophagus', label: 'Esophagus', icon: '🚰', spriteKey: 'organ_esophagus', color: '#E57373', hint: 'Food tube carrying chewed bites down from the throat.', slotX: 0.50, slotY: 0.32 },
      { id: 'stomach', label: 'Stomach', icon: '🥣', spriteKey: 'organ_stomach', color: '#FBBF24', hint: 'Stretchy pouch churning food with acid.', slotX: 0.56, slotY: 0.50 },
      { id: 'liver', label: 'Liver', icon: '🧪', spriteKey: 'organ_liver', color: '#F87171', hint: 'Chemical helper making bile to digest fats.', slotX: 0.36, slotY: 0.50 },
      { id: 'small_intestine', label: 'Small Intestine', icon: '🍝', spriteKey: 'organ_small_intestine', color: '#F472B6', hint: 'Long coiled tube absorbing nutrients.', slotX: 0.50, slotY: 0.70 },
      { id: 'large_intestine', label: 'Large Intestine', icon: '🗑️', spriteKey: 'organ_large_intestine', color: '#34D399', hint: 'Final stop absorbing leftover water.', slotX: 0.50, slotY: 0.87 },
    ],
  },
  7: {
    week: 7,
    title: 'Filter Station',
    mechanic: 'dispatcher',
    stageType: 'conveyor',
    instructions: 'Send each waste item to the excretory organ that clears it!',
    accent: '#38BDF8',
    options: [
      { id: 'urinary', label: 'Urinary Tract', icon: '💧', spriteKey: 'filter_urinary', color: '#38BDF8' },
      { id: 'lungs', label: 'Lungs', icon: '🫁', spriteKey: 'filter_lungs', color: '#FF6B6B' },
      { id: 'skin', label: 'Skin', icon: '💦', spriteKey: 'filter_skin', color: '#FBBF24' },
      { id: 'intestines', label: 'Intestines', icon: '🌀', spriteKey: 'filter_intestines', color: '#A78BFA' },
    ],
    scenarios: [
      { prompt: 'Carbon dioxide gas after running a sprint', shortLabel: 'CO2 Gas', answerId: 'lungs', hint: 'You breathe out carbon dioxide gas.', orbSpriteKey: 'filter_lungs' },
      { prompt: 'Extra water and dissolved salts cooled off as sweat', shortLabel: 'Salty Sweat', answerId: 'skin', hint: 'Sweat glands release salty cooling drops.', orbSpriteKey: 'filter_skin' },
      { prompt: 'Liquid waste filtered out of your blood by kidneys', shortLabel: 'Liquid Urea', answerId: 'urinary', hint: 'Kidneys turn filtered waste into urine.', orbSpriteKey: 'filter_urinary' },
      { prompt: 'Solid food leftovers after nutrients are absorbed', shortLabel: 'Solid Fiber', answerId: 'intestines', hint: 'Clears solid leftover waste.', orbSpriteKey: 'filter_intestines' },
      { prompt: 'Warm breath clouding up a cold windowpane', shortLabel: 'Warm Breath', answerId: 'lungs', hint: 'Air waste leaves through your lungs.', orbSpriteKey: 'filter_lungs' },
      { prompt: 'Salty beads on your forehead during soccer practice', shortLabel: 'Sports Sweat', answerId: 'skin', hint: 'Skin sweats to regulate heat.', orbSpriteKey: 'filter_skin' },
      { prompt: 'Clearing urea and excess minerals from the bloodstream', shortLabel: 'Blood Filter', answerId: 'urinary', hint: 'The urinary system filters blood.', orbSpriteKey: 'filter_urinary' },
      { prompt: 'Moving fiber waste out after dinner finishes digesting', shortLabel: 'Leftover Fiber', answerId: 'intestines', hint: 'Intestines move solid leftovers out.', orbSpriteKey: 'filter_intestines' },
    ],
  },
  8: {
    week: 8,
    title: 'Blood Flow Router',
    mechanic: 'checkpoint',
    stageType: 'vessel',
    instructions: 'Keep blood flowing! Route each circulatory mission with your shield intact.',
    accent: '#F43F5E',
    options: [
      { id: 'heart', label: 'Heart', icon: '❤️', spriteKey: 'circ_heart', color: '#F43F5E' },
      { id: 'arteries', label: 'Arteries', icon: '🔴', spriteKey: 'circ_arteries', color: '#FB7185' },
      { id: 'veins', label: 'Veins', icon: '🔵', spriteKey: 'circ_veins', color: '#38BDF8' },
      { id: 'capillaries', label: 'Capillaries', icon: '🕸️', spriteKey: 'circ_capillaries', color: '#A78BFA' },
      { id: 'cells', label: 'Blood Cells', icon: '🩸', spriteKey: 'circ_blood_cells', color: '#EF4444' },
      { id: 'platelets', label: 'Platelets', icon: '🩹', spriteKey: 'circ_platelets', color: '#FBBF24' },
    ],
    scenarios: [
      { prompt: 'Power-pump fresh blood out to the whole body!', shortLabel: 'Pump Surge', answerId: 'heart', hint: 'The central muscular pump.' },
      { prompt: 'Carry oxygen-rich blood AWAY from the heart!', shortLabel: 'Outbound O2', answerId: 'arteries', hint: 'Arteries start with A for Away.' },
      { prompt: 'Guide used blood BACK to the heart using valves!', shortLabel: 'Return Valves', answerId: 'veins', hint: 'Veins return blood back home.' },
      { prompt: 'Pass oxygen across hair-thin walls into cells!', shortLabel: 'Cell Swap', answerId: 'capillaries', hint: 'Microscopic bridge vessels.' },
      { prompt: 'Quick! Patch a scraped knee to stop bleeding!', shortLabel: 'Seal Cut', answerId: 'platelets', hint: 'Tiny clot-making bandage helpers.' },
      { prompt: 'Load oxygen onto red carriers and fight germs!', shortLabel: 'Oxygen Crew', answerId: 'cells', hint: 'Red and white blood cells.' },
      { prompt: 'Handle high-pressure pulse straight off the pump!', shortLabel: 'High Pressure', answerId: 'arteries', hint: 'Strong thick vessels leaving the heart.' },
    ],
  },
  9: {
    week: 9,
    title: 'Germ Checkpoint',
    mechanic: 'checkpoint',
    stageType: 'vessel',
    instructions: 'Activate the right lymph system defender at each germ alert!',
    accent: '#34D399',
    options: [
      { id: 'vessels', label: 'Lymph Vessels', icon: '🛤️', spriteKey: 'lymph_vessels', color: '#34D399' },
      { id: 'nodes', label: 'Lymph Nodes', icon: '🟢', spriteKey: 'lymph_nodes', color: '#10B981' },
      { id: 'spleen', label: 'Spleen', icon: '🛡️', spriteKey: 'lymph_spleen', color: '#A78BFA' },
      { id: 'thymus', label: 'Thymus', icon: '🏫', spriteKey: 'lymph_thymus', color: '#38BDF8' },
    ],
    scenarios: [
      { prompt: 'Move clear lymph fluid along body-wide highways!', shortLabel: 'Fluid Highway', answerId: 'vessels', hint: 'Fluid transport channels.' },
      { prompt: 'Trap germs at a bean-shaped checkpoint in your neck!', shortLabel: 'Neck Filter', answerId: 'nodes', hint: 'Small filter checkpoints.' },
      { prompt: 'Train fresh T-cells into smart immune defenders!', shortLabel: 'T-Cell School', answerId: 'thymus', hint: 'Training school for white blood cells.' },
      { prompt: 'Recycle old worn-out blood cells and battle infection!', shortLabel: 'Blood Filter', answerId: 'spleen', hint: 'Big blood-filtering organ.' },
      { prompt: 'Drain extra fluid back into the bloodstream!', shortLabel: 'Return Drain', answerId: 'vessels', hint: 'Channels carry lymph fluid.' },
      { prompt: 'Swell up slightly while trapping cold viruses!', shortLabel: 'Trap Virus', answerId: 'nodes', hint: 'Checkpoints that pack immune cells.' },
    ],
  },
  10: {
    week: 10,
    title: 'Airway Explorer',
    mechanic: 'pipeline',
    stageType: 'cutaway',
    instructions: 'Trace one breath of fresh oxygen from Nose down to the Lungs!',
    accent: '#60A5FA',
    steps: [
      { id: 'nose', label: 'Nose', icon: '👃', spriteKey: 'airway_nose', color: '#FFB74D', hint: 'First doorway that warms and filters air.', slotX: 0.50, slotY: 0.11 },
      { id: 'pharynx', label: 'Pharynx', icon: '🗣️', spriteKey: 'airway_pharynx', color: '#60A5FA', hint: 'Shared throat passage behind your mouth.', slotX: 0.50, slotY: 0.22 },
      { id: 'larynx', label: 'Larynx', icon: '🎤', spriteKey: 'airway_larynx', color: '#A78BFA', hint: 'Voice box holding your vocal cords.', slotX: 0.50, slotY: 0.34 },
      { id: 'trachea', label: 'Trachea', icon: '🚰', spriteKey: 'airway_trachea', color: '#38BDF8', hint: 'Sturdy ringed windpipe.', slotX: 0.50, slotY: 0.46 },
      { id: 'bronchi', label: 'Bronchi', icon: '🌿', spriteKey: 'airway_bronchi', color: '#34D399', hint: 'Two big air tubes splitting left and right.', slotX: 0.50, slotY: 0.59 },
      { id: 'bronchioles', label: 'Bronchioles', icon: '🍃', spriteKey: 'airway_bronchioles', color: '#C084FC', hint: 'Smaller twigs inside the lungs.', slotX: 0.33, slotY: 0.72 },
      { id: 'alveoli', label: 'Alveoli', icon: '🍇', spriteKey: 'airway_alveoli', color: '#FB923C', hint: 'Grape-like tiny sacs trading O2 and CO2.', slotX: 0.67, slotY: 0.72 },
      { id: 'lungs', label: 'Lungs', icon: '🫁', spriteKey: 'filter_lungs', color: '#F472B6', hint: 'Two giant spongy chest organs holding it all.', slotX: 0.50, slotY: 0.87 },
    ],
  },
  11: {
    week: 11,
    title: 'Hormone Courier',
    mechanic: 'checkpoint',
    stageType: 'bloodstream',
    instructions: 'Deliver each chemical message through the endocrine relay!',
    accent: '#C084FC',
    options: [
      { id: 'glands', label: 'Glands & Organs', icon: '🏭', spriteKey: 'endo_glands', color: '#C084FC' },
      { id: 'hormones', label: 'Hormones', icon: '✉️', spriteKey: 'pod_communication', color: '#F472B6' },
      { id: 'bloodstream', label: 'Bloodstream', icon: '🩸', spriteKey: 'circ_blood_cells', color: '#EF4444' },
      { id: 'body', label: 'To the Body', icon: '🏃', spriteKey: 'endo_body', color: '#38BDF8' },
    ],
    scenarios: [
      { prompt: 'Step 1: Where are chemical messengers manufactured?', shortLabel: 'Gland Factory', answerId: 'glands', hint: 'The factories making messages.' },
      { prompt: 'Step 2: What are the chemical message packets called?', shortLabel: 'Signal Packet', answerId: 'hormones', hint: 'Tiny chemical envelopes.' },
      { prompt: 'Step 3: Which highway carries them far away?', shortLabel: 'Vessel Express', answerId: 'bloodstream', hint: 'They ride along inside your blood.' },
      { prompt: 'Step 4: Where do they finally deliver growth instructions?', shortLabel: 'Target Cells', answerId: 'body', hint: 'Target cells and organs everywhere.' },
      { prompt: 'A sleepy-time melatonin packet leaves a gland!', shortLabel: 'Melatonin Mail', answerId: 'hormones', hint: 'Melatonin is a hormone messenger.' },
      { prompt: 'Cells receive a signal to burst with energy!', shortLabel: 'Energy Boost', answerId: 'body', hint: 'Tissues all over the body respond.' },
    ],
  },
  12: {
    week: 12,
    title: 'Blood Dispatch',
    mechanic: 'dispatcher',
    stageType: 'bloodstream',
    instructions: 'Launch the right blood purpose pod for every incoming mission!',
    accent: '#EF4444',
    options: [
      { id: 'transportation', label: 'Transportation', icon: '🚚', spriteKey: 'pod_transport', color: '#FBBF24' },
      { id: 'protection', label: 'Protection', icon: '🛡️', spriteKey: 'pod_protection', color: '#34D399' },
      { id: 'communication', label: 'Communication', icon: '📱', spriteKey: 'pod_communication', color: '#C084FC' },
      { id: 'temperature', label: 'Temperature', icon: '🌡️', spriteKey: 'pod_temperature', color: '#38BDF8' },
    ],
    scenarios: [
      { prompt: 'Hauling oxygen from lungs to hardworking leg muscles', shortLabel: 'Oxygen Haul', answerId: 'transportation', hint: 'Delivery pods moving oxygen.' },
      { prompt: 'White blood cells swarming a sneaky flu virus!', shortLabel: 'Flu Virus Alert', answerId: 'protection', hint: 'Defending against germs.' },
      { prompt: 'Delivering growth hormones from brain glands to bones', shortLabel: 'Growth Signal', answerId: 'communication', hint: 'Carrying chemical messages.' },
      { prompt: 'Keeping your fingers warm during winter recess', shortLabel: 'Warmth Boost', answerId: 'temperature', hint: 'Spreading body heat evenly.' },
      { prompt: 'Carrying food nutrients from the small intestine to cells', shortLabel: 'Nutrient Run', answerId: 'transportation', hint: 'Moving nutrients around.' },
      { prompt: 'Sealing a small paper cut so germs stay outside', shortLabel: 'Seal Paper Cut', answerId: 'protection', hint: 'Platelets protect and heal cuts.' },
      { prompt: 'Cooling down your skin after jumping rope fast', shortLabel: 'Cool Down', answerId: 'temperature', hint: 'Acting like a thermostat.' },
      { prompt: 'Sending adrenaline signals to make your heart race', shortLabel: 'Adrenaline Mail', answerId: 'communication', hint: 'Chemical mail across organs.' },
    ],
  },
};

export function getAnatomyArcadeGame(week: number): AnatomyArcadeGame | undefined {
  return ANATOMY_ARCADE_GAMES[week];
}
