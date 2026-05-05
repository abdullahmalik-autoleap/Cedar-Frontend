/**
 * Canonical Part-type and Tire-type catalogs used by the warranty create/edit
 * modal and the warranties seed data.
 *
 * Part types are grouped by the system they belong to (Braking, Engine, etc.)
 * because the flat list (~80 entries) is too long to scan without grouping.
 * Tire types are a single flat list of ~20 entries.
 *
 * IDs are stable kebab-case slugs. Display names are kept here as the source
 * of truth — they're short labels (not paragraphs) so localization happens at
 * the consumer level for any string that needs it (group headings, "All
 * types" sentinel). Category names themselves are domain terms used the same
 * way in EN and FR dealership catalogs.
 */

export interface PartTireOption {
  /** Stable kebab-case ID persisted on the warranty row. */
  id: string;
  /** User-visible category name. */
  name: string;
}

export interface PartTypeGroup {
  /** Stable kebab-case group ID. */
  id: string;
  /** i18n key under the `catalog` namespace for the group heading. */
  nameKey:
    | "warrantyPartTypeGroupBraking"
    | "warrantyPartTypeGroupEngine"
    | "warrantyPartTypeGroupExhaust"
    | "warrantyPartTypeGroupSuspensionSteering"
    | "warrantyPartTypeGroupDrivetrain"
    | "warrantyPartTypeGroupElectrical"
    | "warrantyPartTypeGroupHvac"
    | "warrantyPartTypeGroupBodyMisc";
  options: ReadonlyArray<PartTireOption>;
}

