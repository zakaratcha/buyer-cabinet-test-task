const NBSP = '\u00A0';

export function formatMoney(kopecks: number): string {
  const whole = kopecks % 100 === 0;

  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2
  }).format(kopecks / 100);
}

/** Форма слова для числа: `pluralize(9, ['позиция', 'позиции', 'позиций'])` → «позиций». */
export function pluralize(count: number, forms: readonly [one: string, few: string, many: string]): string {
  const rule = new Intl.PluralRules('ru-RU').select(count);
  if (rule === 'one') {
    return forms[0];
  }

  return rule === 'few' ? forms[1] : forms[2];
}

const POSITION_FORMS = {
  nominative: ['позиция', 'позиции', 'позиций'],
  genitive: ['позиции', 'позиций', 'позиций'],
  accusative: ['позицию', 'позиции', 'позиций']
} as const;

/** Падеж важен для чисел на 1: «в списке 1 позиция», «из 1 позиции», «счёт на 1 позицию». */
export function formatPositions(count: number, grammaticalCase: keyof typeof POSITION_FORMS = 'nominative'): string {
  return `${count}${NBSP}${pluralize(count, POSITION_FORMS[grammaticalCase])}`;
}

/** «3 м» и «3000 мм» не разрываются при переносе строки. */
export function formatProductName(name: string): string {
  return name.replaceAll(/(\d)\s+(мм|м)(?=$|[\s,])/g, `$1${NBSP}$2`);
}

/** «2-3 рабочих дня» → «2–3 рабочих дня»: диапазон с тире и без переноса внутри. */
export function formatShippingEta(eta: string): string {
  return eta.replace(/(\d+)\s*-\s*(\d+)\s+/, `$1–$2${NBSP}`);
}
