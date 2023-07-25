// Builds vCard 3.0 text from contact fields.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.VCardEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const FIELDS = ['family', 'given', 'org', 'title', 'phone', 'email', 'website', 'linkedin'];

  function escapeValue(value) {
    return String(value).trim()
      .replace(/\\/g, '\\\\')
      .replace(/\r\n|\r|\n/g, '\\n')
      .replace(/,/g, '\\,')
      .replace(/;/g, '\\;');
  }

  // shortcut: no 75-octet line folding; phone camera QR readers accept long lines. Fold if a strict importer rejects it.
  function buildVCard(input) {
    const card = {};
    FIELDS.forEach(key => { card[key] = typeof input[key] === 'string' ? input[key].trim() : ''; });
    if (!card.family && !card.given) throw new RangeError('이름 또는 성을 입력해 주세요.');
    // Korean names read family-name first with no space; Latin names read given-name first.
    const hangul = /[ㄱ-ㆎ가-힣]/.test(card.family + card.given);
    const fullName = hangul ? card.family + card.given : [card.given, card.family].filter(Boolean).join(' ');
    const lines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `N:${escapeValue(card.family)};${escapeValue(card.given)};;;`,
      `FN:${escapeValue(fullName)}`
    ];
    if (card.org) lines.push(`ORG:${escapeValue(card.org)}`);
    if (card.title) lines.push(`TITLE:${escapeValue(card.title)}`);
    if (card.phone) lines.push(`TEL;TYPE=CELL:${escapeValue(card.phone.replace(/[^\d+]/g, ''))}`);
    if (card.email) lines.push(`EMAIL;TYPE=INTERNET:${escapeValue(card.email)}`);
    if (card.website) lines.push(`URL:${escapeValue(card.website)}`);
    if (card.linkedin) lines.push(`URL;TYPE=LinkedIn:${escapeValue(card.linkedin)}`);
    lines.push('END:VCARD');
    return lines.join('\r\n') + '\r\n';
  }

  return { FIELDS, escapeValue, buildVCard };
});
