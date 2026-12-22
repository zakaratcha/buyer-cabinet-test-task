import { describe, expect, it } from 'vitest';

import { formatMoney, formatPositions, formatProductName, formatShippingEta } from './format.utils';

const normalize = (value: string): string => value.replaceAll(/\s/g, ' ');

describe('форматирование', () => {
  it('деньги: копейки только когда они есть', () => {
    expect(normalize(formatMoney(13_178_600))).toBe('131 786 ₽');
    expect(normalize(formatMoney(203_850))).toBe('2 038,50 ₽');
  });

  it('склонение позиций', () => {
    expect([1, 3, 9, 11, 21].map(count => normalize(formatPositions(count)))).toEqual([
      '1 позиция',
      '3 позиции',
      '9 позиций',
      '11 позиций',
      '21 позиция'
    ]);
  });

  it('падеж позиций', () => {
    expect(normalize(formatPositions(1, 'genitive'))).toBe('1 позиции');
    expect(normalize(formatPositions(21, 'accusative'))).toBe('21 позицию');
    expect(normalize(formatPositions(3, 'genitive'))).toBe('3 позиций');
  });

  it('размер не отрывается от единицы измерения', () => {
    expect(formatProductName('Труба SN4 Ду110, 3 м')).toBe('Труба SN4 Ду110, 3\u00A0м');
    expect(formatProductName('Труба DN110, 3000 мм')).toBe('Труба DN110, 3000\u00A0мм');
    expect(formatProductName('Комплект 2 муфты')).toBe('Комплект 2 муфты');
  });

  it('срок отгрузки: диапазон через тире', () => {
    expect(normalize(formatShippingEta('2-3 рабочих дня после оплаты'))).toBe('2–3 рабочих дня после оплаты');
  });
});
