import { PRODUCTS } from '@/data/products'
import type { Product } from '@/lib/types'

type PackStyle = { paper: string; ink: string }
export type PackShape = 'tall' | 'box' | 'pouch'

const LIGHT = '#ECE8DF'
const DARK = '#1D1B17'

// Each fragrance gets its own muted paper colour, so the packs read like a perfume house range.
const STYLES: Record<string, PackStyle> = {
  chavadi: { paper: '#A88B69', ink: DARK },
  dwarkamai: { paper: '#352A23', ink: LIGHT },
  'sai-flora': { paper: '#D2A66B', ink: DARK },
  'sai-gurusthan': { paper: '#8C9A7E', ink: DARK },
  'sai-vibhuti': { paper: '#A29E95', ink: DARK },
  samadhi: { paper: '#5E5A52', ink: LIGHT },
  'sai-oudh': { paper: '#241F1C', ink: LIGHT },
  'parikrama-4in1-masala': { paper: '#2E3B31', ink: LIGHT },
  'pinak-flora': { paper: '#D9B9AE', ink: DARK },
  'royal-amber': { paper: '#7E5128', ink: LIGHT },
  'st9-special': { paper: '#4A4237', ink: LIGHT },
  amrut: { paper: '#A6B393', ink: DARK },
  chandan: { paper: '#C6A47F', ink: DARK },
  kalash: { paper: '#C49C66', ink: DARK },
  kasturi: { paper: '#A68C78', ink: DARK },
  lavender: { paper: '#ABA5B9', ink: DARK },
  loban: { paper: '#2F2B27', ink: LIGHT },
  mogra: { paper: '#E3DDCF', ink: DARK },
  pineapple: { paper: '#D6C388', ink: DARK },
  rose: { paper: '#C79E99', ink: DARK },
  'sai-rose': { paper: '#9E6B67', ink: LIGHT },
  'parikrama-4in1-scented': { paper: '#556B57', ink: LIGHT },
  'dhoop-chandan': { paper: '#B8946C', ink: DARK },
  'dhoop-kasturi': { paper: '#8F7663', ink: LIGHT },
  'dhoop-lavender': { paper: '#9A93A8', ink: DARK },
  'dhoop-mogra': { paper: '#D8D1C0', ink: DARK },
  'dhoop-rose': { paper: '#B78C87', ink: DARK },
  'cup-dhoop-premium': { paper: '#3B302A', ink: LIGHT },
  'kapoor-dani-classic': { paper: '#E6E1D6', ink: DARK },
  'kapoor-dani-divine-sai-baba': { paper: '#C9B48A', ink: DARK },
  'kapoor-dani-hanuman-ji': { paper: '#8E3B24', ink: LIGHT },
  'parikrama-6in1-gift-box': { paper: '#1F2E25', ink: LIGHT },
}

export const packStyle = (product: Product): PackStyle => STYLES[product.id] ?? { paper: product.packColor, ink: LIGHT }

export const packShape = (product: Product): PackShape => {
  if (product.category === 'masala-pack') return 'pouch'
  if (product.category === 'cup-dhoop' || product.category === 'kapoor-dani' || product.category === 'gift-box') return 'box'
  return 'tall'
}

export const packNumber = (product: Product) =>
  String(PRODUCTS.findIndex((item) => item.id === product.id) + 1).padStart(2, '0')

export const packContents = (product: Product) => {
  switch (product.category) {
    case 'masala-pack':
      return '250 g'
    case 'dhoop':
      return '20 sticks'
    case 'cup-dhoop':
      return '12 cups'
    case 'kapoor-dani':
      return 'Camphor'
    case 'gift-box':
      return '6 blends'
    default:
      return product.name.includes('4-in-1') ? 'Assorted' : '100 g'
  }
}
