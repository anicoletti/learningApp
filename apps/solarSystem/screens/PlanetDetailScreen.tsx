import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Modal,
  useWindowDimensions,
} from 'react-native';
import { COLORS, RADII, SPACING, SolMascot } from 'shared-ui';
import { useProgressStore } from 'core-logic';
import { planets } from '../data/planets';

const Planet3DViewer = React.lazy(() => import('../components/Planet3DViewer'));

function SafeNasaImage({
  uri,
  fallbackSource,
  style,
  resizeMode = 'cover',
}: {
  uri: string;
  fallbackSource: any;
  style: any;
  resizeMode?: 'cover' | 'contain';
}) {
  const [failed, setFailed] = useState(false);
  return (
    <Image
      source={failed ? fallbackSource : { uri }}
      style={style}
      resizeMode={failed ? 'contain' : resizeMode}
      onError={() => setFailed(true)}
    />
  );
}

interface CompItem {
  val: number;
  label: string;
  color: string;
}

interface MissionItem {
  year: string;
  name: string;
  desc: string;
  highlight?: string;
}

interface GalleryItem {
  url: string;
  desc: string;
}

interface PlanetDetailRecord {
  nickname: string;
  kidAnalogy: string;
  comp: CompItem[];
  trace: string;
  atmosphereDetails: {
    temperature: string;
    pressure: string;
    wind: string;
    features: string;
  };
  data: {
    diameter: string;
    mass: string;
    moons: string;
    orbit: string;
    day: string;
    distance: string;
    lightTime: string;
    gravity: string;
  };
  moonsList: string[];
  history: MissionItem[];
  gallery: GalleryItem[];
}

