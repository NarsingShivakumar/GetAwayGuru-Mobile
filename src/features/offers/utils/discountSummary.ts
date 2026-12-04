import type {DiscountInput} from '../types/offers.types';
import type {PackageCategory} from '../../catalog/types/catalog.types';
import {formatINR} from '../../../shared/utils/format';
import {CATEGORY_LABEL} from '../../catalog/utils/listing';

/** Plain-language summary of what customers will get — matches the server's pricing rules. */
export function summarize(d: DiscountInput): string {
  const value = d.type === 'PERCENT' ? `${d.value || 0}% off` : `${formatINR(d.value || 0)} off`;
  const cap = d.type === 'PERCENT' && d.maxDiscount ? ` up to ${formatINR(d.maxDiscount)}` : '';
  const min = d.minOrderAmount ? ` on orders above ${formatINR(d.minOrderAmount)}` : '';
  const scope =
    d.scope === 'ALL' ? '' : d.scope === 'CATEGORY' ? ` for ${CATEGORY_LABEL[d.scopeValue as PackageCategory] ?? d.scopeValue} trips` : d.scope === 'LOCATION' ? ` in ${d.scopeValue || '…'}` : ` on package #${d.scopeValue || '…'}`;
  const how = d.code ? ` with code ${d.code.toUpperCase()}` : ', applied automatically';
  return `${value}${cap}${min}${scope}${how}.`;
}
