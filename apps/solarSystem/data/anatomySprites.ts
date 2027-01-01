import type { ImageSourcePropType } from 'react-native';

export const ANATOMY_V2_SPRITES = {
  // Base holographic torso reused from existing transparent anatomy sprite
  xray_torso: require('../assets/anatomy/xray_torso.png'),

  // Week 5: Five Main Senses + Conveyor Orbs + Brain Receptor
  sense_sight: require('../assets/anatomy_v2/sense_sight.png'),
  sense_smell: require('../assets/anatomy_v2/sense_smell.png'),
  sense_hearing: require('../assets/anatomy_v2/sense_hearing.png'),
  sense_touch: require('../assets/anatomy_v2/sense_touch.png'),
  sense_taste: require('../assets/anatomy_v2/sense_taste.png'),
  brain_receptor: require('../assets/anatomy_v2/brain_receptor.png'),
  orb_snow: require('../assets/anatomy_v2/orb_snow.png'),
  orb_drum: require('../assets/anatomy_v2/orb_drum.png'),
  orb_cookies: require('../assets/anatomy_v2/orb_cookies.png'),
  orb_rainbow: require('../assets/anatomy_v2/orb_rainbow.png'),

  // Week 6: Digestive System
  organ_mouth: require('../assets/anatomy_v2/organ_mouth.png'),
  organ_esophagus: require('../assets/anatomy_v2/organ_esophagus.png'),
  organ_stomach: require('../assets/anatomy_v2/organ_stomach.png'),
  organ_liver: require('../assets/anatomy_v2/organ_liver.png'),
  organ_small_intestine: require('../assets/anatomy_v2/organ_small_intestine.png'),
  organ_large_intestine: require('../assets/anatomy_v2/organ_large_intestine.png'),

  // Week 7: Excretory Filter Station
  filter_urinary: require('../assets/anatomy_v2/filter_urinary.png'),
  filter_lungs: require('../assets/anatomy_v2/filter_lungs.png'),
  filter_skin: require('../assets/anatomy_v2/filter_skin.png'),
  filter_intestines: require('../assets/anatomy_v2/filter_intestines.png'),

  // Week 8: Circulatory System
  circ_heart: require('../assets/anatomy_v2/circ_heart.png'),
  circ_arteries: require('../assets/anatomy_v2/circ_arteries.png'),
  circ_veins: require('../assets/anatomy_v2/circ_veins.png'),
  circ_capillaries: require('../assets/anatomy_v2/circ_capillaries.png'),
  circ_blood_cells: require('../assets/anatomy_v2/circ_blood_cells.png'),
  circ_platelets: require('../assets/anatomy_v2/circ_platelets.png'),

  // Week 9: Lymph System
  lymph_vessels: require('../assets/anatomy_v2/lymph_vessels.png'),
  lymph_nodes: require('../assets/anatomy_v2/lymph_nodes.png'),
  lymph_spleen: require('../assets/anatomy_v2/lymph_spleen.png'),
  lymph_thymus: require('../assets/anatomy_v2/lymph_thymus.png'),

  // Week 10: Respiratory Airway
  airway_nose: require('../assets/anatomy_v2/airway_nose.png'),
  airway_pharynx: require('../assets/anatomy_v2/airway_pharynx.png'),
  airway_larynx: require('../assets/anatomy_v2/airway_larynx.png'),
  airway_trachea: require('../assets/anatomy_v2/airway_trachea.png'),
  airway_bronchi: require('../assets/anatomy_v2/airway_bronchi.png'),
  airway_bronchioles: require('../assets/anatomy_v2/airway_bronchioles.png'),
  airway_alveoli: require('../assets/anatomy_v2/airway_alveoli.png'),

  // Week 11: Endocrine System
  endo_glands: require('../assets/anatomy_v2/endo_glands.png'),
  endo_body: require('../assets/anatomy_v2/endo_body.png'),

  // Week 12: Blood Dispatch Pods & Action Sprites
  pod_transport: require('../assets/anatomy_v2/pod_transport.png'),
  pod_protection: require('../assets/anatomy_v2/pod_protection.png'),
  pod_communication: require('../assets/anatomy_v2/pod_communication.png'),
  pod_temperature: require('../assets/anatomy_v2/pod_temperature.png'),
  sprite_virus: require('../assets/anatomy_v2/sprite_virus.png'),
  sprite_defender_pod: require('../assets/anatomy_v2/sprite_defender_pod.png'),
} as const satisfies Record<string, ImageSourcePropType>;

export type AnatomySpriteKey = keyof typeof ANATOMY_V2_SPRITES;

export function getAnatomySprite(key: AnatomySpriteKey): ImageSourcePropType {
  return ANATOMY_V2_SPRITES[key];
}