export const PART_TYPE_GROUPS: ReadonlyArray<PartTypeGroup> = [
  {
    id: "braking",
    nameKey: "warrantyPartTypeGroupBraking",
    options: [
      { id: "brake-caliper", name: "Brake Caliper" },
      { id: "brake-drum", name: "Brake Drum" },
      { id: "brake-hose", name: "Brake Hose" },
      { id: "brake-master-cylinder", name: "Brake Master Cylinder" },
      { id: "brake-pad-set", name: "Brake Pad Set" },
      { id: "brake-rotor", name: "Brake Rotor" },
      { id: "brake-shoe-set", name: "Brake Shoe Set" },
      { id: "disc-brake-caliper", name: "Disc Brake Caliper" },
      { id: "disc-brake-pad-set", name: "Disc Brake Pad Set" },
      { id: "drum-brake-shoe-kit", name: "Drum Brake Shoe Kit" },
      { id: "parking-brake-cable", name: "Parking Brake Cable" },
    ],
  },
  {
    id: "engine",
    nameKey: "warrantyPartTypeGroupEngine",
    options: [
      { id: "air-filter", name: "Air Filter" },
      { id: "alternator", name: "Alternator" },
      { id: "camshaft-position-sensor", name: "Camshaft Position Sensor" },
      { id: "coolant-temperature-sensor", name: "Coolant Temperature Sensor" },
      { id: "crankshaft-position-sensor", name: "Crankshaft Position Sensor" },
      { id: "drive-belt", name: "Drive Belt" },
      { id: "engine-air-filter", name: "Engine Air Filter" },
      { id: "engine-control-module", name: "Engine Control Module" },
      { id: "engine-coolant-thermostat", name: "Engine Coolant Thermostat" },
      { id: "engine-oil-filter", name: "Engine Oil Filter" },
      { id: "fuel-filter", name: "Fuel Filter" },
      { id: "fuel-injector", name: "Fuel Injector" },
      { id: "fuel-pump", name: "Fuel Pump" },
      { id: "ignition-coil", name: "Ignition Coil" },
      { id: "mass-air-flow-sensor", name: "Mass Air Flow Sensor" },
      { id: "oxygen-sensor", name: "Oxygen Sensor" },
      { id: "pcv-valve", name: "PCV Valve" },
      { id: "radiator", name: "Radiator" },
      { id: "serpentine-belt", name: "Serpentine Belt" },
      { id: "spark-plug", name: "Spark Plug" },
      { id: "starter-motor", name: "Starter Motor" },
      { id: "throttle-body", name: "Throttle Body" },
      { id: "timing-belt", name: "Timing Belt" },
      { id: "timing-chain-kit", name: "Timing Chain Kit" },
      { id: "valve-cover-gasket", name: "Valve Cover Gasket" },
      { id: "water-pump", name: "Water Pump" },
    ],
  },
  {
    id: "exhaust",
    nameKey: "warrantyPartTypeGroupExhaust",
    options: [
      { id: "catalytic-converter", name: "Catalytic Converter" },
      { id: "exhaust-manifold", name: "Exhaust Manifold" },
      { id: "exhaust-muffler", name: "Exhaust Muffler" },
      { id: "exhaust-muffler-assembly", name: "Exhaust Muffler Assembly" },
      { id: "exhaust-pipe", name: "Exhaust Pipe" },
      { id: "oxygen-sensor-exhaust", name: "Oxygen Sensor (exhaust)" },
      { id: "resonator", name: "Resonator" },
    ],
  },
  {
    id: "suspension-steering",
    nameKey: "warrantyPartTypeGroupSuspensionSteering",
    options: [
      { id: "ball-joint", name: "Ball Joint" },
      { id: "coil-spring", name: "Coil Spring" },
      { id: "control-arm", name: "Control Arm" },
      { id: "idler-arm", name: "Idler Arm" },
      { id: "leaf-spring", name: "Leaf Spring" },
      { id: "pitman-arm", name: "Pitman Arm" },
      { id: "power-steering-pump", name: "Power Steering Pump" },
      { id: "rack-and-pinion", name: "Rack and Pinion" },
      { id: "shock-absorber", name: "Shock Absorber" },
      { id: "stabilizer-bar-link", name: "Stabilizer Bar Link" },
      { id: "steering-gear", name: "Steering Gear" },
      { id: "strut-assembly", name: "Strut Assembly" },
      { id: "sway-bar-link", name: "Sway Bar Link" },
      { id: "tie-rod-end", name: "Tie Rod End" },
      { id: "wheel-bearing", name: "Wheel Bearing" },
      { id: "wheel-hub-assembly", name: "Wheel Hub Assembly" },
    ],
  },
  {
    id: "drivetrain",
    nameKey: "warrantyPartTypeGroupDrivetrain",
    options: [
      { id: "axle-shaft", name: "Axle Shaft" },
      { id: "cv-axle-assembly", name: "CV Axle Assembly" },
      { id: "cv-joint", name: "CV Joint" },
      { id: "differential", name: "Differential" },
      { id: "drive-shaft", name: "Drive Shaft" },
      { id: "transfer-case", name: "Transfer Case" },
      { id: "transmission-filter", name: "Transmission Filter" },
      { id: "transmission-mount", name: "Transmission Mount" },
      { id: "u-joint", name: "U-Joint" },
    ],
  },
  {
    id: "electrical",
    nameKey: "warrantyPartTypeGroupElectrical",
    options: [
      { id: "battery", name: "Battery" },
      { id: "battery-cable", name: "Battery Cable" },
      { id: "distributor", name: "Distributor" },
      { id: "headlight-assembly", name: "Headlight Assembly" },
      { id: "horn", name: "Horn" },
      { id: "starter-solenoid", name: "Starter Solenoid" },
      { id: "tail-light-assembly", name: "Tail Light Assembly" },
      { id: "vehicle-battery", name: "Vehicle Battery" },
      { id: "voltage-regulator", name: "Voltage Regulator" },
      { id: "window-motor", name: "Window Motor" },
      { id: "wiper-motor", name: "Wiper Motor" },
    ],
  },
  {
    id: "hvac",
    nameKey: "warrantyPartTypeGroupHvac",
    options: [
      { id: "ac-compressor", name: "A/C Compressor" },
      { id: "ac-condenser", name: "A/C Condenser" },
      { id: "ac-evaporator", name: "A/C Evaporator" },
      { id: "ac-expansion-valve", name: "A/C Expansion Valve" },
      { id: "blower-motor", name: "Blower Motor" },
      { id: "cabin-air-filter", name: "Cabin Air Filter" },
      { id: "heater-core", name: "Heater Core" },
    ],
  },
  {
    id: "body-misc",
    nameKey: "warrantyPartTypeGroupBodyMisc",
    options: [
      { id: "door-handle", name: "Door Handle" },
      { id: "door-lock-actuator", name: "Door Lock Actuator" },
      { id: "fuel-tank", name: "Fuel Tank" },
      { id: "mirror-assembly", name: "Mirror Assembly" },
      { id: "radiator-hose", name: "Radiator Hose" },
      { id: "wiper-blade", name: "Wiper Blade" },
    ],
  },
];

