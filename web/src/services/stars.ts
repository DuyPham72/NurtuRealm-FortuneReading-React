import { starEn } from '@laso/readings/glossary';
import { t } from './i18n';

/** A Tử Vi star name in English (Emperor, Sun, Y. Year Lord…). Apart from i18n.ts: the star glossary loads with the charts, not with the form. */
export const starName = (vi: string) => t(vi, starEn(vi));