const PLANET_DETAILS: Record<string, PlanetDetailRecord> = {
  mercury: {
    nickname: 'The Swift Planet • Rocky World',
    kidAnalogy: 'A year on Mercury is only 88 Earth days, so you would celebrate 4 birthdays every Earth year!',
    comp: [
      { val: 42, label: 'Oxygen', color: '#4FC3F7' },
      { val: 29, label: 'Sodium', color: '#FFD54F' },
      { val: 22, label: 'Hydrogen', color: '#81C784' },
    ],
    trace: 'Helium (6%), Potassium, Argon',
    atmosphereDetails: {
      temperature: '-173°C to 427°C',
      pressure: 'Trace (Exosphere)',
      wind: 'None',
      features: 'No thick atmosphere to trap heat',
    },
    data: {
      diameter: '4,879 km',
      mass: '0.055 Earths',
      moons: '0',
      orbit: '88 days',
      day: '59 Earth days',
      distance: '57.9M km',
      lightTime: '3.2 min',
      gravity: '3.7 m/s²',
    },
    moonsList: ['Mercury has no moons because the nearby Sun pulls everything strongly with its gravity.'],
    history: [
      { year: '14th Cent. BC', name: 'Assyrians', desc: 'First recorded observations of Mercury in the sky.', highlight: 'Ancient astronomers tracked Mercury as both a morning and evening star.' },
      { year: '1974-1975', name: 'Mariner 10', desc: 'First spacecraft to fly past Mercury.', highlight: 'Photographed almost half of Mercury and revealed its cratered surface.' },
      { year: '2004-2015', name: 'MESSENGER', desc: 'First orbiter to map 100% of Mercury.', highlight: 'Discovered water ice hidden inside permanently shadowed polar craters!' },
      { year: '2018-Present', name: 'BepiColombo', desc: 'Joint ESA/JAXA spacecraft cruising to Mercury.', highlight: 'Carries two separate orbiters to study Mercury\'s magnetic field and crust.' },
    ],
    gallery: [
      { url: 'https://images-assets.nasa.gov/image/PIA13477/PIA13477~medium.jpg', desc: "Long Scarps on Mercury Tell of the Planet's Unique History" },
      { url: 'https://images-assets.nasa.gov/image/PIA18808/PIA18808~small.jpg', desc: 'Enhanced Color View of Hemingway Crater on Mercury' },
      { url: 'https://images-assets.nasa.gov/image/PIA12116/PIA12116~small.jpg', desc: "Lermontov Crater's Turbulent History from MESSENGER" },
      { url: 'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001625/GSFC_20171208_Archive_e001625~small.jpg', desc: 'Happy Little Crater on Mercury' },
    ],
  },
  venus: {
    nickname: 'The Morning Star • Hottest World',
    kidAnalogy: 'Venus is hotter than a pizza oven at 462°C, and the Sun rises in the west because it spins backwards!',
    comp: [
      { val: 96.5, label: 'Carbon Dioxide', color: '#FFB74D' },
      { val: 3.5, label: 'Nitrogen', color: '#64B5F6' },
    ],
    trace: 'Sulfur dioxide, Argon, Water vapor',
    atmosphereDetails: {
      temperature: '462°C (average)',
      pressure: "92x Earth's pressure",
      wind: 'Up to 360 km/h',
      features: 'Thick sulfuric acid clouds and polar vortexes',
    },
    data: {
      diameter: '12,104 km',
      mass: '0.815 Earths',
      moons: '0',
      orbit: '225 days',
      day: '243 Earth days',
      distance: '108.2M km',
      lightTime: '6.0 min',
      gravity: '8.87 m/s²',
    },
    moonsList: ['Venus has no moons today.'],
    history: [
      { year: '1610', name: 'Galileo', desc: 'Observed the phases of Venus through a telescope.', highlight: 'Proved that Venus orbits the Sun rather than Earth.' },
      { year: '1962', name: 'Mariner 2', desc: 'First successful flyby of another planet.', highlight: 'Measured Venus\'s scorching surface temperatures for the first time.' },
      { year: '1970', name: 'Venera 7', desc: 'First spacecraft to land and transmit from another planet.', highlight: 'Survived 23 minutes under crushing Venusian air pressure!' },
      { year: '1989-1994', name: 'Magellan', desc: 'Mapped Venus through clouds using radar.', highlight: 'Revealed thousands of volcanoes and vast lava plains.' },
    ],
    gallery: [
      { url: 'https://images-assets.nasa.gov/image/PIA00110/PIA00110~medium.jpg', desc: 'Four Views of Venus Cloud Patterns' },
      { url: 'https://images-assets.nasa.gov/image/iss006e48523/iss006e48523~medium.jpg', desc: 'Crescent Moon and Venus Seen from Orbit' },
      { url: 'https://images-assets.nasa.gov/image/s30-77-059/s30-77-059~medium.jpg', desc: 'Orbital Sunset with Bright Venus Above the Horizon' },
      { url: 'https://images-assets.nasa.gov/image/PIA14936/PIA14936~small.jpg', desc: 'Venus Shining as the Morning Star' },
    ],
  },
  earth: {
    nickname: 'Our Home World • Ocean Planet',
    kidAnalogy: 'Earth zooms around the Sun at 107,000 km/h while keeping our oceans and air safely in place!',
    comp: [
      { val: 78, label: 'Nitrogen', color: '#64B5F6' },
      { val: 21, label: 'Oxygen', color: '#4FC3F7' },
      { val: 1, label: 'Argon', color: '#81C784' },
    ],
    trace: 'Carbon dioxide, Neon, Helium',
    atmosphereDetails: {
      temperature: '-89°C to 58°C',
      pressure: '1 atm (Sea level)',
      wind: 'Up to 400 km/h',
      features: 'Liquid water clouds, weather systems, auroras',
    },
    data: {
      diameter: '12,742 km',
      mass: '1 Earth',
      moons: '1 (Moon)',
      orbit: '365.25 days',
      day: '24 hrs',
      distance: '149.6M km',
      lightTime: '8.3 min',
      gravity: '9.8 m/s²',
    },
    moonsList: ['The Moon (Luna)'],
    history: [
      { year: '4.5B yrs ago', name: 'Formation', desc: 'Earth formed from dust and rock around the young Sun.', highlight: 'Liquid oceans appeared early and made life possible.' },
      { year: '1957', name: 'Sputnik 1', desc: 'First artificial satellite launched into orbit.', highlight: 'Marked the start of the Space Age.' },
      { year: '1961', name: 'Yuri Gagarin', desc: 'First human to orbit Earth.', highlight: 'Completed one orbit in 108 minutes aboard Vostok 1.' },
      { year: '1998-Present', name: 'ISS', desc: 'International Space Station orbits 400 km above us.', highlight: 'Astronauts aboard the ISS see 16 sunrises every day!' },
    ],
    gallery: [
      { url: 'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001386/GSFC_20171208_Archive_e001386~medium.jpg', desc: 'Blue Marble 2012 High-Definition Portrait of Earth' },
      { url: 'https://images-assets.nasa.gov/image/PIA18033/PIA18033~medium.jpg', desc: 'Blue Marble: Earth from Space' },
      { url: 'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e002131/GSFC_20171208_Archive_e002131~medium.jpg', desc: 'NASA Blue Marble Western Hemisphere' },
      { url: 'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e002130/GSFC_20171208_Archive_e002130~medium.jpg', desc: 'NASA Blue Marble Eastern Hemisphere' },
    ],
  },
  mars: {
    nickname: 'The Red Planet • Rocky Terrestrial World',
    kidAnalogy: 'You could jump nearly 3 times higher on Mars than on Earth because Mars has much weaker gravity!',
    comp: [
      { val: 95.3, label: 'CO₂', color: '#F87171' },
      { val: 2.7, label: 'Nitrogen', color: '#38BDF8' },
      { val: 1.6, label: 'Argon', color: '#A78BFA' },
    ],
    trace: 'Oxygen, Carbon monoxide, Water vapor',
    atmosphereDetails: {
      temperature: '-153°C to 20°C',
      pressure: '0.006 atm (Very thin)',
      wind: 'Up to 100 km/h',
      features: 'Planet-wide dust storms and icy polar caps',
    },
    data: {
      diameter: '6,779 km',
      mass: '0.107 Earths',
      moons: '2 (Phobos & Deimos)',
      orbit: '687 days',
      day: '24.6 hrs',
      distance: '227.9M km',
      lightTime: '12.6 min',
      gravity: '3.7 m/s²',
    },
    moonsList: ['Phobos', 'Deimos'],
    history: [
      { year: '1976', name: 'Viking 1 & 2', desc: 'First successful NASA Mars landers.', highlight: 'Sent back the first clear color photos from the Martian surface.' },
      { year: '2012', name: 'Curiosity Rover', desc: 'Nuclear-powered rover exploring Gale Crater.', highlight: 'Found evidence of ancient freshwater lakes on Mars.' },
      { year: '2021', name: 'Perseverance & Ingenuity', desc: 'Rover and first helicopter to fly on another planet!', highlight: 'Ingenuity completed 72 powered flights in Mars\'s thin air.' },
    ],
    gallery: [
      { url: 'https://images-assets.nasa.gov/image/PIA25681/PIA25681~medium.jpg', desc: "Perseverance Rover's Sample Depot Selfie on Mars" },
      { url: 'https://images-assets.nasa.gov/image/PIA24349/PIA24349~medium.jpg', desc: 'Zeroing in on Jezero Crater Target Rocks' },
      { url: 'https://images-assets.nasa.gov/image/PIA25735/PIA25735~medium.jpg', desc: 'Perseverance Selfie with Collected Sample Tubes' },
      { url: 'https://images-assets.nasa.gov/image/PIA01253/PIA01253~small.jpg', desc: 'Springtime on Mars: Hubble View of the Red Planet' },
    ],
  },
  jupiter: {
    nickname: 'The Giant Planet • Gas Giant',
    kidAnalogy: 'Jupiter spins so fast that its day is less than 10 hours, yet over 1,300 Earths could fit inside it!',
    comp: [
      { val: 89.8, label: 'Hydrogen', color: '#E57373' },
      { val: 10.2, label: 'Helium', color: '#FFF176' },
    ],
    trace: 'Methane, Ammonia, Water vapor',
    atmosphereDetails: {
      temperature: '-145°C (cloud tops)',
      pressure: '>1,000 atm deep inside',
      wind: 'Up to 600 km/h',
      features: 'Great Red Spot, colorful cloud bands, bright auroras',
    },
    data: {
      diameter: '139,820 km',
      mass: '318 Earths',
      moons: '95+',
      orbit: '11.86 yrs',
      day: '9.93 hrs',
      distance: '778.5M km',
      lightTime: '43.2 min',
      gravity: '24.79 m/s²',
    },
    moonsList: ['Io', 'Europa', 'Ganymede', 'Callisto', '...and 91 more!'],
    history: [
      { year: '1610', name: 'Galileo', desc: 'Discovered Jupiter\'s four largest moons.', highlight: 'Io, Europa, Ganymede, and Callisto are called the Galilean moons.' },
      { year: '1979', name: 'Voyager 1 & 2', desc: 'Revealed active volcanoes on Io and Jupiter\'s faint rings.', highlight: 'Took close-up time-lapse movies of the Great Red Spot.' },
      { year: '2016-Present', name: 'Juno', desc: 'Polar orbiter studying Jupiter\'s deep interior and storms.', highlight: 'Captured jaw-dropping swirling blue cyclones at Jupiter\'s poles.' },
    ],
    gallery: [
      { url: 'https://images-assets.nasa.gov/image/PIA22946/PIA22946~medium.jpg', desc: 'Jupiter Marble: Swirling Clouds Captured by NASA Juno' },
      { url: 'https://images-assets.nasa.gov/image/PIA21974/PIA21974~medium.jpg', desc: "Close-Up of Jupiter's Great Red Spot from Juno" },
      { url: 'https://images-assets.nasa.gov/image/PIA21775/PIA21775~medium.jpg', desc: "Jupiter's Great Red Spot in True Color" },
      { url: 'https://images-assets.nasa.gov/image/PIA24820/PIA24820~medium.jpg', desc: "Measuring the Gravity of Jupiter's Great Red Spot" },
    ],
  },
  saturn: {
    nickname: 'The Ringed Planet • Gas Giant',
    kidAnalogy: 'Saturn is less dense than water! If you had an ocean big enough, Saturn would actually float!',
    comp: [
      { val: 96.3, label: 'Hydrogen', color: '#E57373' },
      { val: 3.2, label: 'Helium', color: '#FFF176' },
    ],
    trace: 'Methane, Ammonia',
    atmosphereDetails: {
      temperature: '-178°C (average)',
      pressure: '>1,000 atm deep inside',
      wind: 'Up to 1,800 km/h',
      features: 'Giant six-sided hexagon jet stream at the north pole',
    },
    data: {
      diameter: '116,460 km',
      mass: '95 Earths',
      moons: '146',
      orbit: '29.4 yrs',
      day: '10.7 hrs',
      distance: '1.4B km',
      lightTime: '80 min',
      gravity: '10.44 m/s²',
    },
    moonsList: ['Titan', 'Enceladus', 'Mimas', '...and 143 more!'],
    history: [
      { year: '1610', name: 'Galileo', desc: 'First spotted Saturn\'s rings through an early telescope.', highlight: 'At first he thought Saturn had two "ears" or side moons!' },
      { year: '2004-2017', name: 'Cassini-Huygens', desc: 'Orbited Saturn for 13 years and landed on moon Titan.', highlight: 'Discovered icy water geysers erupting from moon Enceladus.' },
    ],
    gallery: [
      { url: 'https://images-assets.nasa.gov/image/PIA11141/PIA11141~small.jpg', desc: "Saturn's Rings in Stunning Detail from Cassini" },
      { url: 'https://images-assets.nasa.gov/image/PIA18274/PIA18274~small.jpg', desc: 'Polar Vortex and Golden Rings of Saturn' },
      { url: 'https://images-assets.nasa.gov/image/PIA21052/PIA21052~small.jpg', desc: "Over Saturn's Turbulent North Pole" },
      { url: 'https://images-assets.nasa.gov/image/PIA20513/PIA20513~small.jpg', desc: 'Saturn Basking in Sunlight Seen by Cassini' },
    ],
  },
  uranus: {
    nickname: 'The Ice Giant • Sideways Spinner',
    kidAnalogy: 'Because Uranus rolls on its side, each pole gets 42 straight years of sunlight followed by 42 years of winter!',
    comp: [
      { val: 82.5, label: 'Hydrogen', color: '#E57373' },
      { val: 15.2, label: 'Helium', color: '#FFF176' },
      { val: 2.3, label: 'Methane', color: '#4FC3F7' },
    ],
    trace: 'Ammonia, Water',
    atmosphereDetails: {
      temperature: '-224°C',
      pressure: 'High pressure deep inside',
      wind: 'Up to 900 km/h',
      features: 'Pale cyan methane haze and 13 faint rings',
    },
    data: {
      diameter: '50,724 km',
      mass: '14 Earths',
      moons: '28',
      orbit: '84 yrs',
      day: '17.2 hrs',
      distance: '2.9B km',
      lightTime: '160 min',
      gravity: '8.69 m/s²',
    },
    moonsList: ['Titania', 'Oberon', 'Umbriel', 'Ariel', 'Miranda', '...and 23 more!'],
    history: [
      { year: '1781', name: 'William Herschel', desc: 'First planet discovered using a telescope.', highlight: 'Doubled the known size of our solar system overnight!' },
      { year: '1986', name: 'Voyager 2', desc: 'Only spacecraft to visit Uranus so far.', highlight: 'Discovered 10 new moons and two faint rings during its flyby.' },
    ],
    gallery: [
      { url: 'https://images-assets.nasa.gov/image/PIA18182/PIA18182~medium.jpg', desc: 'Uranus as Seen by NASA Voyager 2' },
      { url: 'https://images-assets.nasa.gov/image/PIA01360/PIA01360~small.jpg', desc: "Uranus Toward the Planet's Pole of Rotation" },
      { url: 'https://images-assets.nasa.gov/image/PIA01282/PIA01282~thumb.jpg', desc: 'Hubble Observes the Planet Uranus' },
      { url: 'https://images-assets.nasa.gov/image/PIA01281/PIA01281~thumb.jpg', desc: 'Hubble Observes the Moons and Rings of Uranus' },
    ],
  },
  neptune: {
    nickname: 'The Windy Giant • Deep Blue World',
    kidAnalogy: 'Neptune is so far away that it completed its very first full orbit since its 1846 discovery in 2011!',
    comp: [
      { val: 80, label: 'Hydrogen', color: '#E57373' },
      { val: 19, label: 'Helium', color: '#FFF176' },
      { val: 1.5, label: 'Methane', color: '#4FC3F7' },
    ],
    trace: 'Ammonia, Water',
    atmosphereDetails: {
      temperature: '-214°C',
      pressure: 'High pressure deep inside',
      wind: 'Up to 2,100 km/h (Supersonic!)',
      features: 'Dark storm spots and bright icy cirrus clouds',
    },
    data: {
      diameter: '49,244 km',
      mass: '17 Earths',
      moons: '16',
      orbit: '165 yrs',
      day: '16.1 hrs',
      distance: '4.5B km',
      lightTime: '250 min',
      gravity: '11.15 m/s²',
    },
    moonsList: ['Triton', 'Proteus', 'Nereid', '...and 13 more!'],
    history: [
      { year: '1846', name: 'Urbain Le Verrier', desc: 'Predicted Neptune with mathematics before anyone saw it.', highlight: 'Telescopes pointed at his coordinates found Neptune on the first night!' },
      { year: '1989', name: 'Voyager 2', desc: 'Only spacecraft to fly past Neptune.', highlight: 'Spotted nitrogen ice geysers erupting on its backwards-orbiting moon Triton.' },
    ],
    gallery: [
      { url: 'https://images-assets.nasa.gov/image/PIA17304/PIA17304~medium.jpg', desc: 'Neptune and Outer Gas Planet Orbits' },
      { url: 'https://images-assets.nasa.gov/image/PIA01285/PIA01285~thumb.jpg', desc: 'Hubble View of Deep-Blue Neptune' },
      { url: 'https://images-assets.nasa.gov/image/PIA02220/PIA02220~thumb.jpg', desc: 'Neptune Cloud Shadows and High-Altitude Bands' },
      { url: 'https://images-assets.nasa.gov/image/PIA18837/PIA18837~medium.jpg', desc: 'Starlight Shining Through an Outer Planet Rim' },
    ],
  },
  pluto: {
    nickname: 'The Dwarf World • Kuiper Belt',
    kidAnalogy: 'Pluto is smaller than the United States, and it has a giant heart-shaped plain made of frozen nitrogen!',
    comp: [
      { val: 90, label: 'Nitrogen', color: '#64B5F6' },
      { val: 9, label: 'Methane', color: '#4FC3F7' },
      { val: 1, label: 'CO', color: '#FFB74D' },
    ],
    trace: 'Thin seasonal icy haze',
    atmosphereDetails: {
      temperature: '-225°C',
      pressure: '0.00001 atm',
      wind: 'Very light',
      features: 'Blue layered haze visible when backlit by the Sun',
    },
    data: {
      diameter: '2,376 km',
      mass: '0.002 Earths',
      moons: '5',
      orbit: '248 yrs',
      day: '153.3 hrs',
      distance: '5.9B km',
      lightTime: '330 min',
      gravity: '0.62 m/s²',
    },
    moonsList: ['Charon', 'Nix', 'Hydra', 'Kerberos', 'Styx'],
    history: [
      { year: '1930', name: 'Clyde Tombaugh', desc: 'Discovered Pluto at Lowell Observatory.', highlight: '11-year-old Venetia Burney suggested the name "Pluto"!' },
      { year: '2006', name: 'IAU', desc: 'Reclassified Pluto as a Dwarf Planet.', highlight: 'Pluto is the king of the icy Kuiper Belt.' },
      { year: '2015', name: 'New Horizons', desc: 'First spacecraft to fly past Pluto after a 9-year journey.', highlight: 'Revealed mountains of water ice and the famous heart-shaped glacier.' },
    ],
    gallery: [
      { url: 'https://images-assets.nasa.gov/image/PIA21944/PIA21944~medium.jpg', desc: 'First Official Pluto Surface Feature Names' },
      { url: 'https://images-assets.nasa.gov/image/PIA21025/PIA21025~medium.jpg', desc: 'Pluto Methane Snowcaps on the Edge of Darkness' },
      { url: 'https://images-assets.nasa.gov/image/PIA21863/PIA21863~medium.jpg', desc: 'Soaring Over Pluto from New Horizons' },
      { url: 'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e000683/GSFC_20171208_Archive_e000683~small.jpg', desc: 'Pluto and Charon in False Color' },
    ],
  },
  sun: {
    nickname: 'Our Living Star • Yellow Dwarf',
    kidAnalogy: 'Sunlight takes 8 minutes to reach Earth, and about 1 million Earths could fit inside the Sun!',
    comp: [
      { val: 73, label: 'Hydrogen', color: '#F87171' },
      { val: 25, label: 'Helium', color: '#FBBF24' },
      { val: 2, label: 'Other', color: '#94A3B8' },
    ],
    trace: 'Oxygen, Carbon, Neon, Iron',
    atmosphereDetails: {
      temperature: '5,500°C (Surface), 15M°C (Core)',
      pressure: '265B atm (Core)',
      wind: 'Solar Wind streams outward',
      features: 'Sunspots, glowing solar flares, coronal loops',
    },
    data: {
      diameter: '1.39M km',
      mass: '333,000 Earths',
      moons: '0 (8 Planets)',
      orbit: '230M yrs',
      day: '25 Earth days',
      distance: '0 km (Center)',
      lightTime: '0 min',
      gravity: '274 m/s²',
    },
    moonsList: ['The Sun has no moons, but its gravity holds every planet, asteroid, and comet in orbit!'],
    history: [
      { year: '1995', name: 'SOHO', desc: 'Solar observatory watching the Sun nonstop.', highlight: 'Has also discovered over 5,000 sungrazing comets!' },
      { year: '2010', name: 'SDO', desc: 'Solar Dynamics Observatory.', highlight: 'Captures ultra-HD ultraviolet images of solar flares every few seconds.' },
      { year: '2018', name: 'Parker Solar Probe', desc: 'First spacecraft to "touch" the Sun\'s corona.', highlight: 'Protected by a carbon-composite heat shield withstanding 1,400°C!' },
    ],
    gallery: [
      { url: 'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e000920/GSFC_20171208_Archive_e000920~medium.jpg', desc: 'Giant Sunspot Erupting Captured by NASA SDO' },
      { url: 'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e000878/GSFC_20171208_Archive_e000878~small.jpg', desc: 'Mid-Level Solar Flare Erupting from the Sun' },
      { url: 'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001435/GSFC_20171208_Archive_e001435~small.jpg', desc: 'Active Magnetic Regions on the Sun' },
      { url: 'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001555/GSFC_20171208_Archive_e001555~small.jpg', desc: 'Glowing Magnetic Flux Ropes on the Sun' },
    ],
  },
};

