import type { CopyKey } from '@/data/copy'
import { FAQS, type FaqItem } from '@/data/faq'
import { GROUP_OF, GROUPS, PRODUCTS, PRODUCT_BY_ID, productsInGroup } from '@/data/products'
import { clampQty, createOrderId, linesTotal, priceLines } from '@/lib/commerce'
import { lookupCity } from '@/lib/pincodes'
import { newestFirst, ritualFor } from '@/lib/ritual'
import { leadShareUrl, talkOnWhatsappUrl } from '@/lib/whatsapp'
import type {
  Action,
  Body,
  Category,
  Chip,
  CheckoutStep,
  DealerDraft,
  DealerQty,
  DealerStep,
  Draft,
  Effect,
  EngineContext,
  EngineInput,
  EngineResult,
  FinderStep,
  Flow,
  GroupId,
  Lead,
  Mood,
  Occasion,
  Order,
  PayMethod,
  Product,
  Reply,
  Strength,
  Text,
  Topic,
} from '@/lib/types'

const IDLE: Flow = { name: 'idle' }
const CHECKOUT_ORDER: CheckoutStep[] = ['name', 'mobile', 'address', 'pincode', 'payment', 'review']
const DEALER_ORDER: DealerStep[] = ['name', 'shop', 'place', 'products', 'qty', 'mobile', 'review']
const OCCASIONS: Occasion[] = ['pooja', 'meditation', 'home', 'gifting']
const MOODS: Mood[] = ['calm', 'fresh', 'devotional', 'warm']
const STRENGTHS: Strength[] = ['light', 'medium', 'strong']

const OCCASION_KEY: Record<Occasion, CopyKey> = {
  pooja: 'occPooja',
  meditation: 'occMeditation',
  home: 'occHome',
  gifting: 'occGifting',
}
const MOOD_KEY: Record<Mood, CopyKey> = {
  calm: 'moodCalm',
  fresh: 'moodFresh',
  devotional: 'moodDevotional',
  warm: 'moodWarm',
}
const STRENGTH_KEY: Record<Strength, CopyKey> = {
  light: 'strLight',
  medium: 'strMedium',
  strong: 'strStrong',
}
const PAY_KEY: Record<PayMethod, CopyKey> = { upi: 'payUpi', cod: 'payCod', card: 'payCard' }
const DEALER_QTY_KEY: Record<DealerQty, CopyKey> = {
  under50: 'dealerQtyUnder',
  mid: 'dealerQtyMid',
  high: 'dealerQtyHigh',
}
const START_TOPICS: [CopyKey, Topic][] = [
  ['startExplore', 'explore'],
  ['startFinder', 'finder'],
  ['startDhoop', 'dhoop'],
  ['startGift', 'gift'],
  ['startDealer', 'dealer'],
  ['startCart', 'cart'],
  ['startTrack', 'track'],
  ['startWhatsapp', 'whatsapp'],
]
const ABOUT_PLACES: CopyKey[] = [
  'placeChavadi',
  'placeDwarkamai',
  'placeGurusthan',
  'placeSamadhi',
  'placeVibhuti',
  'placeFlora',
  'placeParikrama',
]

// Spelling variants folded into one form before matching, on both aliases and input.
const SPELLING: Record<string, string> = {
  dhup: 'dhoop',
  agarbati: 'agarbatti',
  lobaan: 'loban',
  lobhan: 'loban',
  kastoori: 'kasturi',
}

const DIGITS = '०१२३४५६७८९'

export function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(/[०-९]/g, (digit) => String(DIGITS.indexOf(digit)))
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => SPELLING[token] ?? token)
    .join(' ')
}

const words = (list: string[]) => list.map(normalize).filter(Boolean)

