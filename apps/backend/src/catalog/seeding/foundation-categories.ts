import { CategoryDimension } from '../../generated/prisma/enums';

export interface FoundationCategory {
  dimension: CategoryDimension;
  name: string;
  slug: string;
}

export const FOUNDATION_CATEGORIES: readonly FoundationCategory[] = [
  { dimension: CategoryDimension.EMOTION, name: 'Calm', slug: 'calm' },
  {
    dimension: CategoryDimension.TIME_OF_DAY,
    name: 'Bedtime',
    slug: 'bedtime',
  },
  {
    dimension: CategoryDimension.CLASSIC_CHARACTER,
    name: 'Classic tales',
    slug: 'classic-tales',
  },
];
