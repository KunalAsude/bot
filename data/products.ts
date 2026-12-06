import type { CopyKey } from '@/data/copy'
import type { Category, GroupId, Product } from '@/lib/types'

// Descriptions, fragrance notes and burn times are placeholders until Sai Tattva confirms them.
const PLACEHOLDER_BURN = '45 min (placeholder)'

const PACK_COLORS: Record<'pack' | 'agarbatti' | 'dhoop' | 'cup' | 'kapoor' | 'gift', string> = {
  pack: '#5b2b24',
  agarbatti: '#2e4a3e',
  dhoop: '#6e5a2b',
  cup: '#7a4a32',
  kapoor: '#44503a',
  gift: '#3b4650',
}

export const PRODUCTS: Product[] = [
  // Masala agarbatti
  p('chavadi', 'Chavadi', 'चावडी', 'चावडी', 'masala', 280, 350, ['Herbal', 'Resin', 'Earth'], 'A grounded masala blend, hand-rolled for steady daily prayer.', ['pooja', 'meditation'], ['calm', 'devotional'], 'medium', 'pack', ['chavdi', 'chavadi agarbati']),
  p('dwarkamai', 'Dwarkamai', 'द्वारकामाई', 'द्वारकामाई', 'masala', 280, 350, ['Herbal', 'Smoke', 'Sweet resin'], 'A warm, devotional masala for the quiet hour of prayer.', ['pooja', 'meditation'], ['devotional', 'calm'], 'medium', 'pack', ['dwarkamayi', 'dwarka mai']),
  p('sai-flora', 'Sai Flora', 'साई फ्लोरा', 'साई फ्लोरा', 'masala', 280, 350, ['Floral', 'Herbal', 'Clean'], 'A gentle floral masala for everyday pooja.', ['home', 'pooja'], ['fresh', 'calm'], 'light', 'pack'),
  p('sai-gurusthan', 'Sai Gurusthan', 'साई गुरुस्थान', 'साई गुरुस्थान', 'masala', 280, 350, ['Herbal', 'Resin', 'Wood'], 'A steady, reverent masala for daily prayer.', ['pooja', 'meditation'], ['devotional', 'calm'], 'medium', 'pack', ['gurusthan']),
  p('sai-vibhuti', 'Sai Vibhuti', 'साई विभूती', 'साई विभूती', 'masala', 280, 350, ['Earth', 'Herbal', 'Resin'], 'A grounded blend with a quiet, sacred character.', ['pooja', 'gifting'], ['devotional'], 'medium', 'pack', ['vibhuti', 'vibhooti']),
  p('samadhi', 'Samadhi', 'समाधी', 'समाधी', 'masala', 280, 350, ['Resin', 'Herbal', 'Earth'], 'A deep, meditative masala for stillness.', ['meditation', 'pooja'], ['calm', 'devotional'], 'strong', 'pack'),
  // Premium masala
  p('sai-oudh', 'Sai Oudh', 'साई ऊद', 'साई ऊद', 'premium-masala', 480, 600, ['Oudh', 'Amber', 'Wood'], 'A richer oudh-led masala for slow, unhurried evenings.', ['meditation', 'gifting'], ['warm', 'calm'], 'strong', 'pack', ['oudh', 'oud', 'ood']),
  p('parikrama-4in1-masala', 'Parikrama 4-in-1 Masala', 'परिक्रमा 4-इन-1 मसाला', 'परिक्रमा 4-इन-1 मसाला', 'premium-masala', 360, 450, ['Herbal', 'Resin', 'Warm wood'], 'Four blends in one set, for a devotional and warm room.', ['pooja', 'gifting'], ['devotional', 'warm'], 'strong', 'pack', ['parikrama masala', 'parikrama 4 in 1 masala']),
  // 250 g masala packs
  p('pinak-flora', 'Pinak Flora', 'पिनक फ्लोरा', 'पिनक फ्लोरा', 'masala-pack', 600, 750, ['Floral', 'Herbal', 'Clean'], 'A 250 g floral masala pack for the whole household.', ['home', 'pooja'], ['fresh', 'calm'], 'medium', 'pack', ['pinak']),
  p('royal-amber', 'Royal Amber', 'रॉयल अंबर', 'रॉयल अंबर', 'masala-pack', 600, 750, ['Amber', 'Resin', 'Warm wood'], 'A 250 g amber pack with a warm, lingering finish.', ['home', 'gifting'], ['warm'], 'strong', 'pack', ['amber']),
  p('st9-special', 'ST9 Special', 'ST9 स्पेशल', 'ST9 स्पेशल', 'masala-pack', 600, 750, ['Herbal', 'Resin', 'Spice'], 'Our signature 250 g pack, rolled in bulk for daily use.', ['home', 'pooja'], ['warm', 'fresh'], 'strong', 'pack', ['st9', 'st nine']),
  // Scented agarbatti
  p('amrut', 'Amrut', 'अमृत', 'अमृत', 'scented', 175, 220, ['Sweet', 'Herbal', 'Light floral'], 'A light, sweet scent for morning prayer.', ['pooja'], ['devotional', 'calm'], 'light', 'agarbatti'),
  p('chandan', 'Chandan', 'चंदन', 'चंदन', 'scented', 175, 220, ['Sandal', 'Woody', 'Soft'], 'Soft sandal notes for a calm, reverent corner.', ['pooja', 'meditation'], ['calm', 'devotional'], 'light', 'agarbatti', ['sandal', 'sandalwood', 'chandan agarbati']),
  p('kalash', 'Kalash', 'कलश', 'कलश', 'scented', 175, 220, ['Herbal', 'Sweet', 'Resin'], 'A balanced scent for the sacred corner of your home.', ['pooja', 'gifting'], ['devotional'], 'medium', 'agarbatti'),
  p('kasturi', 'Kasturi', 'कस्तूरी', 'कस्तुरी', 'scented', 175, 220, ['Musk', 'Warm', 'Soft'], 'A warm musk-style scent that settles slowly.', ['home', 'gifting'], ['warm'], 'medium', 'agarbatti', ['musk', 'kastoori']),
  p('lavender', 'Lavender', 'लैवेंडर', 'लॅव्हेंडर', 'scented', 175, 220, ['Lavender', 'Clean', 'Herbal'], 'Calm lavender for evenings of rest and reflection.', ['meditation', 'home'], ['calm', 'fresh'], 'light', 'agarbatti', ['lavendar']),
  p('loban', 'Loban', 'लोबान', 'लोबान', 'scented', 175, 220, ['Resin', 'Smoky', 'Herbal'], 'A traditional resin scent, rich and devotional.', ['pooja', 'meditation'], ['devotional', 'warm'], 'strong', 'agarbatti', ['lobaan', 'lobhan']),
  p('mogra', 'Mogra', 'मोगरा', 'मोगरा', 'scented', 175, 220, ['Jasmine', 'Fresh', 'Soft'], 'A fresh jasmine-style scent for everyday pooja.', ['home', 'pooja'], ['fresh', 'calm'], 'light', 'agarbatti', ['jasmine', 'mogra agarbati']),
  p('pineapple', 'Pineapple', 'पाइनएप्पल', 'पाइनॅपल', 'scented', 175, 220, ['Fruity', 'Fresh', 'Light'], 'A bright, fruity scent for a lighter room.', ['home'], ['fresh'], 'light', 'agarbatti', ['pine apple', 'ananas']),
  p('rose', 'Rose', 'गुलाब', 'गुलाब', 'scented', 175, 220, ['Rose', 'Soft', 'Floral'], 'A soft rose scent that feels gentle and warm.', ['home', 'gifting'], ['fresh', 'warm'], 'light', 'agarbatti', ['gulab', 'gulaab']),
  p('sai-rose', 'Sai Rose', 'साई गुलाब', 'साई गुलाब', 'scented', 175, 220, ['Rose', 'Devotional', 'Clean'], 'A rose scent with a devotional, clean finish.', ['gifting', 'pooja'], ['devotional', 'fresh'], 'light', 'agarbatti', ['sai gulab']),
  p('parikrama-4in1-scented', 'Parikrama 4-in-1 Scented', 'परिक्रमा 4-इन-1 सुगंधित', 'परिक्रमा 4-इन-1 सुगंधी', 'scented', 175, 220, ['Herbal', 'Floral', 'Resin'], 'Four scented sticks in one set for a devotional room.', ['pooja', 'gifting'], ['devotional'], 'medium', 'agarbatti', ['parikrama scented', 'parikrama agarbatti']),
  // Dhoop sticks
  p('dhoop-chandan', 'Chandan', 'चंदन', 'चंदन', 'dhoop', 80, 100, ['Sandal', 'Resin'], 'A thicker sandal dhoop stick with a steady, calm smoke.', ['pooja', 'meditation'], ['calm'], 'medium', 'dhoop', ['sandal dhoop']),
  p('dhoop-kasturi', 'Kasturi', 'कस्तूरी', 'कस्तुरी', 'dhoop', 80, 100, ['Musk', 'Resin'], 'A musk dhoop stick with a deeper, warm fragrance.', ['home'], ['warm'], 'medium', 'dhoop'),
  p('dhoop-lavender', 'Lavender', 'लैवेंडर', 'लॅव्हेंडर', 'dhoop', 80, 100, ['Lavender', 'Resin'], 'A lavender dhoop stick for quiet evenings.', ['meditation', 'home'], ['calm'], 'light', 'dhoop'),
  p('dhoop-mogra', 'Mogra', 'मोगरा', 'मोगरा', 'dhoop', 80, 100, ['Jasmine', 'Resin'], 'A jasmine dhoop stick with a fresh, airy sweetness.', ['home', 'pooja'], ['fresh'], 'light', 'dhoop'),
  p('dhoop-rose', 'Rose', 'गुलाब', 'गुलाब', 'dhoop', 80, 100, ['Rose', 'Resin'], 'A rose dhoop stick, soft and warm.', ['home'], ['warm'], 'light', 'dhoop'),
  // Cup dhoop
  p('cup-dhoop-premium', 'Premium Cup Dhoop', 'प्रीमियम कप धूप', 'प्रीमियम कप धूप', 'cup-dhoop', 200, 249, ['Resin', 'Herbal', 'Smoke'], 'Resin dhoop in a small cup, easy to place on a plate.', ['pooja', 'meditation'], ['devotional', 'calm'], 'strong', 'cup', ['cup dhoop', 'cup dhup', 'dhoop cup']),
  // Kapoor dani
  p('kapoor-dani-classic', 'Kapoor Dani Classic', 'कपूर दानी क्लासिक', 'कापूर दाणी क्लासिक', 'kapoor-dani', 200, 249, ['Camphor', 'Clean'], 'A classic camphor dani for the evening aarti.', ['pooja'], ['devotional'], 'strong', 'kapoor', ['classic kapoor dani', 'kapoor dani', 'kapoor', 'camphor']),
  p('kapoor-dani-divine-sai-baba', 'Kapoor Dani Divine Sai Baba', 'कपूर दानी दिव्य साई बाबा', 'कापूर दाणी दिव्य साई बाबा', 'kapoor-dani', 400, 499, ['Camphor', 'Clean'], 'A camphor dani with a devotional, reverent character.', ['pooja', 'gifting'], ['devotional'], 'strong', 'kapoor', ['divine sai baba', 'kapoor dani divine', 'kapoor dani', 'kapoor', 'camphor']),
  p('kapoor-dani-hanuman-ji', 'Kapoor Dani Hanuman Ji', 'कपूर दानी हनुमान जी', 'कापूर दाणी हनुमान जी', 'kapoor-dani', 560, 699, ['Camphor', 'Clean'], 'A camphor dani with a strong, steady devotional flame.', ['pooja'], ['devotional'], 'strong', 'kapoor', ['hanuman ji', 'hanuman', 'kapoor dani', 'kapoor', 'camphor']),
  // Gift box
  p('parikrama-6in1-gift-box', 'Parikrama 6-in-1 Gift Box', 'परिक्रमा 6-इन-1 गिफ्ट बॉक्स', 'परिक्रमा 6-इन-1 गिफ्ट बॉक्स', 'gift-box', 360, 450, ['Herbal', 'Resin', 'Floral'], 'Six blends in one gift box, for prasad and gifting.', ['gifting', 'pooja'], ['devotional'], 'medium', 'gift', ['parikrama 6', 'parikrama gift box', 'parikrama gift', 'gift box parikrama']),
]

