import { expect, it } from 'vitest';
import { guessLang } from './i18n';

const PHONE = 'Mozilla/5.0 (Linux; Android 15; Pixel 7) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36';
it.each([
  ['Vietnamese phone in Vietnam', ['vi-VN', 'en-US'], 'Asia/Ho_Chi_Minh', PHONE, 'vi'],
  ['English phone in Vietnam (Chrome still says Saigon)', ['en-US'], 'Asia/Saigon', PHONE, 'vi'],
  ['Vietnamese listed second, abroad', ['en-US', 'vi'], 'America/Chicago', PHONE, 'vi'],
  ['English phone abroad', ['en-US', 'en'], 'America/Chicago', PHONE, 'en'],
  ['another language abroad', ['fr-FR'], 'Europe/Paris', PHONE, 'en'],
  ['a CUBOT phone is not a robot', ['de-DE'], 'Europe/Berlin', 'Mozilla/5.0 (Linux; Android 12; CUBOT X30 Build/SP1A; wv) Chrome/143 Mobile', 'en'],
  ['Googlebot', ['en-US'], 'America/Los_Angeles', 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', 'vi'],
])('first visit: %s', (_, languages, zone, agent, lang) => expect(guessLang(languages, zone, agent)).toBe(lang));