const PHRASES = {
  reset: words(['start over', 'reset', 'restart', 'begin again', 'shuru se', 'phir se', 'शुरू से', 'फिर से', 'पुन्हा सुरू', 'पुन्हा सुरु', 'पुन्हा']),
  greet: words(['hi', 'hii', 'hello', 'hey', 'namaste', 'namaskar', 'नमस्ते', 'नमस्कार', 'om sai ram', 'ॐ साई राम', 'jai sai ram', 'sai ram', 'साई राम']),
  cart: words(['cart', 'my cart', 'basket', 'cart dikhao', 'cart dekho', 'show cart', 'कार्ट', 'मेरी कार्ट', 'कार्ट दिखाओ', 'कार्ट देखो', 'माझी कार्ट', 'कार्ट दाखवा', 'कार्ट बघा']),
  checkout: words(['checkout', 'check out', 'buy', 'place order', 'order karo', 'order karna', 'order kar', 'order dena', 'order dya', 'ऑर्डर करो', 'ऑर्डर करना', 'ऑर्डर करें', 'ऑर्डर करा', 'ऑर्डर द्या', 'ऑर्डर दो', 'खरीदें', 'खरीदो']),
  track: words(['track', 'track order', 'track my order', 'order status', 'status', 'where is my order', 'ट्रैक', 'ट्रैक करो', 'ऑर्डर स्थिति', 'स्थिती', 'ट्रॅक', 'ऑर्डर कहाँ', 'ऑर्डर कुठे', 'कहाँ है', 'कुठे आहे']),
  finder: words(['find my fragrance', 'find fragrance', 'fragrance', 'recommend', 'suggest', 'suggestion', 'help me choose', 'खुशबू', 'सुझाव', 'सुचवा', 'शिफारस', 'सुगंध शोधा', 'सुगंध बताओ', 'सुगंध सुचवा']),
  dhoop: words(['dhoop', 'dhup', 'cup', 'cups', 'धूप', 'कप', 'कप धूप', 'dhoop and cups', 'dhoop cups', 'धूप स्टिक', 'धूप कप']),
  gift: words(['gift', 'gifts', 'gift box', 'gift boxes', 'gifting', 'prasad', 'prasad box', 'तोहफा', 'तोहफे', 'गिफ्ट', 'गिफ्ट बॉक्स', 'भेट', 'भेटवस्तू', 'प्रसाद', 'प्रसाद बॉक्स', 'भेट बॉक्स', 'boxes', 'box']),
  dealer: words(['dealer', 'dealers', 'bulk', 'wholesale', 'distributor', 'enquiry', 'inquiry', 'dukan', 'shop', 'दुकान', 'डीलर', 'थोक', 'घाऊक', 'दुकानदार', 'व्यापारी', 'चौकशी', 'पूछताछ']),
  whatsapp: words(['whatsapp', 'whats app', 'whatsap', 'व्हाट्सऐप', 'व्हाट्सएप', 'व्हॉट्सअॅप', 'व्हॉट्सएप', 'व्हाट्सअप', 'वॉट्सअॅप', 'व्हॉट्सअप', 'human']),
  about: words(['about', 'story', 'about sai tattva', 'sai tattva', 'shirdi', 'why shirdi', 'कहानी', 'शिर्डी', 'बद्दल', 'बद्दल सांगा', 'माहिती', 'शिर्डी मध्ये']),
  back: words(['back', 'peeche', 'pichhe', 'previous', 'undo', 'वापस', 'मागे', 'मागील', 'पिछे', 'पीछे']),
  changeAddress: words(['change address', 'edit address', 'address change', 'change', 'पता बदलो', 'पता बदलें', 'पत्ता बदला', 'पत्ता बदल', 'बदलो', 'बदला']),
  confirm: words(['yes', 'y', 'ok', 'okay', 'confirm', 'confirmed', 'place', 'place order', 'submit', 'send', 'haan', 'ha', 'ji haan', 'ho', 'हाँ', 'हां', 'हो', 'होय', 'ठीक', 'ठीक है', 'ठीक आहे', 'पुष्टि', 'ऑर्डर', 'करो', 'करा']),
  done: words(['done', 'finish', 'finished', 'complete', 'पूर्ण', 'पूरा', 'झाले', 'संपले', 'हो गया']),
  payUpi: words(['upi', 'gpay', 'phonepe', 'paytm']),
  payCod: words(['cod', 'cash', 'cash on delivery', 'कैश', 'कॅश', 'नकद', 'डिलीवरी पर', 'डिलिव्हरीवर']),
  payCard: words(['card', 'debit', 'credit', 'कार्ड']),
}

const GROUP_WORDS: [GroupId, string[]][] = [
  ['masala', words(['masala', 'masale', 'premium', 'मसाला', 'मसाले'])],
  ['scented', words(['scented', 'sugandhit', 'sugandhi', 'सुगंधित', 'सुगंधी'])],
  ['pack', words(['pack', 'packs', 'पैक', 'पॅक', '250'])],
  ['kapoor', words(['kapoor', 'camphor', 'कपूर', 'कापूर', 'dani', 'दानी', 'दाणी'])],
]

const OCCASION_WORDS: Record<Occasion, string[]> = {
  pooja: words(['pooja', 'puja', 'daily', 'aarti', 'पूजा', 'पूजन', 'पुजा', 'दैनिक', 'दैनंदिन']),
  meditation: words(['meditation', 'meditate', 'dhyan', 'dhyana', 'ध्यान']),
  home: words(['home', 'room', 'house', 'ghar', 'घर', 'घरात', 'घरासाठी']),
  gifting: words(['gift', 'gifting', 'gifts', 'prasad', 'तोहफा', 'भेट', 'प्रसाद', 'उपहार']),
}
const MOOD_WORDS: Record<Mood, string[]> = {
  calm: words(['calm', 'peace', 'quiet', 'shant', 'शांत']),
  fresh: words(['fresh', 'clean', 'ताज़ा', 'ताजा', 'ताज़ी']),
  devotional: words(['devotional', 'devotion', 'bhakti', 'भक्ति', 'भक्तिमय']),
  warm: words(['warm', 'warmth', 'cozy', 'गर्माहट', 'उबदार', 'गरम']),
}
const STRENGTH_WORDS: Record<Strength, string[]> = {
  light: words(['light', 'mild', 'soft', 'हल्की', 'हलकी']),
  medium: words(['medium', 'moderate', 'madhyam', 'मध्यम']),
  strong: words(['strong', 'bold', 'तेज़', 'तीव्र', 'तेज']),
}

const DEALER_QTY_VALUES: DealerQty[] = ['under50', 'mid', 'high']