export const TIRE_TYPE_OPTIONS: ReadonlyArray<PartTireOption> = [
  { id: "passenger", name: "Passenger" },
  { id: "light-truck-suv", name: "Light Truck / SUV" },
  { id: "highway-terrain", name: "Highway Terrain (H/T)" },
  { id: "all-terrain", name: "All-Terrain (A/T)" },
  { id: "mud-terrain", name: "Mud-Terrain (M/T)" },
  { id: "performance", name: "Performance" },
  { id: "high-performance", name: "High Performance" },
  { id: "ultra-high-performance", name: "Ultra High Performance" },
  { id: "summer", name: "Summer" },
  { id: "all-season", name: "All-Season" },
  { id: "winter-snow", name: "Winter / Snow" },
  { id: "studded-winter", name: "Studded Winter" },
  { id: "touring", name: "Touring" },
  { id: "grand-touring", name: "Grand Touring" },
  { id: "commercial-lt", name: "Commercial / LT" },
  { id: "trailer-st", name: "Trailer (ST)" },
  { id: "off-road", name: "Off-Road" },
  { id: "racing-track", name: "Racing / Track" },
  { id: "run-flat", name: "Run-Flat" },
  { id: "spare-temporary", name: "Spare (Temporary)" },
  { id: "ev", name: "Electric Vehicle (EV)" },
];

// ── Lookup indexes (built once at module load) ──────────────────────────────

const PART_OPTION_BY_ID = new Map<string, PartTireOption>();
const PART_OPTION_BY_NAME = new Map<string, PartTireOption>();
for (const group of PART_TYPE_GROUPS) {
  for (const option of group.options) {
    PART_OPTION_BY_ID.set(option.id, option);
    PART_OPTION_BY_NAME.set(option.name.toLowerCase(), option);
  }
}

const TIRE_OPTION_BY_ID = new Map<string, PartTireOption>(
  TIRE_TYPE_OPTIONS.map((option) => [option.id, option])
);
const TIRE_OPTION_BY_NAME = new Map<string, PartTireOption>(
  TIRE_TYPE_OPTIONS.map((option) => [option.name.toLowerCase(), option])
);

/** Resolve a stored id back to a `{ id, name }` for either part or tire. */
export function findPartTireOptionById(id: string): PartTireOption | null {
  return PART_OPTION_BY_ID.get(id) ?? TIRE_OPTION_BY_ID.get(id) ?? null;
}

/**
 * Resolve a free-text category name (case-insensitive) to a canonical option.
 * Used by the edit-mode prefill to map seed/legacy `partType.name` strings to
 * a real option id so the dropdown opens with the saved value selected.
 */
export function findPartTireOptionByName(name: string): PartTireOption | null {
  const key = name.trim().toLowerCase();
  if (!key) return null;
  return PART_OPTION_BY_NAME.get(key) ?? TIRE_OPTION_BY_NAME.get(key) ?? null;
}
