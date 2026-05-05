export interface TireDetailOption {
  value: string;
  label: string;
  description?: string;
}

export const TIRE_SPEED_RATING_OPTIONS: TireDetailOption[] = [
  { value: "L", label: "L", description: "75 mph" },
  { value: "M", label: "M", description: "81 mph" },
  { value: "N", label: "N", description: "87 mph" },
  { value: "P", label: "P", description: "93 mph" },
  { value: "Q", label: "Q", description: "99 mph" },
  { value: "R", label: "R", description: "106 mph" },
  { value: "S", label: "S", description: "112 mph" },
  { value: "T", label: "T", description: "118 mph" },
  { value: "U", label: "U", description: "124 mph" },
  { value: "H", label: "H", description: "130 mph" },
  { value: "V", label: "V", description: "149 mph" },
  { value: "W", label: "W", description: "168 mph" },
  { value: "Y", label: "Y", description: "186 mph" },
  { value: "(Y)", label: "(Y)", description: "186+ mph" },
  { value: "ZR", label: "ZR", description: "149+ mph" },
];

export const TIRE_LOAD_RANGE_OPTIONS: TireDetailOption[] = [
  { value: "SL", label: "SL", description: "Standard Load" },
  { value: "XL", label: "XL", description: "Extra Load" },
  { value: "B", label: "B", description: "4-ply rating" },
  { value: "C", label: "C", description: "6-ply rating" },
  { value: "D", label: "D", description: "8-ply rating" },
  { value: "E", label: "E", description: "10-ply rating" },
  { value: "F", label: "F", description: "12-ply rating" },
  { value: "G", label: "G", description: "14-ply rating" },
  { value: "H", label: "H", description: "16-ply rating" },
  { value: "J", label: "J", description: "18-ply rating" },
  { value: "L", label: "L", description: "20-ply rating" },
  { value: "M", label: "M", description: "22-ply rating" },
  { value: "N", label: "N", description: "24-ply rating" },
];

export const TIRE_SIDEWALL_STYLE_OPTIONS: TireDetailOption[] = [
  { value: "BSW", label: "BSW", description: "Black Sidewall" },
  { value: "BW", label: "BW", description: "Blackwall" },
  { value: "WSW", label: "WSW", description: "White Sidewall" },
  { value: "WW", label: "WW", description: "Whitewall" },
  { value: "RWL", label: "RWL", description: "Raised White Letters" },
  { value: "OWL", label: "OWL", description: "Outlined White Letters" },
  { value: "ORWL", label: "ORWL", description: "Outlined Raised White Letters" },
  { value: "RBL", label: "RBL", description: "Raised Black Letters" },
  { value: "BSL", label: "BSL", description: "Serrated Black Letters" },
  { value: "OBL", label: "OBL", description: "Outline Black Letters" },
  { value: "ROBL", label: "ROBL", description: "Raised Outline Black Letters" },
  { value: "VSB", label: "VSB", description: "Vertical Serrated Band" },
  { value: "XNW", label: "XNW", description: "Extra Narrow White" },
  { value: "RED", label: "RED", description: "Redline Sidewall" },
];

export const TIRE_TRACTION_GRADE_OPTIONS: TireDetailOption[] = [
  { value: "AA", label: "AA" },
  { value: "A", label: "A" },
  { value: "B", label: "B" },
  { value: "C", label: "C" },
];

export const TIRE_TEMPERATURE_GRADE_OPTIONS: TireDetailOption[] = [
  { value: "A", label: "A" },
  { value: "B", label: "B" },
  { value: "C", label: "C" },
];