const ADD_WORDS = new Set(
  words([
    'add', 'dal', 'daal', 'dalo', 'dena', 'de', 'dijiye', 'karo', 'kara', 'kar', 'karna',
    'chahiye', 'chahie', 'lao', 'lena', 'le', 'jodo', 'jodna', 'taka', 'ghala', 'ghal',
    'dya', 'pahije', 'pahijet', 'do', 'डालो', 'डाल', 'डाला', 'डालना', 'जोड़ो', 'जोडो', 'जोडा',
    'दीजिए', 'दीजिये', 'दें', 'दे', 'चाहिए', 'चाहिये', 'करो', 'कर', 'करना', 'करा', 'लाओ',
    'घाला', 'घाल', 'टाका', 'टाक', 'द्या', 'हवे', 'हवं', 'पाहिजे', 'दो',
  ]).flatMap((word) => word.split(' ')),
)

const WORD_NUMBERS: Record<string, number> = {
  ek: 1, eka: 1, one: 1, two: 2, teen: 3, tin: 3, three: 3, char: 4, chaar: 4, four: 4,
  paanch: 5, panch: 5, five: 5, chhe: 6, che: 6, saha: 6, six: 6, saat: 7, seven: 7,
  aath: 8, eight: 8, nau: 9, nine: 9, das: 10, ten: 10,
  एक: 1, दोन: 2, तीन: 3, चार: 4, पाच: 5, पाँच: 5, पांच: 5, सहा: 6, छह: 6, सात: 7,
  आठ: 8, नऊ: 9, नौ: 9, दहा: 10, दस: 10,
}

const normalizedFaqKeywords = (item: FaqItem) => words(item.keywords)

const AGARBATTI_CATEGORIES: Category[] = ['masala', 'premium-masala', 'scented']

// Each product is reachable by its name in every script, plus category-qualified forms.
function aliasesFor(product: Product): string[] {
  const forms: string[] = [product.name, product.nameHi, product.nameMr, ...product.aliases]
  if (product.category === 'dhoop') {
    forms.push(`${product.name} dhoop`, `dhoop ${product.name}`, `${product.name} dhoop sticks`, `${product.nameHi} धूप`)
  } else if (product.category === 'cup-dhoop') {
    forms.push('cup dhoop', 'dhoop cup', 'cup dhup')
  } else if (AGARBATTI_CATEGORIES.includes(product.category)) {
    forms.push(`${product.name} agarbatti`, `agarbatti ${product.name}`, `${product.nameHi} अगरबत्ती`)
  }
  return [...new Set(forms.map(normalize).filter(Boolean))]
}

const ALIASES = PRODUCTS.flatMap((product) =>
  aliasesFor(product).map((alias) => ({ alias, id: product.id })),
)

interface Hit {
  id: string
  alias: string
  start: number
  end: number
}

// A shorter alias inside a longer matched phrase is dropped, so "chandan dhoop" beats "chandan".
function findHits(text: string): { ids: string[]; stripped: string[] } {
  const padded = ` ${text} `
  const hits: Hit[] = []
  for (const { alias, id } of ALIASES) {
    const needle = ` ${alias} `
    let index = padded.indexOf(needle)
    while (index !== -1) {
      hits.push({ id, alias, start: index, end: index + needle.length })
      index = padded.indexOf(needle, index + 1)
    }
  }
  const kept = hits.filter(
    (hit) =>
      !hits.some(
        (other) =>
          other !== hit &&
          other.start <= hit.start &&
          other.end >= hit.end &&
          other.end - other.start > hit.end - hit.start,
      ),
  )
  let remainder = padded
  for (const hit of kept) remainder = remainder.replace(` ${hit.alias} `, '  ')
  const ids = [...new Set(kept.map((hit) => hit.id))]
  return { ids, stripped: remainder.split(/\s+/).filter(Boolean) }
}

const includesPhrase = (text: string, phrases: string[]) => {
  const padded = ` ${text} `
  return phrases.some((phrase) => padded.includes(` ${phrase} `))
}

const matchKey = <T extends string>(text: string, table: Record<T, string[]>, keys: readonly T[]) =>
  keys.find((key) => includesPhrase(text, table[key]))

function parseQty(tokens: string[]): { value: number; explicit: boolean } {
  for (const token of tokens) {
    if (/^\d{1,3}$/.test(token)) return { value: clampQty(Number(token)), explicit: true }
    const word = WORD_NUMBERS[token]
    if (word) return { value: word, explicit: true }
  }
  return { value: 1, explicit: false }
}

const parsePayment = (text: string): PayMethod | undefined => {
  if (includesPhrase(text, PHRASES.payUpi)) return 'upi'
  if (includesPhrase(text, PHRASES.payCod)) return 'cod'
  if (includesPhrase(text, PHRASES.payCard)) return 'card'
  return undefined
}

const reply = (body: Body, chips?: Chip[]): Reply => (chips ? { body, chips } : { body })
const say = (key: CopyKey, chips?: Chip[]): Reply => reply({ kind: 'text', text: { k: key } }, chips)
const sayWith = (key: CopyKey, vars: Record<string, Text | string | number>, chips?: Chip[]): Reply =>
  reply({ kind: 'text', text: { k: key, v: vars } }, chips)
const chip = (key: CopyKey, action: Action, selected?: boolean): Chip => ({
  label: { k: key },
  action,
  selected,
})
const done = (
  flow: Flow,
  replies: Reply[],
  effects: Effect[] = [],
  extra: Pick<EngineResult, 'chipsUpdate' | 'restart'> = {},
): EngineResult => ({ replies, flow, effects, ...extra })

