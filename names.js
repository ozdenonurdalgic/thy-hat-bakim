/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// İngilizce adlar ve kısaltmalar. Türkçe ad data-*.js içindeki `name` alanıdır.
// Anahtar parça id'sidir; sol/sağ çiftlerinde (…L / …R) son harf olmadan yazılır.

const ZONE_EN = {
  100: ['Lower Half of Fuselage', ''],
  200: ['Upper Half of Fuselage', ''],
  300: ['Empennage', ''],
  400: ['Powerplants and Nacelle Struts', ''],
  500: ['Left Wing', 'L WING'],
  600: ['Right Wing', 'R WING'],
  700: ['Landing Gear and Landing Gear Doors', 'LG'],
  800: ['Doors', ''],
};

const ATA_TITLES = {
  21: 'Air Conditioning', 22: 'Auto Flight', 23: 'Communications', 24: 'Electrical Power', 25: 'Equipment / Furnishings',
  26: 'Fire Protection', 27: 'Flight Controls', 28: 'Fuel', 29: 'Hydraulic Power', 30: 'Ice and Rain Protection',
  31: 'Indicating / Recording Systems', 32: 'Landing Gear', 33: 'Lights', 34: 'Navigation', 35: 'Oxygen',
  36: 'Pneumatic', 53: 'Fuselage', 38: 'Water / Waste', 42: 'Integrated Modular Avionics', 44: 'Cabin Systems', 47: 'Inert Gas System', 49: 'Airborne Auxiliary Power', 52: 'Doors', 54: 'Nacelles / Pylons',
  56: 'Windows', 57: 'Wings', 71: 'Power Plant', 72: 'Engine', 73: 'Engine Fuel and Control', 74: 'Ignition', 77: 'Engine Indicating',
  78: 'Exhaust', 79: 'Oil', 80: 'Starting',
};

