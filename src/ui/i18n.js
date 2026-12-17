let currentLang = 'en';
const dicts = {};

export async function loadTranslations() {
  const [en, cs] = await Promise.all([
    fetch('./data/i18n/en.json').then((r) => r.json()),
    fetch('./data/i18n/cs.json').then((r) => r.json())
  ]);
  dicts.en = en;
  dicts.cs = cs;
  currentLang = navigator.language && navigator.language.startsWith('cs') ? 'cs' : 'en';
}

export function setLang(lang) {
  if (dicts[lang]) currentLang = lang;
}

export function getLang() {
  return currentLang;
}

export function t(key) {
  return (dicts[currentLang] && dicts[currentLang][key]) || dicts.en?.[key] || key;
}