export const startChips = () => START_TOPICS.map(([key, topic]) => chip(key, { t: 'start', topic }))
const backChip = () => chip('backChip', { t: 'back' })
const browseChip = () => chip('browseCategories', { t: 'start', topic: 'explore' })
const cartChip = () => chip('myCart', { t: 'start', topic: 'cart' })
const checkoutChip = () => chip('checkout', { t: 'checkout' })
const continueChip = () => chip('continueShopping', { t: 'start', topic: 'explore' })

const restart = (): EngineResult =>
  done(IDLE, [say('restartNote', startChips())], [], { restart: true })

function groupChips(selected: GroupId[]): Chip[] {
  return GROUPS.map((group) =>
    chip(group.labelKey, { t: 'dealer-group', id: group.id }, selected.includes(group.id)),
  )
}

// Replies for chip-driven steps and typed intents share one builder so both paths render identically.
function askFinder(step: FinderStep): Reply[] {
  if (step === 'occasion') {
    return [
      say(
        'finderOccasion',
        OCCASIONS.map((value) => chip(OCCASION_KEY[value], { t: 'finder', step, value })),
      ),
    ]
  }
  if (step === 'mood') {
    return [
      say(
        'finderMood',
        MOODS.map((value) => chip(MOOD_KEY[value], { t: 'finder', step, value })),
      ),
    ]
  }
  return [
    say(
      'finderStrength',
      STRENGTHS.map((value) => chip(STRENGTH_KEY[value], { t: 'finder', step, value })),
    ),
  ]
}

function startFinder(): EngineResult {
  return done({ name: 'finder', step: 'occasion' }, askFinder('occasion'))
}