export default function PlanetDetailScreen({ navigation, routeParams }: any) {
  const { width } = useWindowDimensions();
  const isWide = width >= 820;
  const isNarrow = width < 520;

  const planetId: string = routeParams?.planetId || 'mars';
  const currentIndex = Math.max(0, planets.findIndex((p) => p.id === planetId));
  const planetBase = planets[currentIndex] || planets[0];
  const prevPlanet = planets[(currentIndex - 1 + planets.length) % planets.length];
  const nextPlanet = planets[(currentIndex + 1) % planets.length];
  const details = PLANET_DETAILS[planetBase.id] || PLANET_DETAILS.mars;
  const accent = planetBase.color || COLORS.astronomy;

  const markPlanetExplored = useProgressStore((s) => s.markPlanetExplored);
  const planetViewMode = useProgressStore((s) => s.planetViewMode);
  const setPlanetViewMode = useProgressStore((s) => s.setPlanetViewMode);

  const [activeTab, setActiveTab] = useState<'Overview' | 'Atmosphere' | 'Missions' | 'NASA Photos'>('Overview');
  const [expandedMission, setExpandedMission] = useState<number | null>(0);
  const [lightboxVisible, setLightboxVisible] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  useEffect(() => {
    markPlanetExplored(planetBase.id, 1);
    setActiveTab('Overview');
    setExpandedMission(0);
  }, [planetBase.id]);

  const switchToPlanet = (targetId: string) => {
    navigation.replace('PlanetDetail', { planetId: targetId });
  };

  const openLightbox = (idx: number) => {
    setLightboxIndex(idx);
    setLightboxVisible(true);
  };

  const statTiles = [
    { icon: '📏', label: 'Distance', value: details.data.distance },
    { icon: '🔄', label: 'Day Length', value: details.data.day },
    { icon: '📅', label: 'Year', value: details.data.orbit },
    { icon: '⬇️', label: 'Gravity', value: details.data.gravity },
    { icon: '🌙', label: 'Moons', value: details.data.moons },
    { icon: '🌡️', label: 'Temp', value: details.atmosphereDetails.temperature },
  ];

  const tabs: Array<'Overview' | 'Atmosphere' | 'Missions' | 'NASA Photos'> = [
    'Overview',
    'Atmosphere',
    'Missions',
    'NASA Photos',
  ];

  return (
    <View style={styles.container}>
      {/* Top Planet Quick-Switcher */}
      <View style={styles.switcherBar}>
        <TouchableOpacity style={styles.switchBtn} onPress={() => switchToPlanet(prevPlanet.id)}>
          <Text style={styles.switchBtnText}>‹ {prevPlanet.name}</Text>
        </TouchableOpacity>
        <View style={[styles.switchActivePill, { backgroundColor: accent }]}>
          <Text style={styles.switchActiveText}>{planetBase.name.toUpperCase()}</Text>
        </View>
        <TouchableOpacity style={styles.switchBtn} onPress={() => switchToPlanet(nextPlanet.id)}>
          <Text style={styles.switchBtnText}>{nextPlanet.name} ›</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollOuter} showsVerticalScrollIndicator={false}>
        <View style={[styles.splitLayout, isWide && styles.splitLayoutWide]}>
          {/* Left Column: Unobstructed Planet Visual + 3D Spin Toggle + Sol Kid Fact */}
          <View style={[styles.leftPane, isWide && styles.leftPaneWide]}>
            {planetViewMode === '3d' ? (
              <React.Suspense
                fallback={
                  <View style={styles.viewerLoading}>
                    <Text style={styles.viewerLoadingText}>Loading 3D Spin Mode...</Text>
                  </View>
                }
              >
                <Planet3DViewer planetId={planetBase.id} />
              </React.Suspense>
            ) : (
              <View style={styles.planetStage}>
                <Image
                  source={planetBase.imageSource}
                  style={planetBase.id === 'saturn' ? styles.saturnHero : styles.planetHero}
                  resizeMode="contain"
                />
              </View>
            )}

            <View style={styles.viewModeToggle}>
              <TouchableOpacity
                style={[styles.viewModeBtn, planetViewMode === '2d' && { backgroundColor: accent }]}
                onPress={() => setPlanetViewMode('2d')}
                activeOpacity={0.85}
              >
                <Text style={[styles.viewModeText, planetViewMode === '2d' && styles.viewModeTextActive]}>
                  🖼️ 2D View
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.viewModeBtn, planetViewMode === '3d' && { backgroundColor: accent }]}
                onPress={() => setPlanetViewMode('3d')}
                activeOpacity={0.85}
              >
                <Text style={[styles.viewModeText, planetViewMode === '3d' && styles.viewModeTextActive]}>
                  🌐 3D Spin
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.planetTitle, { color: accent }]}>{planetBase.name.toUpperCase()}</Text>
            <Text style={styles.planetSubtitle}>{details.nickname}</Text>
            <Text style={styles.planetSummary}>{planetBase.info}</Text>

            <View style={styles.kidFactCard}>
              <SolMascot size="sm" variant="space" />
              <View style={{ flex: 1 }}>
                <Text style={styles.kidFactLabel}>KID FACT</Text>
                <Text style={styles.kidFactText}>{details.kidAnalogy}</Text>
              </View>
            </View>
          </View>

          {/* Right Column: Segmented Tabs above High-Contrast Slate Card */}
          <View style={[styles.rightColumnWrap, isWide && styles.rightPaneWide]}>
            <View style={styles.segmentedBar}>
              {tabs.map((tab) => {
                const isActive = activeTab === tab;
                const label = tab === 'NASA Photos' && isNarrow ? 'Photos' : tab;
                return (
                  <TouchableOpacity
                    key={tab}
                    style={[styles.segmentBtn, isActive && { backgroundColor: accent }]}
                    onPress={() => setActiveTab(tab)}
                    activeOpacity={0.85}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        isNarrow && styles.segmentTextCompact,
                        isActive && styles.segmentTextActive,
                      ]}
                      numberOfLines={1}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.rightPane}>

            {activeTab === 'Overview' && (
              <View style={styles.tabBody}>
                <View style={styles.statGrid}>
                  {statTiles.map((tile) => (
                    <View key={tile.label} style={styles.statTile}>
                      <Text style={styles.statIcon}>{tile.icon}</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.statTileLabel}>{tile.label}</Text>
                        <Text style={styles.statTileValue} numberOfLines={2}>
                          {tile.value}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>

                {/* Cross-platform Atmosphere Mix Stacked Bar */}
                <View style={styles.blockSection}>
                  <Text style={styles.blockHeading}>Atmosphere Mix</Text>
                  <View style={styles.stackedBar}>
                    {details.comp.map((c) => (
                      <View
                        key={c.label}
                        style={{
                          flex: Math.max(c.val, 3),
                          backgroundColor: c.color,
                          height: '100%',
                        }}
                      />
                    ))}
                  </View>
                  <View style={styles.legendRow}>
                    {details.comp.map((c) => (
                      <View key={c.label} style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: c.color }]} />
                        <Text style={styles.legendText}>
                          {c.val}% {c.label}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>

                {/* Inline NASA Gallery Preview */}
                {details.gallery.length > 0 && (
                  <View style={styles.blockSection}>
                    <View style={styles.blockHeaderRow}>
                      <Text style={styles.blockHeading}>NASA Gallery</Text>
                      <TouchableOpacity onPress={() => setActiveTab('NASA Photos')}>
                        <Text style={[styles.viewAllLink, { color: accent }]}>View All →</Text>
                      </TouchableOpacity>
                    </View>
                    <View style={styles.previewStrip}>
                      {details.gallery.slice(0, 3).map((img, idx) => (
                        <TouchableOpacity
                          key={img.url}
                          style={styles.previewThumb}
                          onPress={() => openLightbox(idx)}
                          activeOpacity={0.85}
                        >
                          <SafeNasaImage
                            uri={img.url}
                            fallbackSource={planetBase.imageSource}
                            style={styles.previewImage}
                            resizeMode="cover"
                          />
                          <Text style={styles.previewCaption} numberOfLines={1}>
                            {img.desc}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                )}

                <TouchableOpacity
                  style={[styles.quizCta, { backgroundColor: accent }]}
                  onPress={() => navigation.navigate('Quiz', { planetId: planetBase.id })}
                  activeOpacity={0.85}
                >
                  <Text style={styles.quizCtaText}>★ Quiz Me on {planetBase.name}</Text>
                </TouchableOpacity>
              </View>
            )}

            {activeTab === 'Atmosphere' && (
              <View style={styles.tabBody}>
                <Text style={styles.blockHeading}>Atmospheric Composition</Text>
                <View style={styles.gasList}>
                  {details.comp.map((c) => (
                    <View key={c.label} style={styles.gasRow}>
                      <View style={styles.gasLabelRow}>
                        <Text style={styles.gasName}>{c.label}</Text>
                        <Text style={[styles.gasPct, { color: c.color }]}>{c.val}%</Text>
                      </View>
                      <View style={styles.gasBarTrack}>
                        <View
                          style={[
                            styles.gasBarFill,
                            { width: `${Math.min(100, Math.max(4, c.val))}%`, backgroundColor: c.color },
                          ]}
                        />
                      </View>
                    </View>
                  ))}
                </View>
                <Text style={styles.traceNote}>Trace gases: {details.trace}</Text>

                <Text style={[styles.blockHeading, { marginTop: SPACING.lg }]}>Conditions</Text>
                <View style={styles.detailRow}>
                  <Text style={styles.detailKey}>Temperature</Text>
                  <Text style={styles.detailVal}>{details.atmosphereDetails.temperature}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailKey}>Pressure</Text>
                  <Text style={styles.detailVal}>{details.atmosphereDetails.pressure}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailKey}>Wind Speeds</Text>
                  <Text style={styles.detailVal}>{details.atmosphereDetails.wind}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailKey}>Visible Features</Text>
                  <Text style={styles.detailVal}>{details.atmosphereDetails.features}</Text>
                </View>
              </View>
            )}

            {activeTab === 'Missions' && (
              <View style={styles.tabBody}>
                <Text style={styles.blockHeading}>Discovery & Space Missions (Tap to expand)</Text>
                {details.history.map((m, i) => {
                  const isOpen = expandedMission === i;
                  return (
                    <TouchableOpacity
                      key={`${m.year}-${m.name}`}
                      style={[styles.missionCard, { borderLeftColor: accent }]}
                      onPress={() => setExpandedMission(isOpen ? null : i)}
                      activeOpacity={0.85}
                    >
                      <View style={styles.missionHeaderRow}>
                        <Text style={[styles.missionYear, { color: accent }]}>{m.year}</Text>
                        <Text style={styles.missionChevron}>{isOpen ? '▼' : '▶'}</Text>
                      </View>
                      <Text style={styles.missionName}>{m.name}</Text>
                      <Text style={styles.missionDesc}>{m.desc}</Text>
                      {isOpen && m.highlight ? (
                        <View style={styles.missionHighlightBox}>
                          <Text style={styles.missionHighlightText}>✨ {m.highlight}</Text>
                        </View>
                      ) : null}
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {activeTab === 'NASA Photos' && (
              <View style={styles.tabBody}>
                <Text style={styles.blockHeading}>NASA Image Gallery</Text>
                <View style={styles.galleryGrid}>
                  {details.gallery.map((img, idx) => (
                    <TouchableOpacity
                      key={img.url}
                      onPress={() => openLightbox(idx)}
                      style={styles.galleryCard}
                      activeOpacity={0.85}
                    >
                      <SafeNasaImage
                        uri={img.url}
                        fallbackSource={planetBase.imageSource}
                        style={styles.galleryImage}
                        resizeMode="cover"
                      />
                      <Text style={styles.galleryCaption} numberOfLines={2}>
                        {img.desc}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Lightbox Modal */}
      <Modal visible={lightboxVisible} transparent={true} animationType="fade">
        <View style={styles.lightboxContainer}>
          <TouchableOpacity style={styles.lightboxClose} onPress={() => setLightboxVisible(false)}>
            <Text style={styles.lightboxCloseText}>✕</Text>
          </TouchableOpacity>

          <View style={styles.lightboxContent}>
            <TouchableOpacity
              style={styles.lightboxNav}
              disabled={lightboxIndex === 0}
              onPress={() => setLightboxIndex((i) => Math.max(0, i - 1))}
            >
              <Text style={[styles.lightboxNavText, lightboxIndex === 0 && { opacity: 0.2 }]}>‹</Text>
            </TouchableOpacity>

            <View style={styles.lightboxImageWrapper}>
              {details.gallery[lightboxIndex] ? (
                <>
                  <SafeNasaImage
                    uri={details.gallery[lightboxIndex].url}
                    fallbackSource={planetBase.imageSource}
                    style={styles.lightboxImage}
                    resizeMode="contain"
                  />
                  <Text style={styles.lightboxDesc}>{details.gallery[lightboxIndex].desc}</Text>
                  <Text style={styles.lightboxCredit}>Credit: NASA</Text>
                </>
              ) : null}
            </View>

            <TouchableOpacity
              style={styles.lightboxNav}
              disabled={lightboxIndex >= details.gallery.length - 1}
              onPress={() => setLightboxIndex((i) => Math.min(details.gallery.length - 1, i + 1))}
            >
              <Text
                style={[
                  styles.lightboxNavText,
                  lightboxIndex >= details.gallery.length - 1 && { opacity: 0.2 },
                ]}
              >
                ›
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  switcherBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    backgroundColor: 'rgba(19, 27, 54, 0.65)',
  },
  switchBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  switchBtnText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  switchActivePill: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  switchActiveText: {
    color: COLORS.textInverse,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1,
  },
  scrollOuter: {
    padding: SPACING.xl,
    paddingBottom: SPACING.xxl * 2,
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
  },
  splitLayout: {
    flexDirection: 'column',
    gap: SPACING.xl,
  },
  splitLayoutWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  leftPane: {
    alignItems: 'center',
    gap: SPACING.sm,
  },
  leftPaneWide: {
    flex: 4,
    paddingRight: SPACING.md,
  },
  rightColumnWrap: {
    minWidth: 0,
  },
  rightPane: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.xl,
  },
  rightPaneWide: {
    flex: 6,
  },
  planetStage: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  planetHero: {
    width: 196,
    height: 196,
    borderRadius: 98,
  },
  saturnHero: {
    width: 220,
    height: 180,
  },
  viewerLoading: {
    width: '100%',
    height: 250,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.bgDeep,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerLoadingText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  viewModeToggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.pill,
    padding: 4,
    gap: 4,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.xs,
  },
  viewModeBtn: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: 7,
    borderRadius: RADII.pill,
  },
  viewModeText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '800',
  },
  viewModeTextActive: {
    color: COLORS.textInverse,
  },
  planetTitle: {
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 2,
    textAlign: 'center',
  },
  planetSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  planetSummary: {
    color: COLORS.textMuted,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginVertical: SPACING.sm,
  },
  kidFactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: 'rgba(251, 191, 36, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.45)',
    borderRadius: RADII.md,
    padding: SPACING.md,
    width: '100%',
    marginTop: SPACING.sm,
  },
  kidFactLabel: {
    color: COLORS.gold,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  kidFactText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    lineHeight: 19,
  },
  segmentedBar: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: RADII.md,
    padding: 4,
    gap: 4,
    marginBottom: SPACING.md,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 4,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  segmentTextCompact: {
    fontSize: 11,
  },
  segmentTextActive: {
    color: COLORS.textInverse,
    fontWeight: '900',
  },
  tabBody: {
    gap: SPACING.lg,
  },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  statTile: {
    flexGrow: 1,
    flexBasis: 160,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.md,
  },
  statIcon: { fontSize: 22 },
  statTileLabel: { color: COLORS.textMuted, fontSize: 11, fontWeight: '700' },
  statTileValue: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800', marginTop: 2 },
  blockSection: { gap: SPACING.sm },
  blockHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  blockHeading: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800' },
  viewAllLink: { fontSize: 13, fontWeight: '800' },
  stackedBar: {
    flexDirection: 'row',
    height: 12,
    borderRadius: RADII.pill,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  previewStrip: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  previewThumb: {
    flex: 1,
    borderRadius: RADII.md,
    overflow: 'hidden',
    backgroundColor: COLORS.bgPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  previewImage: {
    width: '100%',
    height: 82,
  },
  previewCaption: {
    color: COLORS.textSecondary,
    fontSize: 11,
    padding: 6,
  },
  quizCta: {
    paddingVertical: 14,
    borderRadius: RADII.md,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  quizCtaText: {
    color: COLORS.textInverse,
    fontSize: 16,
    fontWeight: '900',
  },
  gasList: { gap: SPACING.md },
  gasRow: { gap: 6 },
  gasLabelRow: { flexDirection: 'row', justifyContent: 'space-between' },
  gasName: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '700' },
  gasPct: { fontSize: 14, fontWeight: '800' },
  gasBarTrack: {
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: RADII.pill,
    overflow: 'hidden',
  },
  gasBarFill: { height: '100%', borderRadius: RADII.pill },
  traceNote: { color: COLORS.textMuted, fontSize: 13, fontStyle: 'italic' },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  detailKey: { color: COLORS.textMuted, fontSize: 14, fontWeight: '600' },
  detailVal: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '700', flexShrink: 1, textAlign: 'right' },
  missionCard: {
    backgroundColor: COLORS.bgSurfaceElevated,
    borderRadius: RADII.md,
    borderLeftWidth: 4,
    padding: SPACING.md,
    gap: 4,
  },
  missionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  missionYear: { fontSize: 12, fontWeight: '800' },
  missionChevron: { color: COLORS.textMuted, fontSize: 12 },
  missionName: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '800' },
  missionDesc: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 20 },
  missionHighlightBox: {
    marginTop: SPACING.sm,
    backgroundColor: 'rgba(11, 16, 38, 0.7)',
    padding: SPACING.sm,
    borderRadius: RADII.sm,
  },
  missionHighlightText: { color: COLORS.goldLight, fontSize: 13, lineHeight: 19 },
  galleryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  galleryCard: {
    flexGrow: 1,
    flexBasis: 200,
    backgroundColor: COLORS.bgPrimary,
    borderRadius: RADII.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  galleryImage: { width: '100%', height: 150 },
  galleryCaption: { color: COLORS.textSecondary, fontSize: 12, padding: SPACING.sm },
  lightboxContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lightboxClose: { position: 'absolute', top: 36, right: 24, zIndex: 100, padding: 10 },
  lightboxCloseText: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  lightboxContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 16,
  },
  lightboxNav: { padding: 16, width: 64, alignItems: 'center' },
  lightboxNavText: { color: '#fff', fontSize: 52, fontWeight: '200' },
  lightboxImageWrapper: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 12 },
  lightboxImage: { width: '100%', height: 420 },
  lightboxDesc: { color: '#fff', fontSize: 16, marginTop: 16, textAlign: 'center' },
  lightboxCredit: { color: COLORS.textMuted, fontSize: 12, marginTop: 6 },
});
