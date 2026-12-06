// A small built-in map of common Maharashtra and Gujarat pincodes. Unknown pincodes are accepted without a city.
const CITY_BY_PINCODE: Record<string, string> = {
  '423109': 'Shirdi',
  '400001': 'Mumbai',
  '411001': 'Pune',
  '422001': 'Nashik',
  '440001': 'Nagpur',
  '431001': 'Chhatrapati Sambhajinagar',
  '413001': 'Solapur',
  '416001': 'Kolhapur',
  '380001': 'Ahmedabad',
  '395001': 'Surat',
  '390001': 'Vadodara',
  '360001': 'Rajkot',
}

export function lookupCity(pincode: string): string | undefined {
  return CITY_BY_PINCODE[pincode]
}