const NAMES = {
  // 100
  'ee-bay': ['Electronic Equipment Bay Racks', 'E/E BAY'],
  'ee-hatch': ['E/E Bay Access Hatch', ''],
  'battery': ['Main Battery', 'BAT'],
  'crew-o2': ['Flight Crew Oxygen Cylinder', 'CREW O2'],
  'fwd-cargo': ['Forward Cargo Compartment', 'FWD CARGO'],
  'aft-cargo': ['Aft Cargo Compartment', 'AFT CARGO'],
  'center-tank': ['Center Fuel Tank', 'CTR TANK'],
  'packs': ['Air Conditioning Packs', 'PACK'],
  'ram-air': ['Ram Air Inlets', 'RAM AIR'],
  'mix-manifold': ['Mix Manifold', ''],
  'outflow': ['Outflow Valve', 'OFV'],
  'relief': ['Pressure Relief Valves', ''],
  'hyd-res': ['Hydraulic System A & B Reservoirs', 'HYD RES'],
  'eng-fire-bottles': ['Engine Fire Extinguisher Bottles', ''],
  'beacon-lower': ['Lower Anti-Collision Light (Beacon)', ''],
  'vhf-lower': ['Lower VHF Antenna', 'VHF'],
  'atc-lower': ['Lower ATC / DME Antennas', 'ATC / DME'],
  'radalt': ['Radio Altimeter Antennas', 'RA'],
  // 200
  'radome': ['Weather Radar Antenna', 'WXR'],
  'cockpit': ['Flight Deck Windows', ''],
  'pitot': ['Pitot Probes', ''],
  'pitot-r': ['Pitot Probe (Right)', ''],
  'aoa': ['Angle of Attack Sensor (Left)', 'AOA'],
  'aoa-r': ['Angle of Attack Sensor (Right)', 'AOA'],
  'tat': ['Total Air Temperature Probe', 'TAT'],
  'static': ['Static Ports', ''],
  'vhf-upper': ['Upper VHF Antenna', 'VHF'],
  'tcas-upper': ['Upper TCAS / ATC Antenna', 'TCAS'],
  'gps': ['GPS Antennas', 'GPS'],
  'beacon-upper': ['Upper Anti-Collision Light (Beacon)', ''],
  'elt': ['Emergency Locator Transmitter Antenna', 'ELT'],
  'wing-scan': ['Wing Illumination (Scan) Lights', ''],
  'galley-fwd': ['Forward Galley', ''],
  'lav-fwd': ['Forward Lavatory', 'LAV'],
  'galley-aft': ['Aft Galley', ''],
  'lav-aft': ['Aft Lavatories', 'LAV'],
  'psu': ['Passenger Service Units / Passenger Oxygen', 'PSU'],
  // 300
  'apu': ['Auxiliary Power Unit', 'APU'],
  'apu-inlet': ['APU Air Inlet Door', ''],
  'apu-exhaust': ['APU Exhaust', ''],
  'apu-oil': ['APU Oil Servicing Access', ''],
  'rudder': ['Rudder', 'RUD'],
  'rudder-pcu': ['Rudder Power Control Unit', 'PCU'],
  'elevator-l': ['Left Elevator', 'ELEV'],
  'elevator-r': ['Right Elevator', 'ELEV'],
  'elevator-pcu': ['Elevator Power Control Units', 'PCU'],
  'stab-trim': ['Horizontal Stabilizer Trim Actuator (Jackscrew)', 'STAB TRIM'],
  'vor-fin': ['VOR / Localizer Antenna', 'VOR / LOC'],
  'tail-nav': ['Aft Position Light', ''],
  'logo-light': ['Logo Lights', ''],
  'tail-wicks': ['Static Dischargers (Tail)', ''],
  'tail-skid': ['Tail Skid', ''],
  // 400 (sol/sağ)
  'eng': [TYPE.eng + ' Engine', 'ENG'],
  'fan': ['Fan', ''],
  'fancowl': ['Fan Cowls', ''],
  'reverser': ['Thrust Reverser', 'T/R'],
  'chevrons': ['Exhaust Nozzle Chevrons', ''],
  'idg': ['Integrated Drive Generator', 'IDG'],
  'edp': ['Engine-Driven Hydraulic Pump', 'EDP'],
  'oil': ['Engine Oil Tank', ''],
  'eec': ['Electronic Engine Control', 'EEC'],
  'starter': ['Air Turbine Starter', 'ATS'],
  'fuelpump': ['Engine Fuel Pump and Filter', ''],
  'ign': ['Ignition Exciters', ''],
  'precooler': ['Bleed Air Precooler', ''],
  'fire-det': ['Engine Fire Detection Loops', ''],
  'pylon': ['Engine Strut (Pylon)', ''],
  // 500 / 600 (sol/sağ)
  'flap-in': ['Inboard Trailing Edge Flap', 'TE FLAP'],
  'flap-out': ['Outboard Trailing Edge Flap', 'TE FLAP'],
  'flap-track': ['Flap Track Fairings', ''],
  'aileron': ['Aileron', 'AIL'],
  'spoilers': ['Flight and Ground Spoilers', 'SPLR'],
  'krueger': ['Krueger Flaps', 'LE FLAP'],
  'slats': ['Leading Edge Slats', 'LE SLAT'],
  'main-tank': ['Main Fuel Tank', ''],
  'surge': ['Surge Tank and NACA Vent', ''],
  'gravity-fill': ['Overwing Fuel Filler Cap', ''],
  'nav': ['Navigation (Position) Light', 'NAV'],
  'strobe': ['Strobe and Aft Position Light', ''],
  'landing': ['Landing and Runway Turnoff Lights', ''],
  'wing-wicks': ['Static Dischargers (Wing)', ''],
  'refuel-panel': ['Single-Point Refueling Panel', ''],
  'winglet': IS_MAX ? ['Advanced Technology Winglet', 'AT WINGLET'] : ['Blended Winglet', ''],
  // 700
  'nlg': ['Nose Landing Gear Shock Strut', 'NLG'],
  'nlg-wheels': ['Nose Wheels', ''],
  'nws': ['Nose Wheel Steering', 'NWS'],
  'taxi-light': ['Taxi Light', ''],
  'nlg-doors': ['Nose Gear Doors', ''],
  'mlg': ['Main Landing Gear Shock Strut', 'MLG'],
  'mlg-wheels': ['Main Wheels and Brakes', ''],
  'mlg-act': ['Main Gear Retract Actuator', ''],
  'mlg-well': ['Main Wheel Well', ''],
  // 800
  'door-l1': ['L1 Entry Door', ''],
  'door-l2': ['L2 Entry Door', ''],
  'door-r1': ['R1 Service Door', ''],
  'door-r2': ['R2 Service Door', ''],
  'slides': ['Escape Slides', ''],
  'overwing': ['Overwing Emergency Exits', ''],
  'cargo-fwd-door': ['Forward Cargo Door', ''],
  'cargo-aft-door': ['Aft Cargo Door', ''],
  'fd-window': ['Flight Deck Sliding Windows', ''],
};

// Parçanın üç adını döndürür: { en, abbr, tr }
function partNames(c) {
  if (c.en) return { en: c.en, abbr: c.abbr || '', tr: c.name };
  let n = NAMES[c.id], side = '';
  const m = c.id.match(/^(.*)([LR])$/);
  if (!n && m && NAMES[m[1]]) {
    n = NAMES[m[1]];
    side = c.zone === 400 ? (m[2] === 'L' ? ' — Eng 1 (L)' : ' — Eng 2 (R)') : (m[2] === 'L' ? ' (L)' : ' (R)');
  }
  return { en: n ? n[0] + side : c.name, abbr: n ? n[1] : '', tr: c.name };
}
function zoneNames(z) { return { en: ZONE_EN[z][0], abbr: ZONE_EN[z][1], tr: ZONES[z].name }; }
function ataTitle(ata) { return String(ata).split('/').map(a => ATA_TITLES[Number(a)] || '').filter(Boolean).join(' / '); }