function p(
  id: string,
  name: string,
  nameHi: string,
  nameMr: string,
  category: Category,
  price: number,
  mrp: number,
  notes: string[],
  description: string,
  occasions: Product['occasions'],
  moods: Product['moods'],
  strength: Product['strength'],
  packKind: 'pack' | 'agarbatti' | 'dhoop' | 'cup' | 'kapoor' | 'gift',
  aliases: string[] = [],
): Product {
  return {
    id,
    name,
    nameHi,
    nameMr,
    aliases,
    category,
    price,
    mrp,
    notes,
    description,
    occasions,
    moods,
    strength,
    burnTime: PLACEHOLDER_BURN,
    packColor: PACK_COLORS[packKind],
  }
}

export const PRODUCT_BY_ID: Record<string, Product> = Object.fromEntries(
  PRODUCTS.map((product) => [product.id, product]),
)

export const GROUP_OF: Record<Category, GroupId> = {
  masala: 'masala',
  'premium-masala': 'masala',
  'masala-pack': 'pack',
  scented: 'scented',
  dhoop: 'dhoop',
  'cup-dhoop': 'cup',
  'kapoor-dani': 'kapoor',
  'gift-box': 'gift',
}

export const GROUPS: { id: GroupId; labelKey: CopyKey }[] = [
  { id: 'masala', labelKey: 'grpMasala' },
  { id: 'scented', labelKey: 'grpScented' },
  { id: 'dhoop', labelKey: 'grpDhoop' },
  { id: 'cup', labelKey: 'grpCup' },
  { id: 'pack', labelKey: 'grpPack' },
  { id: 'kapoor', labelKey: 'grpKapoor' },
  { id: 'gift', labelKey: 'grpGift' },
]

export const TYPE_KEY: Record<Category, CopyKey> = {
  masala: 'typeMasala',
  'premium-masala': 'typePremium',
  'masala-pack': 'typePack',
  scented: 'typeScented',
  dhoop: 'typeDhoop',
  'cup-dhoop': 'typeCup',
  'kapoor-dani': 'typeKapoor',
  'gift-box': 'typeGift',
}

export const productsInGroup = (group: GroupId) =>
  PRODUCTS.filter((product) => GROUP_OF[product.category] === group)