function recommend(occasion: Occasion, mood: Mood, strength: Strength): EngineResult {
  const items = PRODUCTS.map((product) => ({
    id: product.id,
    score:
      (product.occasions.includes(occasion) ? 3 : 0) +
      (product.moods.includes(mood) ? 2 : 0) +
      (product.strength === strength ? 1 : 0),
  }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => ({
      id: item.id,
      why: { k: 'finderWhy' as const, v: { mood: { k: MOOD_KEY[mood] }, occasion: { k: OCCASION_KEY[occasion] } } },
    }))
  return done(IDLE, [
    say('finderResult'),
    reply({ kind: 'products', items }, [
      chip('finderAgain', { t: 'start', topic: 'finder' }),
      cartChip(),
    ]),
  ])
}

function finderStep(step: FinderStep, value: string, flow: Flow): EngineResult {
  const state = flow.name === 'finder' ? flow : undefined
  if (step === 'occasion' && OCCASIONS.includes(value as Occasion)) {
    const occasion = value as Occasion
    return done({ name: 'finder', step: 'mood', occasion }, askFinder('mood'))
  }
  if (step === 'mood' && state?.occasion && MOODS.includes(value as Mood)) {
    const mood = value as Mood
    return done({ name: 'finder', step: 'strength', occasion: state.occasion, mood }, askFinder('strength'))
  }
  if (step === 'strength' && state?.occasion && state.mood && STRENGTHS.includes(value as Strength)) {
    return recommend(state.occasion, state.mood, value as Strength)
  }
  return startFinder()
}

function answerFinderText(text: string, flow: Extract<Flow, { name: 'finder' }>): EngineResult {
  if (flow.step === 'occasion') {
    const occasion = matchKey(text, OCCASION_WORDS, OCCASIONS)
    return occasion ? finderStep('occasion', occasion, flow) : done(flow, [say('dealerErr'), ...askFinder('occasion')])
  }
  if (flow.step === 'mood') {
    const mood = matchKey(text, MOOD_WORDS, MOODS)
    return mood ? finderStep('mood', mood, flow) : done(flow, [say('dealerErr'), ...askFinder('mood')])
  }
  const strength = matchKey(text, STRENGTH_WORDS, STRENGTHS)
  return strength
    ? finderStep('strength', strength, flow)
    : done(flow, [say('dealerErr'), ...askFinder('strength')])
}

function askCheckout(step: CheckoutStep, draft: Draft): Reply[] {
  switch (step) {
    case 'saved': {
      const saved = draft.saved
      if (!saved) return [say('coName')]
      return [
        sayWith('coSameAddress', { name: { raw: saved.name }, city: { raw: saved.city ?? saved.pincode } }, [
          chip('coYesSame', { t: 'saved', use: true }),
          chip('coChange', { t: 'saved', use: false }),
        ]),
      ]
    }
    case 'name':
      return [say('coName')]
    case 'mobile':
      return [say('coMobile', [backChip()])]
    case 'address':
      return [say('coAddress', [backChip()])]
    case 'pincode':
      return [say('coPincode', [backChip()])]
    case 'payment':
      return [
        say('coPayment', [
          chip('payUpi', { t: 'pay', method: 'upi' }),
          chip('payCod', { t: 'pay', method: 'cod' }),
          chip('payCard', { t: 'pay', method: 'card' }),
          backChip(),
        ]),
        say('payDemo'),
      ]
    case 'review':
      return [
        say('coReview'),
        reply({ kind: 'review', draft }, [
          chip('placeOrder', { t: 'confirm' }),
          chip('changeAddress', { t: 'edit', step: 'address' }),
          backChip(),
        ]),
      ]
  }
}

function checkoutFlow(step: CheckoutStep, draft: Draft): EngineResult {
  return done({ name: 'checkout', step, draft }, askCheckout(step, draft))
}

function startCheckout(ctx: EngineContext): EngineResult {
  if (ctx.cart.length === 0) return done(IDLE, [say('coEmpty', [browseChip()])])
  const lines = priceLines(ctx.cart)
  const draft: Draft = { lines, total: linesTotal(lines) }
  // A returning customer is asked once whether to reuse the details from their last order.
  if (ctx.customer) {
    const withSaved: Draft = { ...draft, saved: ctx.customer }
    return done({ name: 'checkout', step: 'saved', draft: withSaved }, askCheckout('saved', withSaved))
  }
  return done({ name: 'checkout', step: 'name', draft }, [...askCheckout('name', draft), say('coHint')])
}

/** Fills the draft from the remembered details, or keeps only name and mobile and asks for a new address. */
function useSavedDetails(draft: Draft, reuse: boolean): EngineResult {
  const saved = draft.saved
  if (!saved) return checkoutFlow('name', draft)
  const { saved: _saved, ...rest } = draft
  if (!reuse) return checkoutFlow('address', { ...rest, name: saved.name, mobile: saved.mobile })
  const next: Draft = { ...rest, name: saved.name, mobile: saved.mobile, address: saved.address, pincode: saved.pincode, city: saved.city }
  return done({ name: 'checkout', step: 'payment', draft: next }, askCheckout('payment', next))
}

function placeOrder(draft: Draft, ctx: EngineContext): EngineResult {
  const { name, mobile, address, pincode, payment } = draft
  if (!name || !mobile || !address || !pincode || !payment) return startCheckout(ctx)
  const order: Order = {
    id: createOrderId(),
    createdAt: ctx.now,
    lines: draft.lines,
    total: draft.total,
    name,
    mobile,
    address,
    pincode,
    city: draft.city,
    payment,
  }
  return done(
    IDLE,
    [
      say('coConfirmed'),
      reply({ kind: 'done', order }),
      say('thankYou', [chip('startTrack', { t: 'start', topic: 'track' }), continueChip()]),
    ],
    [{ t: 'order', order }, { t: 'clear' }],
  )
}

function answerCheckout(raw: string, text: string, flow: Extract<Flow, { name: 'checkout' }>, ctx: EngineContext): EngineResult {
  const { step, draft } = flow
  const fail = (key: CopyKey) => done(flow, [say(key), ...askCheckout(step, draft)])
  if (step === 'saved') {
    if (includesPhrase(text, PHRASES.changeAddress)) return useSavedDetails(draft, false)
    if (includesPhrase(text, PHRASES.confirm)) return useSavedDetails(draft, true)
    return done(flow, [say('fallback'), ...askCheckout(step, draft)])
  }
  if (step !== 'name' && includesPhrase(text, PHRASES.changeAddress)) {
    return checkoutFlow('address', draft)
  }
  switch (step) {
    case 'name': {
      const name = raw.trim()
      if (name.length < 2 || /\d/.test(name)) return fail('coErrName')
      return checkoutFlow('mobile', { ...draft, name })
    }
    case 'mobile': {
      let digits = raw.replace(/\D/g, '')
      if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
      if (!/^[6-9]\d{9}$/.test(digits)) return fail('coErrMobile')
      return checkoutFlow('address', { ...draft, mobile: digits })
    }
    case 'address': {
      const address = raw.trim()
      if (address.length < 12 || address.split(/\s+/).length < 3) return fail('coErrAddress')
      return checkoutFlow('pincode', { ...draft, address })
    }
    case 'pincode': {
      const pincode = raw.replace(/\s/g, '')
      if (!/^\d{6}$/.test(pincode)) return fail('coErrPincode')
      const city = lookupCity(pincode)
      const next: Draft = { ...draft, pincode, city }
      const cityReply = city ? [sayWith('coCity', { city })] : []
      return done({ name: 'checkout', step: 'payment', draft: next }, [...cityReply, ...askCheckout('payment', next)])
    }
    case 'payment': {
      const method = parsePayment(text)
      if (!method) return fail('coErrPayment')
      return checkoutFlow('review', { ...draft, payment: method })
    }
    case 'review':
      if (includesPhrase(text, PHRASES.confirm)) return placeOrder(draft, ctx)
      return fail('coErrReview')
  }
}

function askDealer(step: DealerStep, draft: DealerDraft, now: number): Reply[] {
  switch (step) {
    case 'name':
      return [say('dealerName')]
    case 'shop':
      return [say('dealerShop', [backChip()])]
    case 'place':
      return [say('dealerPlace', [backChip()])]
    case 'products':
      return [
        say('dealerProducts', [
          ...groupChips(draft.groups),
          chip('dealerDone', { t: 'dealer-done' }),
          backChip(),
        ]),
      ]
    case 'qty':
      return [
        say(
          'dealerQty',
          DEALER_QTY_VALUES.map((value) => chip(DEALER_QTY_KEY[value], { t: 'dealer-qty', value })),
        ),
      ]
    case 'mobile':
      return [say('dealerMobile', [backChip()])]
    case 'review':
      return [
        say('dealerReview'),
        reply({ kind: 'lead', lead: leadFromDraft(draft, now) }, [
          chip('dealerSubmit', { t: 'confirm' }),
          backChip(),
        ]),
      ]
  }
}

function leadFromDraft(draft: DealerDraft, now: number): Lead {
  return {
    createdAt: now,
    name: draft.name ?? '',
    shop: draft.shop ?? '',
    place: draft.place ?? '',
    groups: draft.groups,
    qty: draft.qty ?? 'under50',
    mobile: draft.mobile ?? '',
  }
}

function dealerFlow(step: DealerStep, draft: DealerDraft, now: number): EngineResult {
  return done({ name: 'dealer', step, draft }, askDealer(step, draft, now))
}

function startDealer(ctx: EngineContext): EngineResult {
  const draft: DealerDraft = { groups: [] }
  return done(
    { name: 'dealer', step: 'name', draft },
    [say('dealerIntro'), ...askDealer('name', draft, ctx.now)],
  )
}

function answerDealer(raw: string, text: string, flow: Extract<Flow, { name: 'dealer' }>, ctx: EngineContext): EngineResult {
  const { step, draft } = flow
  const fail = () => done(flow, [say('dealerErr'), ...askDealer(step, draft, ctx.now)])
  const nextStep = (next: DealerStep, patch: Partial<DealerDraft>) =>
    dealerFlow(next, { ...draft, ...patch }, ctx.now)
  switch (step) {
    case 'name': {
      const name = raw.trim()
      return name.length < 2 ? fail() : nextStep('shop', { name })
    }
    case 'shop': {
      const shop = raw.trim()
      return shop.length < 2 ? fail() : nextStep('place', { shop })
    }
    case 'place': {
      const place = raw.trim()
      return place.length < 3 ? fail() : nextStep('products', { place })
    }
    case 'products':
      if (includesPhrase(text, PHRASES.done) && draft.groups.length > 0) return nextStep('qty', {})
      return fail()
    case 'qty':
      return fail()
    case 'mobile': {
      let digits = raw.replace(/\D/g, '')
      if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
      return /^[6-9]\d{9}$/.test(digits) ? nextStep('review', { mobile: digits }) : fail()
    }
    case 'review':
      if (includesPhrase(text, PHRASES.confirm)) return submitLead(draft, ctx)
      return fail()
  }
}

function submitLead(draft: DealerDraft, ctx: EngineContext): EngineResult {
  const lead = leadFromDraft(draft, ctx.now)
  return done(
    IDLE,
    [
      say('dealerThanks'),
      reply({ kind: 'link', label: { k: 'sendWhatsapp' }, url: leadShareUrl(lead) }, [
        chip('startExplore', { t: 'start', topic: 'explore' }),
        cartChip(),
      ]),
    ],
    [{ t: 'lead', lead }],
  )
}

function dealerGroupToggle(id: GroupId, flow: Extract<Flow, { name: 'dealer' }>, ctx: EngineContext): EngineResult {
  if (flow.step !== 'products') return askCurrent(ctx)
  const groups = flow.draft.groups.includes(id)
    ? flow.draft.groups.filter((group) => group !== id)
    : [...flow.draft.groups, id]
  const draft = { ...flow.draft, groups }
  const chipsUpdate = [
    ...groupChips(groups),
    chip('dealerDone', { t: 'dealer-done' }),
    backChip(),
  ]
  return done({ ...flow, draft }, [], [], { chipsUpdate })
}

function startTrack(): EngineResult {
  return done({ name: 'track' }, [say('trackAsk')])
}

function answerTrack(raw: string, ctx: EngineContext): EngineResult {
  const match = raw.toUpperCase().match(/ST[-\s]?([A-Z0-9]{6})/)
  const order = match ? ctx.orders.find((item) => item.id === `ST-${match[1]}`) : undefined
  if (order) {
    return done(IDLE, [reply({ kind: 'timeline', order }, [continueChip()])])
  }
  return done(IDLE, [
    say('trackUnknown'),
    reply({ kind: 'link', label: { k: 'waOpen' }, url: talkOnWhatsappUrl(ctx.cart, ctx.transcript) }, [
      continueChip(),
    ]),
  ])
}

function askCurrent(ctx: EngineContext): EngineResult {
  const { flow } = ctx
  switch (flow.name) {
    case 'checkout':
      return done(flow, askCheckout(flow.step, flow.draft))
    case 'dealer':
      return done(flow, askDealer(flow.step, flow.draft, ctx.now))
    case 'finder':
      return done(flow, askFinder(flow.step))
    case 'track':
      return done(flow, [say('trackAsk')])
    default:
      return staleReply()
  }
}

function staleReply(): EngineResult {
  return done(IDLE, [say('fallback', startChips())])
}

function goBack(ctx: EngineContext): EngineResult {
  const { flow } = ctx
  switch (flow.name) {
    case 'checkout': {
      const index = CHECKOUT_ORDER.indexOf(flow.step)
      if (index <= 0) return askCurrent(ctx)
      return checkoutFlow(CHECKOUT_ORDER[index - 1], flow.draft)
    }
    case 'dealer': {
      const index = DEALER_ORDER.indexOf(flow.step)
      if (index <= 0) return askCurrent(ctx)
      return dealerFlow(DEALER_ORDER[index - 1], flow.draft, ctx.now)
    }
    case 'finder':
      if (flow.step === 'occasion') return done(IDLE, [say('fallback', startChips())])
      if (flow.step === 'mood') return done({ name: 'finder', step: 'occasion' }, askFinder('occasion'))
      return done({ name: 'finder', step: 'mood', occasion: flow.occasion }, askFinder('mood'))
    case 'track':
      return done(IDLE, [say('fallback', startChips())])
    default:
      return staleReply()
  }
}

function answerFlow(raw: string, text: string, ctx: EngineContext): EngineResult {
  const { flow } = ctx
  if (includesPhrase(text, PHRASES.back)) return goBack(ctx)
  switch (flow.name) {
    case 'checkout':
      return answerCheckout(raw, text, flow, ctx)
    case 'dealer':
      return answerDealer(raw, text, flow, ctx)
    case 'finder':
      return answerFinderText(text, flow)
    case 'track':
      return answerTrack(raw, ctx)
    default:
      return staleReply()
  }
}

function addProduct(id: string, qty: number): EngineResult {
  return done(
    IDLE,
    [
      reply({ kind: 'receipt', lines: [{ id, qty }] }, [checkoutChip(), continueChip(), cartChip()]),
    ],
    [{ t: 'add', id, qty }],
  )
}

function knowProduct(id: string): EngineResult {
  return done(IDLE, [
    sayWith('detailIntro', { name: { prod: id } }),
    reply({ kind: 'detail', id }, [browseChip(), cartChip()]),
  ])
}

function groupReply(group: GroupId): EngineResult {
  const labelKey = GROUPS.find((item) => item.id === group)?.labelKey ?? 'grpMasala'
  const items = productsInGroup(group).map((product) => ({ id: product.id }))
  return done(IDLE, [
    sayWith('catIntro', { group: { k: labelKey } }),
    reply({ kind: 'products', items }, [cartChip(), chip('startFinder', { t: 'start', topic: 'finder' })]),
  ])
}

function productIntent(stripped: string[], ids: string[]): EngineResult {
  const qty = parseQty(stripped)
  const adding = qty.explicit || stripped.some((token) => ADD_WORDS.has(token))
  if (ids.length === 1) {
    return adding ? addProduct(ids[0], qty.value) : knowProduct(ids[0])
  }
  const groups = new Set(ids.map((id) => GROUP_OF[PRODUCT_BY_ID[id].category]))
  if (!adding && groups.size === 1) {
    return groupReply([...groups][0])
  }
  if (ids.length > 4) {
    return done(IDLE, [say('pickMore', startChips())])
  }
  const options: Chip[] = ids.map((id) => ({
    label: { prod: id, long: true },
    action: adding ? { t: 'pick', id, qty: qty.value } : { t: 'know', id },
  }))
  const prompt =
    ids.length === 2
      ? sayWith(
          'pickTwo',
          { a: { prod: ids[0], long: true }, b: { prod: ids[1], long: true } },
          options,
        )
      : say('pick', options)
  return done(IDLE, [prompt])
}

function aboutReply(): EngineResult {
  return done(IDLE, [
    say('aboutIntro'),
    say('aboutNames'),
    reply({ kind: 'list', items: ABOUT_PLACES.map((key) => ({ k: key })) }, [browseChip()]),
  ])
}

function dhoopReply(): EngineResult {
  const items = PRODUCTS.filter((product) => product.category === 'dhoop' || product.category === 'cup-dhoop').map(
    (product) => ({ id: product.id }),
  )
  return done(IDLE, [
    reply({
      kind: 'list',
      items: [{ k: 'dhoopLine1' }, { k: 'dhoopLine2' }, { k: 'dhoopLine3' }],
    }),
    reply({ kind: 'products', items }, [chip('startFinder', { t: 'start', topic: 'finder' }), cartChip()]),
  ])
}

function giftReply(): EngineResult {
  const items = PRODUCTS.filter((product) => product.category === 'gift-box' || product.category === 'kapoor-dani').map(
    (product) => ({ id: product.id }),
  )
  return done(IDLE, [
    say('giftIntro'),
    reply({ kind: 'products', items }),
    say('festivals'),
    say('giftBulk', [chip('bulkGifting', { t: 'start', topic: 'dealer' })]),
  ])
}

function whatsappReply(ctx: EngineContext): EngineResult {
  return done(IDLE, [
    say('waIntro'),
    reply({ kind: 'link', label: { k: 'waOpen' }, url: talkOnWhatsappUrl(ctx.cart, ctx.transcript) }),
  ])
}

function startTopic(topic: Topic, ctx: EngineContext): EngineResult {
  switch (topic) {
    case 'explore':
      return done(IDLE, [say('groupsIntro'), reply({ kind: 'groups' })])
    case 'finder':
      return startFinder()
    case 'dhoop':
      return dhoopReply()
    case 'gift':
      return giftReply()
    case 'dealer':
      return startDealer(ctx)
    case 'cart':
      return done(IDLE, [reply({ kind: 'cart' })])
    case 'track':
      return startTrack()
    case 'whatsapp':
      return whatsappReply(ctx)
    case 'about':
      return aboutReply()
  }
}

function handleText(raw: string, ctx: EngineContext): EngineResult {
  const text = normalize(raw)
  if (!text) return done(ctx.flow, [])
  if (includesPhrase(text, PHRASES.reset)) return restart()
  if (ctx.flow.name !== 'idle') return answerFlow(raw, text, ctx)

  const { ids, stripped } = findHits(text)
  if (ids.length > 0) return productIntent(stripped, ids)
  if (includesPhrase(text, PHRASES.greet)) return done(IDLE, [say('greeting', startChips())])
  if (includesPhrase(text, PHRASES.cart)) return done(IDLE, [reply({ kind: 'cart' })])
  if (includesPhrase(text, PHRASES.checkout)) return startCheckout(ctx)
  if (includesPhrase(text, PHRASES.track)) return startTrack()
  if (includesPhrase(text, PHRASES.finder)) return startFinder()
  if (includesPhrase(text, PHRASES.dhoop)) return dhoopReply()
  if (includesPhrase(text, PHRASES.gift)) return giftReply()
  if (includesPhrase(text, PHRASES.dealer)) return startDealer(ctx)
  if (includesPhrase(text, PHRASES.whatsapp)) return whatsappReply(ctx)
  if (includesPhrase(text, PHRASES.about)) return aboutReply()

  const faq = FAQS.find((item) => includesPhrase(text, normalizedFaqKeywords(item)))
  if (faq) {
    return done(IDLE, [
      reply({ kind: 'text', text: { faq: faq.id } }, [
        chip('startWhatsapp', { t: 'start', topic: 'whatsapp' }),
        browseChip(),
      ]),
    ])
  }
  const group = GROUP_WORDS.find(([, list]) => includesPhrase(text, list))
  if (group) return groupReply(group[0])

  return done(IDLE, [say('fallback', startChips())])
}

function handleAction(action: Action, ctx: EngineContext): EngineResult {
  switch (action.t) {
    case 'start':
      return startTopic(action.topic, ctx)
    case 'group':
      return groupReply(action.id)
    case 'know':
      return knowProduct(action.id)
    case 'add':
      return addProduct(action.id, clampQty(action.qty ?? 1))
    case 'pick':
      return addProduct(action.id, clampQty(action.qty))
    case 'finder':
      return finderStep(action.step, action.value, ctx.flow)
    case 'checkout':
      return ctx.flow.name === 'checkout' ? askCurrent(ctx) : startCheckout(ctx)
    case 'pay': {
      const { flow } = ctx
      if (flow.name !== 'checkout' || flow.step !== 'payment') return askCurrent(ctx)
      return checkoutFlow('review', { ...flow.draft, payment: action.method })
    }
    case 'saved': {
      const { flow } = ctx
      if (flow.name !== 'checkout' || flow.step !== 'saved') return askCurrent(ctx)
      return useSavedDetails(flow.draft, action.use)
    }
    case 'edit': {
      const { flow } = ctx
      if (flow.name !== 'checkout') return askCurrent(ctx)
      return checkoutFlow(action.step, flow.draft)
    }
    case 'confirm': {
      const { flow } = ctx
      if (flow.name === 'checkout' && flow.step === 'review') return placeOrder(flow.draft, ctx)
      if (flow.name === 'dealer' && flow.step === 'review') return submitLead(flow.draft, ctx)
      return askCurrent(ctx)
    }
    case 'back':
      return goBack(ctx)
    case 'dealer-group': {
      const { flow } = ctx
      return flow.name === 'dealer' ? dealerGroupToggle(action.id, flow, ctx) : askCurrent(ctx)
    }
    case 'dealer-done': {
      const { flow } = ctx
      if (flow.name !== 'dealer' || flow.step !== 'products' || flow.draft.groups.length === 0) {
        return askCurrent(ctx)
      }
      return dealerFlow('qty', flow.draft, ctx.now)
    }
    case 'dealer-qty': {
      const { flow } = ctx
      if (flow.name !== 'dealer' || flow.step !== 'qty') return askCurrent(ctx)
      return dealerFlow('mobile', { ...flow.draft, qty: action.value }, ctx.now)
    }
  }
}

/** After an add, one gentle "complete the ritual" chip joins the receipt's quick replies (never more than one). */
function withRitual(result: EngineResult, ctx: EngineContext): EngineResult {
  const added = result.effects.find((effect) => effect.t === 'add')
  if (added?.t !== 'add') return result
  const next = new Map(ctx.cart.map((line) => [line.id, line.qty]))
  next.set(added.id, (next.get(added.id) ?? 0) + added.qty)
  const ritual = ritualFor(newestFirst([...next].map(([id, qty]) => ({ id, qty })), added.id))
  const last = result.replies.at(-1)
  if (!ritual || !last?.chips) return result
  const suggestion: Chip = { label: ritual.label, action: { t: 'know', id: ritual.id } }
  const [first, ...others] = last.chips
  const chips = first ? [first, suggestion, ...others] : [suggestion]
  return { ...result, replies: [...result.replies.slice(0, -1), { ...last, chips }] }
}

export function respond(input: EngineInput, ctx: EngineContext): EngineResult {
  const result = input.kind === 'action' ? handleAction(input.action, ctx) : handleText(input.text, ctx)
  return withRitual(result, ctx)
}
