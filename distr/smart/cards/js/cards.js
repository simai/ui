/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "e577837dd70a"
(module, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(module, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   calendarDayOffset: () => (/* binding */ calendarDayOffset),
/* harmony export */   formatDate: () => (/* binding */ formatDate),
/* harmony export */   knownTimeZone: () => (/* binding */ knownTimeZone),
/* harmony export */   msUntilNextDay: () => (/* binding */ msUntilNextDay),
/* harmony export */   timeZoneOffset: () => (/* binding */ timeZoneOffset),
/* harmony export */   toDate: () => (/* reexport safe */ _format_intl_js__WEBPACK_IMPORTED_MODULE_0__.toDate)
/* harmony export */ });
/* harmony import */ var _format_intl_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("15b4e93ff6ed");
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_format_intl_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_format_intl_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];
// Dates in the page's language: formatDate, the calendar day offset and the
// next midnight, with no top-level side effects (format-intl.js). The same
// functions as core/js/format.js and SF.format; relative days and times are
// format-relative.js, so a bundle that writes a date does not carry them.


const DAY_MS = 86400000;

function hasDateStyle(style) {
  return style === 'short' || style === 'medium' || style === 'long' || style === 'full';
}
/**
 * A date, a time or both in the locale.
 *
 *   formatDate(at)                          3 нояб. 2026 г.  /  Nov 3, 2026
 *   formatDate(at, {date: 'short'})         03.11.2026       /  11/3/26
 *   formatDate(at, {date: 'long'})          3 ноября 2026 г. /  November 3, 2026
 *   formatDate(at, {time: 'short'})         3 нояб. 2026 г., 14:05
 *   formatDate(at, {date: null, time: 'short'})   14:05   /  2:05 PM
 *
 * `date` and `time` are Intl styles (short, medium, long, full); `intl` gives
 * Intl.DateTimeFormat options outright, for a form the styles do not name (a
 * chart's tick, «14:05» with two-digit hours). `timeZone` (an IANA name,
 * Europe/Moscow) writes the moment on that zone's clock instead of the
 * reader's (owner decision C183 (3): a product that knows the person's zone).
 * Anything that is not a date is `gap`, '' by default. A marker after the year
 * («2026 г.», «2026 р.») is held to it by a no-break space, so it never starts
 * a line alone.
 */


function formatDate(value, {
  date = 'medium',
  time = null,
  intl = null,
  timeZone = '',
  gap = '',
  ...where
} = {}) {
  const moment = (0,_format_intl_js__WEBPACK_IMPORTED_MODULE_0__.toDate)(value);
  if (!moment) return gap;
  let options = intl;

  if (!options) {
    options = {};
    if (hasDateStyle(date)) options.dateStyle = date;
    if (hasDateStyle(time)) options.timeStyle = time;
    if (!options.dateStyle && !options.timeStyle) options.dateStyle = 'medium';
  }

  if (knownTimeZone(timeZone)) options = { ...options,
    timeZone
  }; // The year keeps its marker («2026 г.» never wraps before «г.»): format-intl.js.

  return (0,_format_intl_js__WEBPACK_IMPORTED_MODULE_0__.formatDateText)((0,_format_intl_js__WEBPACK_IMPORTED_MODULE_0__.intlFormatter)('DateTimeFormat', (0,_format_intl_js__WEBPACK_IMPORTED_MODULE_0__.formatLocale)(where), options), moment);
}
/**
 * Whether the platform knows an IANA time zone name (Europe/Moscow, UTC). An
 * empty or unknown name is the reader's own zone everywhere here.
 */

function knownTimeZone(timeZone) {
  const name = String(timeZone ?? '').trim();
  if (!name) return false;
  const root = typeof globalThis !== 'undefined' ? globalThis : {};
  if (!(root.__sfTimeZones instanceof Map)) root.__sfTimeZones = new Map();
  if (root.__sfTimeZones.has(name)) return root.__sfTimeZones.get(name);
  let known = true;

  try {
    new Intl.DateTimeFormat('en', {
      timeZone: name
    });
  } catch {
    known = false;
  }

  if (root.__sfTimeZones.size < 64) root.__sfTimeZones.set(name, known);
  return known;
} // The calendar date and the clock of a moment in a zone, as numbers: the
// reader's own when the zone is none.

function wallClock(moment, timeZone) {
  if (!knownTimeZone(timeZone)) {
    return {
      year: moment.getFullYear(),
      month: moment.getMonth(),
      day: moment.getDate(),
      hour: moment.getHours(),
      minute: moment.getMinutes(),
      second: moment.getSeconds()
    };
  }

  const parts = {};

  for (const part of (0,_format_intl_js__WEBPACK_IMPORTED_MODULE_0__.intlFormatter)('DateTimeFormat', 'en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric'
  }).formatToParts(moment)) {
    if (part.type !== 'literal') parts[part.type] = Number(part.value);
  }

  return {
    year: parts.year,
    month: parts.month - 1,
    day: parts.day,
    hour: parts.hour % 24,
    minute: parts.minute,
    second: parts.second
  };
}
/**
 * The zone's offset from UTC at a moment, in minutes (Moscow +180, New York
 * -300 in winter); the reader's own when the zone is none.
 */


function timeZoneOffset(value, {
  timeZone = ''
} = {}) {
  const moment = (0,_format_intl_js__WEBPACK_IMPORTED_MODULE_0__.toDate)(value);
  if (!moment) return Number.NaN;
  if (!knownTimeZone(timeZone)) return -moment.getTimezoneOffset();
  const clock = wallClock(moment, timeZone);
  const asUtc = Date.UTC(clock.year, clock.month, clock.day, clock.hour, clock.minute, clock.second);
  return Math.round((asUtc - Math.floor(moment.getTime() / 1000) * 1000) / 60000);
}
/**
 * Calendar days from `now` to the value in the reader's time zone (or
 * `timeZone`'s): 0 today, -1 yesterday, 1 tomorrow; NaN when the value is no
 * date. Counted on calendar dates, not 24-hour spans, so 23:59 yesterday is
 * -1 at 00:01 and a day of a clock change is still one day.
 */

function calendarDayOffset(value, {
  now = new Date(),
  timeZone = ''
} = {}) {
  const moment = (0,_format_intl_js__WEBPACK_IMPORTED_MODULE_0__.toDate)(value);
  const today = (0,_format_intl_js__WEBPACK_IMPORTED_MODULE_0__.toDate)(now);
  if (!moment || !today) return Number.NaN;
  const at = wallClock(moment, timeZone);
  const from = wallClock(today, timeZone);
  const day = Date.UTC(at.year, at.month, at.day);
  const base = Date.UTC(from.year, from.month, from.day);
  return Math.round((day - base) / DAY_MS);
}
/**
 * Milliseconds from `now` to the reader's next midnight, when every relative
 * day on the screen moves by one. A component that shows them sets a timer
 * for this long (plus a second's margin, so it wakes in the new day) and
 * draws them again; «сегодня» said yesterday is wrong by morning.
 */

function msUntilNextDay(now = new Date(), {
  timeZone = ''
} = {}) {
  const today = (0,_format_intl_js__WEBPACK_IMPORTED_MODULE_0__.toDate)(now) ?? new Date();

  if (!knownTimeZone(timeZone)) {
    const next = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    return next.getTime() - today.getTime();
  } // In a named zone: the time left on its clock until 24:00, corrected by a
  // change of its offset before then (a clock change at night).


  const clock = wallClock(today, timeZone);
  const left = DAY_MS - ((clock.hour * 60 + clock.minute) * 60 + clock.second) * 1000 - today.getMilliseconds();
  const shift = timeZoneOffset(today, {
    timeZone
  }) - timeZoneOffset(new Date(today.getTime() + left), {
    timeZone
  });
  return Math.max(1, left + shift * 60000);
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ "15b4e93ff6ed"
(module, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(module, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   formatDateText: () => (/* binding */ formatDateText),
/* harmony export */   formatLocale: () => (/* binding */ formatLocale),
/* harmony export */   intlFormatter: () => (/* binding */ intlFormatter),
/* harmony export */   toDate: () => (/* binding */ toDate)
/* harmony export */ });
/* harmony import */ var _page_language_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("43090d1c8307");
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_page_language_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_page_language_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];
/* harmony import */ var _page_language_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_page_language_js__WEBPACK_IMPORTED_MODULE_0__);
// The part every format module shares (core/js/format.js says what the
// helpers are): the locale a call formats in, a Date from what a host gives,
// and the Intl formatters, kept on a global every copy of these modules shares
// (bundles each carry their own module copy; page-language.js says why).
//
// No top-level side effects, here or in format-number.js, format-date.js,
// format-relative.js and format-file-size.js (ui-chart, 2026-11-05): a bundle
// that imports one function carries that function and what it calls, nothing
// else. The global is made on the first format, not on load, and SF.format is
// published by core's entry (index.js, publishFormat in format.js).

/** The locale a call formats in: the one it names, else its node's page language. */

function formatLocale({
  locale,
  node
} = {}) {
  return String(locale || '').trim() || (0,_page_language_js__WEBPACK_IMPORTED_MODULE_0__.pageLocale)(node);
}
/** A Date from a Date, a time in milliseconds or a date string; null when it is none. */

function toDate(value) {
  if (value === null || value === undefined || value === '') return null;
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(typeof value === 'string' && /^\d+$/u.test(value) ? Number(value) : value);
  return Number.isNaN(date.getTime()) ? null : date;
} // The formatters every copy shares, made on the first call.

function formatterCache() {
  const root = typeof globalThis !== 'undefined' ? globalThis : {};
  if (!root.__sfFormat) root.__sfFormat = {
    formatters: new Map()
  };
  return root.__sfFormat.formatters;
} // One formatter per kind, locale and options. An unknown locale falls back to
// the browser's, and options the platform refuses (an unknown unit or
// currency) to a plain number, so a typo in a page never throws at a reader.


function intlFormatter(kind, locale, options) {
  const key = `${kind}|${locale}|${JSON.stringify(options)}`;
  const cache = formatterCache();
  if (cache.has(key)) return cache.get(key);
  const Make = Intl[kind];
  let made;

  try {
    made = new Make(locale || undefined, options);
  } catch {
    try {
      made = new Make(undefined, options);
    } catch {
      made = new Make(locale || undefined, kind === 'NumberFormat' ? {
        maximumFractionDigits: 2
      } : {});
    }
  } // A page that formats in many locales does not grow the cache for ever.


  if (cache.size >= 256) cache.delete(cache.keys().next().value);
  cache.set(key, made);
  return made;
} // A date's year keeps the abbreviation that follows it (A4, group build 15):
// Russian, Ukrainian, Bulgarian, Belarusian, Kazakh, Lithuanian, Macedonian
// and Armenian write one after the year -- «19 нояб. 2026 г.», «2026 р.»,
// «2026 m.», «2026 թ.» -- and the platform joins it with an ordinary space, so
// a narrow cell or a wrapped line printed «2026» at the end of one line and
// «г.» alone at the start of the next. Only the space before an abbreviation
// (letters closed by a full stop: г., гг., m.) becomes a no-break space; a word
// such as English «at» or German «um», a comma, a slash or a time after the
// year is left as the platform writes it (DEV answer msg-e6758728).

/** A DateTimeFormat's text of a moment with the year's marker held to the year. */

function formatDateText(formatter, moment) {
  if (typeof formatter?.formatToParts !== 'function') return formatter.format(moment); // A module-level regular expression is a statement a bundler keeps (core-format test): made here.

  const gap = /^[\s\u00a0\u202f]+(?=\p{L}+\.)/u;
  let text = '';
  let afterYear = false;

  for (const part of formatter.formatToParts(moment)) {
    text += afterYear && part.type === 'literal' ? part.value.replace(gap, '\u00a0') : part.value;
    afterYear = part.type === 'year';
  }

  return text;
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ "f594fc8daa50"
(module, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(module, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SfCards: () => (/* binding */ SfCards)
/* harmony export */ });
/* harmony import */ var _core_js_smart_base__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("deb1a4d61565");
/* harmony import */ var _core_js_element_manifest__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("5b7d7695b41b");
/* harmony import */ var _core_js_format_date_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("e577837dd70a");
/* harmony import */ var _core_js_data_follow_mjs__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__("5a83de239957");
/* harmony import */ var _js_templates_default__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__("6c207fafc114");
/* harmony import */ var _js_cards_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__("fa779eeffdbf");
/* harmony import */ var _data_mjs__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__("ecd80479c6a8");
/* harmony import */ var _component_json__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__("705807582c6d");
/* harmony import */ var _lang_index_mjs__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__("da1beca7784a");
/* harmony import */ var _scss_index_scss__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__("f8bc06b8422b");
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_core_js_smart_base__WEBPACK_IMPORTED_MODULE_0__, _core_js_element_manifest__WEBPACK_IMPORTED_MODULE_1__, _core_js_format_date_js__WEBPACK_IMPORTED_MODULE_2__, _core_js_data_follow_mjs__WEBPACK_IMPORTED_MODULE_3__, _js_templates_default__WEBPACK_IMPORTED_MODULE_4__]);
([_core_js_smart_base__WEBPACK_IMPORTED_MODULE_0__, _core_js_element_manifest__WEBPACK_IMPORTED_MODULE_1__, _core_js_format_date_js__WEBPACK_IMPORTED_MODULE_2__, _core_js_data_follow_mjs__WEBPACK_IMPORTED_MODULE_3__, _js_templates_default__WEBPACK_IMPORTED_MODULE_4__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
/* harmony import */ var _core_js_smart_base__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_core_js_smart_base__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _core_js_element_manifest__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_core_js_element_manifest__WEBPACK_IMPORTED_MODULE_1__);
// sf-cards: a list of record cards for a site -- news, articles, products
// (owner decision 2026-12-15, q-c34272f9e5, «согласен»; Larena request
// msg-c5ee58c6 item 2; study ui-control control/research/2026-12-13-site-cards,
// live https://ui-doc.test/proto/site-cards/):
//
//   <sf-cards label="Новости" items='[{"id":"n1","title":"…","url":"/news/1","image":{"src":"/1.jpg"},"date":"2026-12-12","badge":"Новое"}]'></sf-cards>
//   <sf-cards data-sf-source="news"></sf-cards>   <!-- an sf.data source -->
//
// A thin element: it turns records into plain markup -- a list of .sf-card
// cards, a picture (.sf-figure) at one ratio, the title as the card's one
// link, the text, and the date beside the badge at the bottom -- and draws
// the list's three other states: loading (sf-skeleton in the card's shape),
// empty (sf-empty-state) and a failed first read. Everything it draws is a
// Framework part, so the markup a server prints (its first paint, standard
// simai.smart-component 1.3.8 §5.4) is the same DOM and works without script.
// The end of the list is sf-pagination appearance="more" after it (owner
// decision C167 (1)), on the same sf.data binding with data-sf-for.
//
// The three owner choices of the study: the whole card opens the record
// through one link on its title, stretched over the card (nested controls
// stand above it); the badge sits at the bottom beside the date; the default
// picture ratio is 16:9.








 // Only the words on screen ship in the bundle, English only (owner decision
// C282): Russian and every other language come from a language file.


const CardsElement = (0,_core_js_element_manifest__WEBPACK_IMPORTED_MODULE_1__.elementFromManifest)(_component_json__WEBPACK_IMPORTED_MODULE_7__, {
  base: (_core_js_smart_base__WEBPACK_IMPORTED_MODULE_0___default()),
  lang: _lang_index_mjs__WEBPACK_IMPORTED_MODULE_8__.files,
  source: 'ru'
});
const SIZES = new Set(['s', 'm', 'l']);

const own = (object, key) => Boolean(object) && Object.prototype.hasOwnProperty.call(object, key);

class SfCards extends CardsElement {
  static get observedAttributes() {
    return [...new Set([...(super.observedAttributes || []), 'items'])];
  }

  constructor() {
    super(); // The first read failed with nothing shown (loadFailed): {kind, text}.

    this._failure = null;
  } // items set as an attribute is read again on every change (the property
  // and the island win until the attribute changes after the first render).


  attributeChangedCallback(name, oldValue, newValue) {
    super.attributeChangedCallback?.(name, oldValue, newValue);
    if (name !== 'items' || oldValue === newValue) return;
    if (this._hasRendered && own(this.__sfManifestData, 'items')) delete this.__sfManifestData.items;
    this.tookCards();
    this.requestComponentUpdate('items');
  } // A server that printed the cards (the element's own markup, marked
  // data-sf-static) and gave no records -- no items attribute, no island, no
  // source -- has its printed records read back before the first render
  // replaces them: the drawn list is the printed one (no jump), and more
  // can be appended to it.


  connectedCallback() {
    if (this._printed === undefined) {
      const given = this.hasAttribute('items') || this.hasAttribute('data-sf-source') || own(this.__sfManifestData, 'items') || Boolean(this.querySelector(':scope > script[data-sf-settings]'));
      const printed = given ? [] : this.staticMarkup().flatMap(node => (0,_js_cards_js__WEBPACK_IMPORTED_MODULE_5__.printedRecords)(node));
      this._printed = printed.length ? printed : null;
    }

    super.connectedCallback();
  } // An sf.data source named by data-sf-source (core/js/data/follow.mjs): the
  // records reach the cards through setItems; the properties path stays.


  onConnected() {
    super.onConnected?.();
    (0,_core_js_data_follow_mjs__WEBPACK_IMPORTED_MODULE_3__.connectDeclared)(this);
  }

  onDataConnected(binding, context) {
    (0,_core_js_data_follow_mjs__WEBPACK_IMPORTED_MODULE_3__.followData)(this, binding, context, _data_mjs__WEBPACK_IMPORTED_MODULE_6__.cardsData);
  } // The cards, from the property or the island, else the items attribute.


  get cards() {
    const store = this.__sfManifestData;
    if (own(store, 'items')) return (0,_js_cards_js__WEBPACK_IMPORTED_MODULE_5__.cardsOf)(store.items);
    if (this.hasAttribute('items')) return (0,_js_cards_js__WEBPACK_IMPORTED_MODULE_5__.cardsOf)(this.getAttribute('items'));
    return this._printed ? (0,_js_cards_js__WEBPACK_IMPORTED_MODULE_5__.cardsOf)(this._printed) : [];
  }

  get cardSize() {
    const size = String(this.getAttribute('card-size') || '').toLowerCase();
    return SIZES.has(size) ? size : 'm';
  } // The card title's outline level, 2..6; 3 when the attribute says otherwise.


  get headingLevel() {
    const value = Number(this.getAttribute('heading-level'));
    return Number.isInteger(value) && value >= 2 && value <= 6 ? value : 3;
  }

  set headingLevel(value) {
    if (value === null || value === undefined || value === '') this.removeAttribute('heading-level');else this.setAttribute('heading-level', String(value));
  } // A list given (an empty one too) answers a read: its loading sign and its
  // failure go.


  tookCards() {
    this._failure = null;
    if (this.hasAttribute('loading')) this.removeAttribute('loading');
  }
  /** The whole list of records (the cards shape); answers a loading or a failed read. */


  setItems(first = []) {
    const items = Array.isArray(first) ? first : Array.isArray(first?.items) ? first.items : [];
    this.items = items;
    this.tookCards();
    this.requestComponentUpdate('items');
    return {
      outcome: 'applied'
    };
  }
  /** Records after the shown ones («Показать ещё»): a repeated id keeps its first card. */


  appendItems(first = []) {
    const items = Array.isArray(first) ? first : Array.isArray(first?.items) ? first.items : [];
    const shown = this.cards;
    const all = (0,_js_cards_js__WEBPACK_IMPORTED_MODULE_5__.appendCards)(shown, items); // Kept as the records were given: the shown ones as cards (their safe
    // form is a record of the shape too), the new ones as given.

    this.items = all.map(card => (0,_js_cards_js__WEBPACK_IMPORTED_MODULE_5__.recordOf)(card));
    this.tookCards();
    this.requestComponentUpdate('items');
    return {
      outcome: 'applied',
      added: all.length - shown.length
    };
  }
  /**
   * The cards could not be loaded and show nothing: in place of the empty
   * state -- which says there is nothing -- a failure, as sf-list and
   * sf-gallery show it (C120 (3), (5)). kind error: «Повторить» asks again
   * (retry); no-access: forbidden; refused: the host's sentence alone.
   * Records given take it away.
   */


  loadFailed(first = {}, second = undefined) {
    const params = typeof first === 'string' ? {
      kind: first,
      text: second
    } : first ?? {};
    const kind = ['error', 'no-access', 'refused'].includes(params.kind) ? params.kind : 'error';
    const text = typeof params.text === 'string' && params.text.trim() ? params.text.trim() : '';
    this._failure = {
      kind,
      text
    };
    if (this.hasAttribute('loading')) this.removeAttribute('loading');
    this.requestComponentUpdate('failure');
    return {
      outcome: 'applied'
    };
  } // A card's own button (an action without url): action {id, record}; a
  // link action is the browser's. The press never reaches the card's link.


  onCardAction(event, card, action) {
    event.stopPropagation();
    if (action.url) return;
    this.sfEmit('action', {
      id: action.id,
      record: card.id
    });
  } // «Повторить» of the failure state: retry, cancellable; the cards show
  // their loading sign until the host answers with records or load-failed.


  onStateAction(event) {
    event.stopPropagation();
    if (event.detail?.id !== 'retry' || !this._failure) return;
    if (!this.sfEmit('retry', {})) return;
    this._failure = null;
    this.setAttribute('loading', '');
    this.requestComponentUpdate('failure');
  } // A calendar day is written on its own day in every zone (UTC); a moment
  // on the reader's clock. Long form, in the page's language: «12 декабря
  // 2026 г.», «December 12, 2026».


  formatCardDate(shown) {
    return (0,_core_js_format_date_js__WEBPACK_IMPORTED_MODULE_2__.formatDate)(shown.datetime, {
      date: 'long',
      timeZone: shown.day ? 'UTC' : '',
      node: this
    });
  }

  failureContext() {
    const failure = this._failure;
    if (!failure || this.hasAttribute('loading')) return null;
    return {
      kind: failure.kind === 'no-access' ? 'no-access' : 'error',
      heading: '',
      text: failure.text,
      // An error offers sf-empty-state's own «Повторить»; no access and the
      // host's sentence offer nothing to press.
      actions: failure.kind === 'error' ? undefined : []
    };
  }

  templateContext() {
    const loading = this.hasAttribute('loading');
    const cards = loading ? [] : this.cards;
    const failure = cards.length ? null : this.failureContext();
    const layout = this.getAttribute('layout') === 'list' ? 'list' : 'grid';
    this.sfHostState('data-empty', !loading && !failure && !cards.length);
    return this.createTemplateContext({ ...this.getPropsContext(),
      component: this,
      layout,
      cardSize: this.cardSize,
      ratio: (0,_js_cards_js__WEBPACK_IMPORTED_MODULE_5__.ratioOf)(this.getAttribute('ratio')),
      headingLevel: this.headingLevel,
      label: this.getAttribute('label') || '',
      emptyHeading: this.getAttribute('empty-heading') || '',
      emptyText: this.getAttribute('empty-text') || '',
      emptyIcon: this.getAttribute('empty-icon') || '',
      cards,
      loading,
      failure,
      dateOf: _js_cards_js__WEBPACK_IMPORTED_MODULE_5__.dateOf,
      formatDate: shown => this.formatCardDate(shown),
      words: {
        loading: this.sfWord('loading-text')
      },
      rootClass: this.getRootClass()
    });
  }

  template() {
    return (0,_js_templates_default__WEBPACK_IMPORTED_MODULE_4__.renderCardsTemplate)(this.templateContext());
  }

}

SfCards.define('sf-cards');

__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ "fa779eeffdbf"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BADGE_SCHEMES: () => (/* binding */ BADGE_SCHEMES),
/* harmony export */   BADGE_STATUSES: () => (/* binding */ BADGE_STATUSES),
/* harmony export */   DEFAULT_BADGE_SCHEME: () => (/* binding */ DEFAULT_BADGE_SCHEME),
/* harmony export */   DEFAULT_RATIO: () => (/* binding */ DEFAULT_RATIO),
/* harmony export */   LOADING_CARDS: () => (/* binding */ LOADING_CARDS),
/* harmony export */   MAX_ACTIONS: () => (/* binding */ MAX_ACTIONS),
/* harmony export */   RATIOS: () => (/* binding */ RATIOS),
/* harmony export */   appendCards: () => (/* binding */ appendCards),
/* harmony export */   cardOf: () => (/* binding */ cardOf),
/* harmony export */   cardsOf: () => (/* binding */ cardsOf),
/* harmony export */   dateOf: () => (/* binding */ dateOf),
/* harmony export */   pictureBox: () => (/* binding */ pictureBox),
/* harmony export */   printedRecords: () => (/* binding */ printedRecords),
/* harmony export */   ratioClass: () => (/* binding */ ratioClass),
/* harmony export */   ratioOf: () => (/* binding */ ratioOf),
/* harmony export */   recordOf: () => (/* binding */ recordOf),
/* harmony export */   safeAddress: () => (/* binding */ safeAddress),
/* harmony export */   safeImage: () => (/* binding */ safeImage)
/* harmony export */ });
// sf-cards' pure part: the records it is given, made safe and in one shape,
// and the few decisions the template reads (owner decision 2026-12-15,
// q-c34272f9e5; study ui-control control/research/2026-12-13-site-cards).
// No DOM: Node tests run it.
//
// A record is the `cards` shape of composition-blocks.v1 (data.shapes.cards):
//   {id, title, text, url, image: {src, alt}, date, badge}
// read leniently, because a page writes it by hand: image may be a plain
// address, badge may be {text, scheme}, and image may carry width and height.
// A record without a title is not a card and is left out.
// The image ratios of one list (owner decision C188 (6)); the figure's own
// classes draw them (component.figure). auto: no ratio class, each picture
// its own shape.
const RATIOS = Object.freeze(['1/1', '4/3', '3/2', '16/9', '21/9', 'auto']);
const DEFAULT_RATIO = '16/9'; // The badge colours a record may name: sf-badge's schemes, or a status word
// of the shared vocabulary (sf-badge's status axis). Anything else is the
// default scheme, as on the study's page.

const BADGE_SCHEMES = Object.freeze(['neutral', 'primary', 'secondary', 'tertiary', 'on-surface']);
const BADGE_STATUSES = Object.freeze(['info', 'success', 'warning', 'error']);
const DEFAULT_BADGE_SCHEME = 'secondary'; // The most actions a card carries (C188 (1): one row, the main one first).

const MAX_ACTIONS = 3; // How many cards the loading state draws: one row of the grid at a desktop
// and a short list on a phone. A page that knows its page size prints its
// own skeleton (the first-paint skeleton of its example).

const LOADING_CARDS = 3; // The picture's reserved box before it loads, by ratio: width and height
// attributes whose proportion is the frame's, so a browser without the
// ratio class (no sheet yet) still keeps the box.

const BOX = Object.freeze({
  '1/1': [400, 400],
  '4/3': [400, 300],
  '3/2': [420, 280],
  '16/9': [400, 225],
  '21/9': [420, 180]
});

const text = value => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return '';
};
/**
 * An address a card may link to or show: http(s), mailto, tel, or a relative
 * reference without a scheme that does not start with // . Anything else --
 * javascript:, data:, a protocol-relative address -- is no address ('').
 */


function safeAddress(value) {
  const address = text(value);
  if (!address || [...address].some(char => char.charCodeAt(0) <= 0x20 || char === '\\')) return '';
  if (address.startsWith('//')) return '';
  const scheme = /^([a-z][a-z0-9+.-]*):/iu.exec(address);
  if (!scheme) return address;
  return ['http', 'https', 'mailto', 'tel'].includes(scheme[1].toLowerCase()) ? address : '';
}
/** The ratio setting as one of RATIOS (16/9 for anything else); 16:9 and 16x9 are read too. */

function ratioOf(value) {
  const given = text(value).replace(/[:x]/u, '/');
  return RATIOS.includes(given) ? given : DEFAULT_RATIO;
}
/** The figure's ratio class (sf-figure--ratio-16x9), '' for auto. */

function ratioClass(ratio) {
  const shown = ratioOf(ratio);
  return shown === 'auto' ? '' : `sf-figure--ratio-${shown.replace('/', 'x')}`;
}
/** The width and height attributes of a picture in that ratio; its own when it gives them. */

function pictureBox(image, ratio) {
  const width = Number(image?.width);
  const height = Number(image?.height);
  if (Number.isFinite(width) && width > 0 && Number.isFinite(height) && height > 0) return {
    width: Math.round(width),
    height: Math.round(height)
  };
  const box = BOX[ratioOf(ratio)];
  return box ? {
    width: box[0],
    height: box[1]
  } : null;
}
/**
 * A picture's address: what safeAddress allows, and a data:image/ address
 * (an <img> runs no script, so an inline SVG or PNG is safe to show).
 */

function safeImage(value) {
  const address = text(value);
  if (/^data:image\//iu.test(address) && ![...address].some(char => char.charCodeAt(0) < 0x20)) return address;
  return safeAddress(address);
}

function imageOf(value) {
  if (!value) return null;

  if (typeof value === 'string') {
    const src = safeImage(value);
    return src ? {
      src,
      alt: ''
    } : null;
  }

  if (typeof value !== 'object') return null;
  const src = safeImage(value.src ?? value.url);
  if (!src) return null;
  const image = {
    src,
    alt: text(value.alt)
  };

  if (Number(value.width) > 0 && Number(value.height) > 0) {
    image.width = Number(value.width);
    image.height = Number(value.height);
  }

  return image;
}

function badgeOf(value) {
  if (!value) return null;
  const said = typeof value === 'object' ? text(value.text ?? value.label) : text(value);
  if (!said) return null;
  const colour = typeof value === 'object' ? text(value.scheme ?? value.status) : '';
  if (BADGE_STATUSES.includes(colour)) return {
    text: said,
    scheme: DEFAULT_BADGE_SCHEME,
    status: colour
  };
  return {
    text: said,
    scheme: BADGE_SCHEMES.includes(colour) ? colour : DEFAULT_BADGE_SCHEME,
    status: ''
  };
} // A card's own controls (C188 (1), the .sf-actions row at its foot): each
// {id, text, url?, icon?}; with url a link, without it a button that sends
// the cards' action event. They stand above the card's stretched link.


function actionsOf(value) {
  if (!Array.isArray(value)) return [];
  const out = [];

  for (const action of value) {
    if (!action || typeof action !== 'object') continue;
    const id = text(action.id);
    const said = text(action.text ?? action.label);
    if (!id || !said) continue;
    out.push({
      id,
      text: said,
      url: safeAddress(action.url ?? action.href),
      icon: text(action.icon)
    });
    if (out.length === MAX_ACTIONS) break;
  }

  return out;
}
/**
 * One record as a card: {id, title, text, url, image, date, badge, actions}, every
 * part safe and present ('' or null when the record has none); null when
 * the record has no title.
 */


function cardOf(record, index = 0) {
  if (!record || typeof record !== 'object') return null;
  const title = text(record.title);
  if (!title) return null;
  const id = text(record.id) || `card-${index + 1}`;
  return {
    id,
    title,
    text: text(record.text),
    url: safeAddress(record.url),
    image: imageOf(record.image),
    date: text(record.date),
    badge: badgeOf(record.badge),
    actions: actionsOf(record.actions)
  };
}
/** The records as cards, in order; a JSON string is read; an id repeated keeps its first card. */

function cardsOf(value) {
  let list = value;

  if (typeof list === 'string') {
    try {
      list = JSON.parse(list);
    } catch {
      list = [];
    }
  }

  if (list && !Array.isArray(list) && typeof list === 'object' && Array.isArray(list.items)) list = list.items;
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  list.forEach((record, index) => {
    const card = cardOf(record, index);
    if (!card || seen.has(card.id)) return;
    seen.add(card.id);
    out.push(card);
  });
  return out;
}
/** Records added after the shown ones: those whose id is new, in order. */

function appendCards(shown, more) {
  const known = new Set(shown.map(card => card.id));
  return [...shown, ...cardsOf(more).filter(card => !known.has(card.id))];
} // A calendar day alone (2026-12-12): written on its own day in every time
// zone. A moment with a time is the reader's clock.

const DAY = /^\d{4}-\d{2}-\d{2}$/u;
/**
 * What the card's date line shows: {datetime, day} for a date the platform
 * reads (datetime for the <time> element; day true for a calendar day,
 * which is written in UTC so it never moves a day), or {text} for a date
 * it cannot read, shown as given.
 */

function dateOf(value) {
  const given = text(value);
  if (!given) return null;
  const moment = new Date(given);
  if (Number.isNaN(moment.getTime())) return {
    text: given
  };
  return {
    datetime: given,
    day: DAY.test(given)
  };
}
/** A card as a record of the cards shape again (what appendItems keeps). */

function recordOf(card) {
  const record = {
    id: card.id,
    title: card.title
  };
  if (card.text) record.text = card.text;
  if (card.url) record.url = card.url;
  if (card.image) record.image = { ...card.image
  };
  if (card.date) record.date = card.date;
  if (card.badge) record.badge = card.badge.status ? {
    text: card.badge.text,
    status: card.badge.status
  } : {
    text: card.badge.text,
    scheme: card.badge.scheme
  };
  if (card.actions?.length) record.actions = card.actions.map(action => ({ ...action
  }));
  return record;
}
/**
 * The records of cards a server printed in the element's own markup (its
 * first paint, data-sf-static): read back when the page gave the element no
 * records, so the drawn list is the printed one and more can be appended to
 * it. `root` is the printed node (or anything with querySelectorAll).
 */

function printedRecords(root) {
  const items = typeof root?.querySelectorAll === 'function' ? [...root.querySelectorAll('li[data-sf-record]')] : [];
  return items.map(item => {
    const one = selector => item.querySelector(selector);

    const link = one('.sf-cards-link');
    const title = one('.sf-cards-title');
    const record = {
      id: item.getAttribute('data-sf-record'),
      title: (title?.textContent ?? '').trim()
    };
    if (link?.getAttribute('href')) record.url = link.getAttribute('href');
    const said = one('.sf-cards-text');
    if (said) record.text = said.textContent.trim();
    const image = one('.sf-cards-figure img');

    if (image?.getAttribute('src')) {
      record.image = {
        src: image.getAttribute('src'),
        alt: image.getAttribute('alt') ?? ''
      };
    }

    const date = one('.sf-cards-date');
    if (date) record.date = date.getAttribute('datetime') || date.textContent.trim();
    const badge = one('.sf-cards-badge');

    if (badge?.getAttribute('text')) {
      record.badge = badge.getAttribute('status') ? {
        text: badge.getAttribute('text'),
        status: badge.getAttribute('status')
      } : {
        text: badge.getAttribute('text'),
        scheme: badge.getAttribute('scheme') || DEFAULT_BADGE_SCHEME
      };
    }

    const actions = [...item.querySelectorAll('.sf-cards-action')].map(action => ({
      // The host's data-action is moved to the control it draws (smart base).
      id: action.getAttribute('data-action') ?? action.querySelector('[data-action]')?.getAttribute('data-action') ?? '',
      text: action.getAttribute('text') ?? '',
      url: action.getAttribute('href') ?? '',
      icon: action.getAttribute('icon') ?? ''
    }));
    if (actions.length) record.actions = actions;
    return record;
  }).filter(record => record.id && record.title);
}

/***/ },

/***/ "6c207fafc114"
(module, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(module, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   renderCardsTemplate: () => (/* binding */ renderCardsTemplate)
/* harmony export */ });
/* harmony import */ var lit__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("2a080a730149");
/* harmony import */ var lit_static_html_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("ee5035470810");
/* harmony import */ var _cards_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("fa779eeffdbf");
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([lit__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
lit__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];
/* harmony import */ var lit__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(lit__WEBPACK_IMPORTED_MODULE_0__);


 // sf-cards' markup (scss/ draws it): a list of cards, the same DOM a server
// prints (standard simai.smart-component 1.3.8 §5.4), so the first paint and
// the drawn list are one picture.
//
//   <ul class="sf-cards sf-cards--grid sf-cards--size-m" role="list">
//     <li class="sf-cards-item">
//       <article class="sf-card sf-cards-card">
//         <figure class="sf-figure sf-figure--ratio-16x9 sf-cards-figure">…<img alt=""></figure>
//         <h3 class="sf-cards-title"><a class="sf-cards-link" href="…">Title</a></h3>
//         <p class="sf-cards-text">…</p>
//         <p class="sf-cards-meta"><time datetime="…">…</time><sf-badge …></sf-badge></p>
//       </article>
//     </li>
//   </ul>
//
// One link per card, on its title (owner choice 2026-12-15, study question
// 2): the link's ::after is stretched over the card by the sheet, so a press
// anywhere on the card opens the record, a screen reader reads the title as
// the link's name, and Tab stops once per card. The badge stands at the
// bottom beside the date (choice 3). The picture is decorative (alt "" unless
// the record gives one) and first, so it reaches the card's top edge (C188 (2)).
// role="list" keeps the list a list where list-style none takes the role away
// (Safari).

const classes = (...names) => names.filter(Boolean).join(' ');

function figure(context, image) {
  const box = (0,_cards_js__WEBPACK_IMPORTED_MODULE_2__.pictureBox)(image, context.ratio);
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<figure class=${classes('sf-figure', (0,_cards_js__WEBPACK_IMPORTED_MODULE_2__.ratioClass)(context.ratio), 'sf-cards-figure')}><div class="sf-figure-media"><img
    src=${image.src} alt=${image.alt ?? ''} width=${box ? String(box.width) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing} height=${box ? String(box.height) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
    loading="lazy" decoding="async"></div></figure>`;
}

function date(context, card) {
  const shown = context.dateOf(card.date);
  if (!shown) return lit__WEBPACK_IMPORTED_MODULE_0__.nothing;
  if (!shown.datetime) return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-cards-date">${shown.text}</span>`;
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<time class="sf-cards-date" datetime=${shown.datetime}>${context.formatDate(shown)}</time>`;
}

function card(context, item) {
  const heading = (0,lit_static_html_js__WEBPACK_IMPORTED_MODULE_1__.unsafeStatic)(`h${context.headingLevel}`);
  const title = item.url ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<a class="sf-cards-link" href=${item.url}>${item.title}</a>` : item.title;
  const meta = item.date || item.badge ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<p class="sf-cards-meta">${date(context, item)}${item.badge ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-badge class="sf-cards-badge" text=${item.badge.text} appearance="tonal" scheme=${item.badge.scheme} status=${item.badge.status || lit__WEBPACK_IMPORTED_MODULE_0__.nothing} size="1/2"></sf-badge>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}</p>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing; // The card's own controls, the .sf-actions row at its foot (C188 (1)):
  // sf-button 1/2 outline (C188 (4)), the main one first in the primary
  // colour, the others on-surface; a link opens its own
  // address, a button sends the cards' action event. They stand above the
  // stretched title link (the sheet lifts them), so a press on one is its own;
  // the row's free area lets the press through to the link (desk return R1).

  const actions = item.actions?.length ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<div class="sf-actions sf-cards-actions">${item.actions.map((action, index) => (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button class="sf-cards-action" size="1/2"
        appearance="outline" scheme=${index === 0 ? 'primary' : 'on-surface'} text=${action.text}
        icon=${action.icon || lit__WEBPACK_IMPORTED_MODULE_0__.nothing} href=${action.url || lit__WEBPACK_IMPORTED_MODULE_0__.nothing} data-action=${action.id}
        @click=${event => context.component.onCardAction(event, item, action)}></sf-button>`)}</div>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing;
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<li class="sf-cards-item" data-sf-record=${item.id}><article class=${classes('sf-card', 'sf-cards-card', item.url ? 'sf-cards-card--link' : '')}>${item.image ? figure(context, item.image) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}${(0,lit_static_html_js__WEBPACK_IMPORTED_MODULE_1__.html)`<${heading} class="sf-cards-title">${title}</${heading}>`}${item.text ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<p class="sf-cards-text">${item.text}</p>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}${meta}${actions}</article></li>`;
} // The loading card has the card's parts in their places (C130, C454): the
// picture's frame at the list's ratio, the title's line, two lines of text
// and the date's line, each a placeholder of its own size.


function placeholder(context) {
  const ratio = (0,_cards_js__WEBPACK_IMPORTED_MODULE_2__.ratioClass)(context.ratio);
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<li class="sf-cards-item" aria-hidden="true"><div class="sf-card sf-cards-card sf-cards-card--loading">${ratio ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<figure class="sf-figure ${ratio} sf-cards-figure"><div class="sf-figure-media"><sf-skeleton class="sf-cards-placeholder-media" kind="rounded" width="100%" height="100%"></sf-skeleton></div></figure>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}<sf-skeleton class="sf-cards-placeholder-title" kind="text" width="80%"></sf-skeleton><sf-skeleton
    class="sf-cards-placeholder-text" kind="text" count="2" width="100%, 60%"></sf-skeleton><sf-skeleton
    class="sf-cards-placeholder-meta" kind="text" size="1/2" width="40%"></sf-skeleton></div></li>`;
}

function list(context, body, busy = false) {
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<ul class=${classes('sf-cards', `sf-cards--${context.layout}`, `sf-cards--size-${context.cardSize}`, context.rootClass)} role="list"
    aria-label=${context.label || lit__WEBPACK_IMPORTED_MODULE_0__.nothing} aria-busy=${busy ? 'true' : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}>${body}</ul>`;
}

function renderCardsTemplate(context) {
  const {
    component
  } = context;

  if (context.loading) {
    return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`${list(context, Array.from({
      length: _cards_js__WEBPACK_IMPORTED_MODULE_2__.LOADING_CARDS
    }, () => placeholder(context)), true)}<span class="sf-cards-status sr-only" role="status">${context.words.loading}</span>`;
  } // The first read failed with nothing shown (an sf.data source, or the
  // host's load-failed): sf-empty-state's error, no access or the host's
  // sentence, as sf-list and sf-gallery say it (C120 (3), (5)).


  if (context.failure) {
    return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<div class=${classes('sf-cards-empty', 'sf-cards-failure', context.rootClass)}><sf-empty-state kind=${context.failure.kind}
      heading-level=${String(context.headingLevel)} heading=${context.failure.heading || lit__WEBPACK_IMPORTED_MODULE_0__.nothing} text=${context.failure.text || lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
      .actions=${context.failure.actions}
      @sf-empty-state-action=${event => component.onStateAction(event)}></sf-empty-state></div>`;
  }

  if (!context.cards.length) {
    return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<div class=${classes('sf-cards-empty', context.rootClass)}><sf-empty-state kind="no-data" heading-level=${String(context.headingLevel)}
      icon=${context.emptyIcon || lit__WEBPACK_IMPORTED_MODULE_0__.nothing} heading=${context.emptyHeading || lit__WEBPACK_IMPORTED_MODULE_0__.nothing} text=${context.emptyText || lit__WEBPACK_IMPORTED_MODULE_0__.nothing}></sf-empty-state></div>`;
  }

  return list(context, context.cards.map(item => card(context, item)));
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ "f8bc06b8422b"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
// extracted by mini-css-extract-plugin


/***/ },

/***/ "5b7d7695b41b"
(module) {

module.exports = (globalThis.SF && globalThis.SF.runtimeModule ? globalThis.SF.runtimeModule("element-manifest", 1) : new Promise((resolve, reject) => globalThis.addEventListener("sf-runtime-ready", () => globalThis.SF.runtimeModule("element-manifest", 1).then(resolve, reject), { once: true })));

/***/ },

/***/ "2a080a730149"
(module) {

module.exports = (globalThis.SF && globalThis.SF.runtimeModule ? globalThis.SF.runtimeModule("lit", 1) : new Promise((resolve, reject) => globalThis.addEventListener("sf-runtime-ready", () => globalThis.SF.runtimeModule("lit", 1).then(resolve, reject), { once: true })));

/***/ },

/***/ "43090d1c8307"
(module) {

module.exports = (globalThis.SF && globalThis.SF.runtimeModule ? globalThis.SF.runtimeModule("page-language", 1) : new Promise((resolve, reject) => globalThis.addEventListener("sf-runtime-ready", () => globalThis.SF.runtimeModule("page-language", 1).then(resolve, reject), { once: true })));

/***/ },

/***/ "deb1a4d61565"
(module) {

module.exports = (globalThis.SF && globalThis.SF.runtimeModule ? globalThis.SF.runtimeModule("smart-base", 1) : new Promise((resolve, reject) => globalThis.addEventListener("sf-runtime-ready", () => globalThis.SF.runtimeModule("smart-base", 1).then(resolve, reject), { once: true })));

/***/ },

/***/ "f550d360fd36"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   _$LH: () => (/* binding */ j),
/* harmony export */   html: () => (/* binding */ b),
/* harmony export */   mathml: () => (/* binding */ T),
/* harmony export */   noChange: () => (/* binding */ E),
/* harmony export */   nothing: () => (/* binding */ A),
/* harmony export */   render: () => (/* binding */ D),
/* harmony export */   svg: () => (/* binding */ w)
/* harmony export */ });
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const t=globalThis,i=t=>t,s=t.trustedTypes,e=s?s.createPolicy("lit-html",{createHTML:t=>t}):void 0,h="$lit$",o=`lit$${Math.random().toFixed(9).slice(2)}$`,n="?"+o,r=`<${n}>`,l=document,c=()=>l.createComment(""),a=t=>null===t||"object"!=typeof t&&"function"!=typeof t,u=Array.isArray,d=t=>u(t)||"function"==typeof t?.[Symbol.iterator],f="[ \t\n\f\r]",v=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,_=/-->/g,m=/>/g,p=RegExp(`>|${f}(?:([^\\s"'>=/]+)(${f}*=${f}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),g=/'/g,$=/"/g,y=/^(?:script|style|textarea|title)$/i,x=t=>(i,...s)=>({_$litType$:t,strings:i,values:s}),b=x(1),w=x(2),T=x(3),E=Symbol.for("lit-noChange"),A=Symbol.for("lit-nothing"),C=new WeakMap,P=l.createTreeWalker(l,129);function V(t,i){if(!u(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==e?e.createHTML(i):i}const N=(t,i)=>{const s=t.length-1,e=[];let n,l=2===i?"<svg>":3===i?"<math>":"",c=v;for(let i=0;i<s;i++){const s=t[i];let a,u,d=-1,f=0;for(;f<s.length&&(c.lastIndex=f,u=c.exec(s),null!==u);)f=c.lastIndex,c===v?"!--"===u[1]?c=_:void 0!==u[1]?c=m:void 0!==u[2]?(y.test(u[2])&&(n=RegExp("</"+u[2],"g")),c=p):void 0!==u[3]&&(c=p):c===p?">"===u[0]?(c=n??v,d=-1):void 0===u[1]?d=-2:(d=c.lastIndex-u[2].length,a=u[1],c=void 0===u[3]?p:'"'===u[3]?$:g):c===$||c===g?c=p:c===_||c===m?c=v:(c=p,n=void 0);const x=c===p&&t[i+1].startsWith("/>")?" ":"";l+=c===v?s+r:d>=0?(e.push(a),s.slice(0,d)+h+s.slice(d)+o+x):s+o+(-2===d?i:x)}return[V(t,l+(t[s]||"<?>")+(2===i?"</svg>":3===i?"</math>":"")),e]};class S{constructor({strings:t,_$litType$:i},e){let r;this.parts=[];let l=0,a=0;const u=t.length-1,d=this.parts,[f,v]=N(t,i);if(this.el=S.createElement(f,e),P.currentNode=this.el.content,2===i||3===i){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes)}for(;null!==(r=P.nextNode())&&d.length<u;){if(1===r.nodeType){if(r.hasAttributes())for(const t of r.getAttributeNames())if(t.endsWith(h)){const i=v[a++],s=r.getAttribute(t).split(o),e=/([.?@])?(.*)/.exec(i);d.push({type:1,index:l,name:e[2],strings:s,ctor:"."===e[1]?I:"?"===e[1]?L:"@"===e[1]?z:H}),r.removeAttribute(t)}else t.startsWith(o)&&(d.push({type:6,index:l}),r.removeAttribute(t));if(y.test(r.tagName)){const t=r.textContent.split(o),i=t.length-1;if(i>0){r.textContent=s?s.emptyScript:"";for(let s=0;s<i;s++)r.append(t[s],c()),P.nextNode(),d.push({type:2,index:++l});r.append(t[i],c())}}}else if(8===r.nodeType)if(r.data===n)d.push({type:2,index:l});else{let t=-1;for(;-1!==(t=r.data.indexOf(o,t+1));)d.push({type:7,index:l}),t+=o.length-1}l++}}static createElement(t,i){const s=l.createElement("template");return s.innerHTML=t,s}}function M(t,i,s=t,e){if(i===E)return i;let h=void 0!==e?s._$Co?.[e]:s._$Cl;const o=a(i)?void 0:i._$litDirective$;return h?.constructor!==o&&(h?._$AO?.(!1),void 0===o?h=void 0:(h=new o(t),h._$AT(t,s,e)),void 0!==e?(s._$Co??=[])[e]=h:s._$Cl=h),void 0!==h&&(i=M(t,h._$AS(t,i.values),h,e)),i}class R{constructor(t,i){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=i}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:i},parts:s}=this._$AD,e=(t?.creationScope??l).importNode(i,!0);P.currentNode=e;let h=P.nextNode(),o=0,n=0,r=s[0];for(;void 0!==r;){if(o===r.index){let i;2===r.type?i=new k(h,h.nextSibling,this,t):1===r.type?i=new r.ctor(h,r.name,r.strings,this,t):6===r.type&&(i=new Z(h,this,t)),this._$AV.push(i),r=s[++n]}o!==r?.index&&(h=P.nextNode(),o++)}return P.currentNode=l,e}p(t){let i=0;for(const s of this._$AV)void 0!==s&&(void 0!==s.strings?(s._$AI(t,s,i),i+=s.strings.length-2):s._$AI(t[i])),i++}}class k{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,i,s,e){this.type=2,this._$AH=A,this._$AN=void 0,this._$AA=t,this._$AB=i,this._$AM=s,this.options=e,this._$Cv=e?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const i=this._$AM;return void 0!==i&&11===t?.nodeType&&(t=i.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,i=this){t=M(this,t,i),a(t)?t===A||null==t||""===t?(this._$AH!==A&&this._$AR(),this._$AH=A):t!==this._$AH&&t!==E&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):d(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==A&&a(this._$AH)?this._$AA.nextSibling.data=t:this.T(l.createTextNode(t)),this._$AH=t}$(t){const{values:i,_$litType$:s}=t,e="number"==typeof s?this._$AC(t):(void 0===s.el&&(s.el=S.createElement(V(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===e)this._$AH.p(i);else{const t=new R(e,this),s=t.u(this.options);t.p(i),this.T(s),this._$AH=t}}_$AC(t){let i=C.get(t.strings);return void 0===i&&C.set(t.strings,i=new S(t)),i}k(t){u(this._$AH)||(this._$AH=[],this._$AR());const i=this._$AH;let s,e=0;for(const h of t)e===i.length?i.push(s=new k(this.O(c()),this.O(c()),this,this.options)):s=i[e],s._$AI(h),e++;e<i.length&&(this._$AR(s&&s._$AB.nextSibling,e),i.length=e)}_$AR(t=this._$AA.nextSibling,s){for(this._$AP?.(!1,!0,s);t!==this._$AB;){const s=i(t).nextSibling;i(t).remove(),t=s}}setConnected(t){void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t))}}class H{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,i,s,e,h){this.type=1,this._$AH=A,this._$AN=void 0,this.element=t,this.name=i,this._$AM=e,this.options=h,s.length>2||""!==s[0]||""!==s[1]?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=A}_$AI(t,i=this,s,e){const h=this.strings;let o=!1;if(void 0===h)t=M(this,t,i,0),o=!a(t)||t!==this._$AH&&t!==E,o&&(this._$AH=t);else{const e=t;let n,r;for(t=h[0],n=0;n<h.length-1;n++)r=M(this,e[s+n],i,n),r===E&&(r=this._$AH[n]),o||=!a(r)||r!==this._$AH[n],r===A?t=A:t!==A&&(t+=(r??"")+h[n+1]),this._$AH[n]=r}o&&!e&&this.j(t)}j(t){t===A?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class I extends H{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===A?void 0:t}}class L extends H{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==A)}}class z extends H{constructor(t,i,s,e,h){super(t,i,s,e,h),this.type=5}_$AI(t,i=this){if((t=M(this,t,i,0)??A)===E)return;const s=this._$AH,e=t===A&&s!==A||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,h=t!==A&&(s===A||e);e&&this.element.removeEventListener(this.name,this,s),h&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class Z{constructor(t,i,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=i,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){M(this,t)}}const j={M:h,P:o,A:n,C:1,L:N,R,D:d,V:M,I:k,H,N:L,U:z,B:I,F:Z},B=t.litHtmlPolyfillSupport;B?.(S,k),(t.litHtmlVersions??=[]).push("3.3.3");const D=(t,i,s)=>{const e=s?.renderBefore??i;let h=e._$litPart$;if(void 0===h){const t=s?.renderBefore??null;e._$litPart$=h=new k(i.insertBefore(c(),t),t,void 0,s??{})}return h._$AI(t),h};
//# sourceMappingURL=lit-html.js.map


/***/ },

/***/ "ba5a8db95d92"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   html: () => (/* binding */ u),
/* harmony export */   literal: () => (/* binding */ i),
/* harmony export */   mathml: () => (/* binding */ $),
/* harmony export */   svg: () => (/* binding */ c),
/* harmony export */   unsafeStatic: () => (/* binding */ s),
/* harmony export */   withStatic: () => (/* binding */ n)
/* harmony export */ });
/* harmony import */ var _lit_html_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("f550d360fd36");

/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const a=Symbol.for(""),o=t=>{if(t?.r===a)return t?._$litStatic$},s=t=>({_$litStatic$:t,r:a}),i=(t,...r)=>({_$litStatic$:r.reduce((r,e,a)=>r+(t=>{if(void 0!==t._$litStatic$)return t._$litStatic$;throw Error(`Value passed to 'literal' function must be a 'literal' result: ${t}. Use 'unsafeStatic' to pass non-literal values, but\n            take care to ensure page security.`)})(e)+t[a+1],t[0]),r:a}),l=new Map,n=t=>(r,...e)=>{const a=e.length;let s,i;const n=[],u=[];let c,$=0,f=!1;for(;$<a;){for(c=r[$];$<a&&void 0!==(i=e[$],s=o(i));)c+=s+r[++$],f=!0;$!==a&&u.push(i),n.push(c),$++}if($===a&&n.push(r[a]),f){const t=n.join("$$lit$$");void 0===(r=l.get(t))&&(n.raw=n,l.set(t,r=n)),e=u}return t(r,...e)},u=n(_lit_html_js__WEBPACK_IMPORTED_MODULE_0__.html),c=n(_lit_html_js__WEBPACK_IMPORTED_MODULE_0__.svg),$=n(_lit_html_js__WEBPACK_IMPORTED_MODULE_0__.mathml);
//# sourceMappingURL=static.js.map


/***/ },

/***/ "ee5035470810"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   html: () => (/* reexport safe */ lit_html_static_js__WEBPACK_IMPORTED_MODULE_0__.html),
/* harmony export */   literal: () => (/* reexport safe */ lit_html_static_js__WEBPACK_IMPORTED_MODULE_0__.literal),
/* harmony export */   mathml: () => (/* reexport safe */ lit_html_static_js__WEBPACK_IMPORTED_MODULE_0__.mathml),
/* harmony export */   svg: () => (/* reexport safe */ lit_html_static_js__WEBPACK_IMPORTED_MODULE_0__.svg),
/* harmony export */   unsafeStatic: () => (/* reexport safe */ lit_html_static_js__WEBPACK_IMPORTED_MODULE_0__.unsafeStatic),
/* harmony export */   withStatic: () => (/* reexport safe */ lit_html_static_js__WEBPACK_IMPORTED_MODULE_0__.withStatic)
/* harmony export */ });
/* harmony import */ var lit_html_static_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("ba5a8db95d92");

//# sourceMappingURL=static-html.js.map


/***/ },

/***/ "5a83de239957"
(__webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   connectDeclared: () => (/* binding */ connectDeclared),
/* harmony export */   failedBinding: () => (/* binding */ failedBinding),
/* harmony export */   followData: () => (/* binding */ followData),
/* harmony export */   followFor: () => (/* binding */ followFor),
/* harmony export */   nestByParent: () => (/* binding */ nestByParent)
/* harmony export */ });
/* harmony import */ var _page_language_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("43090d1c8307");
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_page_language_js__WEBPACK_IMPORTED_MODULE_0__]);
var __webpack_async_dependencies_result__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
_page_language_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_async_dependencies_result__[0];
// The component side of page-fed lists (migration plan step D3, design
// control/standards/backend-data/migration/d3/DESIGN.md): how sf-list,
// sf-list-feed, sf-pagination, sf-tree, sf-menu and sf-gallery draw an sf.data
// source named by data-sf-source. Imported by those components' bundles; it
// imports only page-language.js, which those bundles carry anyway, and no
// part of SF.Data, so a page without data-sf-source loads no data chunk:
// connectDeclared() asks for the chunk (through the element's connectData,
// SF.Data) only when the attribute is there.
//
//   onConnected():               connectDeclared(this)
//   onDataConnected(binding, c): followData(this, binding, c, adapter)
//
// An adapter is the component's mapping (its data.mjs, pure): it draws
// through the component's own properties path (setItems, items, setSlot, its
// attributes), so a page that gives properties keeps working unchanged. The
// rules every component shares:
//   - status ready: the adapter draws the records (mapped by items.mjs);
//   - status stale: the last items stay, nothing new is shown;
//   - refused or unavailable with nothing shown: the adapter's failure state
//     (empty(ctx, failure), failure = {kind, text} from ctx.failure()): an
//     error with «Повторить» when the source is unavailable, no access when it
//     is forbidden, the host's sentence for any other refusal; a ready answer
//     with no records is the component's empty state, never a failure;
//   - before the first answer the reader is on its way, never empty: the
//     connect puts a reader of a first answer (one with the first-read
//     contract, loading and load-failed) in its loading state at once,
//     before its first render, so the first paint is the loading state,
//     then the records (from a printed island too: its read needs the chunk
//     core-data, which comes later), or the failure; the empty state is drawn
//     only for a ready answer with no records;
//   - a connect that made no binding (SF.Data never came, the chunk
//     core-data did not load, no endpoint): the same failure state, an error
//     with «Повторить», never the empty state; Retry connects again
//     (failedBinding);
//   - a failure is said in the page's language from its first frame: while
//     that language's pack is on its way (core fetches it), the reader stays
//     in its loading state and draws the failure once the words are here;
//   - a request the component makes (Show more, an earlier page, a page
//     change, a branch opened) drives the binding, unless a listener on the
//     page cancelled the event; a continuation that is not applied tells the
//     component it failed (its moreFailed / earlierFailed / error row).
//
// A component that draws no records of its own (sf-pagination) can follow
// the binding of another element instead: data-sf-for="<id>" (design D3,
// "After the build"): followFor() waits for that element's followData and
// follows the same binding -- its state in, its requests out. An element
// with its own data-sf-source keeps its own binding and ignores data-sf-for.
// While a pager follows it, the followed element is paged
// (element.__sfDataPager is the pager): its own continuation does not run
// (ctx.more() does nothing and reports no failure, the adapter draws no more
// of its own), and its first read is the pager's page (the pager adapter's
// lead(): its page-size, its current page by number over an offset source).

// The one import: page-language.js is in every bundle that draws a reader
// already (element-manifest.js reads its words), so nothing new is carried.


/**
 * Connects the element to its data-sf-source once; null when it names none.
 * The reader waits for its first answer in its loading state (waitingFor),
 * set at once, before the connect is asked for, so a reader connected from
 * onConnected never draws its empty state first (the connect and the first
 * read, even of a printed island, are asynchronous: the chunk core-data
 * comes later).
 * A connect that makes no binding (no SF.Data on the page in time, the chunk
 * core-data not loaded, no endpoint, the hook threw) is not silent: the
 * element follows a binding that holds only that failure (failedBinding), so
 * it draws its failure state, an error with «Повторить», and Retry connects
 * again.
 */
function connectDeclared(element) {
  if (!element?.hasAttribute?.('data-sf-source') || typeof element.connectData !== 'function') return null;
  if (element.__sfDataEntry) return null;
  if (element.__sfDataPending) return element.__sfDataPending;
  waitingFor(element);
  const pending = Promise.resolve()
    .then(() => element.connectData())
    .catch(() => ({outcome: 'refused', reason: 'data-unavailable'}))
    .then((outcome) => {
      if (element.__sfDataPending === pending) element.__sfDataPending = null;
      if (outcome?.outcome !== 'applied' && !element.__sfDataEntry && element.isConnected !== false) connectFailed(element, outcome);
      return outcome;
    });
  element.__sfDataPending = pending;
  return pending;
}

// The reader's loading state until its first answer. Only a reader of a
// first answer has one: the first-read contract (standard D5) is the setting
// loading and the action load-failed (sf-list, sf-list-feed, sf-tree,
// sf-menu, sf-gallery, sf-pagination); sf-search, which reads nothing until
// the person searches, has neither and is left as it is. An element that
// already shows something keeps it: rows or items given by property, a
// gallery's slides given by the page. The adapter's start() sets the same
// state once the binding is followed; this only moves it to the first render.
function waitingFor(element) {
  if (typeof element?.loadFailed !== 'function' || !('loading' in element) || element.loading) return;
  const items = element.items;
  if (Array.isArray(items) && items.length) return;
  if (typeof element.getSlotContent === 'function' && element.getSlotContent('slide')?.length) return;
  try { element.loading = true; } catch { /* the element keeps what it shows */ }
}

// The connect did not make a binding: the element follows one that holds the
// failure alone, through its own hook (onDataConnected -> followData), so
// each reader draws it with its own failure state.
function connectFailed(element, outcome) {
  if (typeof element.onDataConnected !== 'function') return;
  const signal = element.sfScope ?? null;
  if (signal?.aborted) return;
  try {
    element.onDataConnected(failedBinding(element, outcome), {signal, items: globalThis.SF?.Data?.items ?? null});
  } catch { /* the element keeps what it shows */ }
}

/**
 * A binding that holds only a failed connect: status unavailable, its
 * reason the connect's (data-unavailable, no-endpoint, data-unsupported);
 * nothing to read. Any request of the element (Retry, a page, more)
 * connects again; the connect that follows replaces this binding, so the
 * element follows the real one, or a new failed one.
 */
function failedBinding(element, outcome = null) {
  const again = () => connectDeclared(element) ?? Promise.resolve(null);
  return Object.freeze({
    failedConnect: true,
    status: 'unavailable',
    reason: outcome?.reason ?? 'data-unavailable',
    message: null,
    records: Object.freeze([]),
    schema: null,
    view: null,
    page: null,
    olderPage: null,
    query: Object.freeze({}),
    describeEntry: null,
    onChange: () => () => {},
    describe: () => Promise.resolve(null),
    read: again,
    readAt: again,
    more: again,
    older: again,
    retry: again,
    close() {},
  });
}

const applied = (result) => Boolean(result?.answer && result.answer.answer === 'applied');

/**
 * Follows `binding` for `element` with `adapter`; answers the controller
 * {view, more, older, read, readAt, readAll, stop}. `items` is the helper set the hook
 * receives (SF.Data.items).
 */
function followData(element, binding, {signal = null, items = null} = {}, adapter = {}) {
  const kit = items ?? globalThis.SF?.Data?.items ?? null;
  // A failed connect has nothing to map: it needs no helper set (the chunk
  // that carries it may be what did not load).
  if (!binding?.failedConnect && (!kit || typeof kit.itemOf !== 'function')) throw new Error('data-unsupported');
  let shown = false;
  let stopped = false;
  let waitingWords = false;
  // What a failed read with nothing shown is (SPEC §3.4): an unavailable
  // source offers to try again, a forbidden one says there is no access, any
  // other refusal is the host's sentence (its message) alone.
  const failure = () => {
    const reason = binding.reason ?? null;
    const text = binding.message ?? null;
    if (binding.status === 'refused') return {kind: reason === 'forbidden' ? 'no-access' : 'refused', reason, text};
    return {kind: 'error', reason: reason ?? 'transport-failed', text};
  };
  const roles = () => kit.rolesOf(binding.schema, binding.view, element.getAttribute?.('data-sf-fields') ?? null);
  const view = () => {
    const map = roles();
    return {
      items: binding.records.map((record) => kit.itemOf(record, map, binding.schema)).filter(Boolean),
      page: kit.pageOf(binding.page),
      older: binding.olderPage ? kit.pageOf(binding.olderPage) : null,
      roles: map,
      status: binding.status,
    };
  };
  const ctx = {element, binding, kit, signal, view, roles, failure, shown: () => shown, paged: () => Boolean(element.__sfDataPager)};
  const draw = () => {
    if (stopped) return;
    if (binding.status === 'ready') {
      shown = true;
      adapter.draw?.(ctx, view());
    } else if (binding.status === 'stale') {
      adapter.stale?.(ctx, view());
    } else if ((binding.status === 'refused' || binding.status === 'unavailable') && !shown) {
      // Said in the page's language from its first frame: while that
      // language's pack is on its way the reader keeps its loading state
      // (at most WORDS_WAIT ms), and the failure is drawn once its words --
      // the reader's and sf-empty-state's, which draws it -- are here.
      if (waitingWords) return;
      const coming = (0,_page_language_js__WEBPACK_IMPORTED_MODULE_0__.wordsComing)(element, [element.localName, 'sf-empty-state']);
      if (!coming) {
        adapter.empty?.(ctx, failure());
        return;
      }
      waitingWords = true;
      let timer = null;
      const go = () => {
        if (!waitingWords) return;
        waitingWords = false;
        globalThis.clearTimeout?.(timer);
        if (stopped || shown || (binding.status !== 'refused' && binding.status !== 'unavailable')) return;
        adapter.empty?.(ctx, failure());
      };
      timer = globalThis.setTimeout?.(go, WORDS_WAIT) ?? null;
      coming.then(go, go);
    }
  };
  const off = binding.onChange((_binding, reason) => {
    if (reason === 'read') draw();
  });
  // A continuation: its failure is the component's to show.
  const continued = (promise, kind) => Promise.resolve(promise).then((result) => {
    if (stopped) return result;
    if (result && !applied(result) && !result.late) adapter.failed?.(ctx, kind, result);
    if (result === null) adapter.failed?.(ctx, kind, null);
    return result;
  }, (error) => {
    if (!stopped) adapter.failed?.(ctx, kind, null);
    throw error;
  });
  // A paged element's own continuation does not run: the pager reads its
  // pages; nothing failed, so nothing is reported.
  ctx.more = () => (ctx.paged() ? Promise.resolve(null) : continued(binding.more(), 'more'));
  ctx.older = () => continued(binding.older(), 'older');
  ctx.read = (query) => continued(binding.read(query), 'read');
  ctx.readAt = (query) => continued(binding.readAt(query), 'read');
  // «Повторить» of the failure state: the same query once more.
  ctx.retry = () => {
    const pager = element.__sfDataPager;
    if (!pager) return continued(binding.retry(), 'read');
    if (!shown) pager.loading = true;
    return ctx.readAt(binding.query);
  };
  // Draws what is shown again (a pager came or went: the continuation the
  // adapter draws changes); only a ready binding has anything to draw.
  ctx.redraw = () => {
    if (!stopped && binding.status === 'ready') draw();
  };
  // A whole small list (a menu, a tree level): the first page at the
  // source's largest size, then Show more until has_more is false.
  ctx.readAll = async (query = {}) => {
    await binding.describe();
    const size = binding.describeEntry?.max_page_size ?? 50;
    const first = {...query, page: {...(query.page ?? {}), size}};
    let result = await ctx.read(first);
    for (let step = 0; step < 50 && applied(result) && binding.page?.has_more && !stopped; step += 1) {
      result = await ctx.more();
    }
    return result;
  };
  const stop = () => {
    stopped = true;
    off();
    adapter.stop?.(ctx);
    if (element.__sfDataFollow === controller) element.__sfDataFollow = null;
  };
  const controller = {view, more: ctx.more, older: ctx.older, read: ctx.read, readAt: ctx.readAt, readAll: ctx.readAll, retry: ctx.retry, redraw: ctx.redraw, stop, ctx};
  element.__sfDataFollow?.stop?.();
  element.__sfDataFollow = controller;
  // Elements following this one by data-sf-for take the new binding.
  for (const follower of [...(element.__sfDataFollowers ?? [])]) {
    try { follower(controller); } catch { /* a follower's failure is its own */ }
  }
  if (signal && typeof signal.addEventListener === 'function') {
    if (signal.aborted) stop();
    else signal.addEventListener('abort', stop, {once: true});
  }
  // The component's own requests: acted on once the event has reached the
  // page's listeners and none cancelled it.
  for (const [verb, handler] of Object.entries(adapter.events ?? {})) {
    const name = typeof element.sfEventName === 'function' ? element.sfEventName(verb) : `${element.localName}-${verb}`;
    element.addEventListener?.(name, (event) => {
      globalThis.queueMicrotask(() => {
        if (stopped || event.defaultPrevented) return;
        handler(ctx, event.detail ?? {}, event);
      });
    }, signal ? {signal} : undefined);
  }
  adapter.start?.(ctx);
  // The first read of a paged element is the pager's page.
  const firstRead = () => {
    if (stopped) return null;
    if (!ctx.paged()) return adapter.first ? adapter.first(ctx) : ctx.read();
    return Promise.resolve(leadOf(element.__sfDataPager, binding)).then((lead) => {
      if (stopped) return null;
      if (lead) return lead.at ? ctx.readAt(lead.query) : ctx.read(lead.query);
      return adapter.first ? adapter.first(ctx) : ctx.read();
    });
  };
  // A failed connect reads nothing: its failure is drawn at once.
  if (binding.failedConnect) {
    draw();
    return controller;
  }
  const waiting = binding.status === 'ready' ? null : pagerComing(element);
  if (binding.status === 'ready') draw();
  else if (waiting) waiting.then(firstRead).catch(() => {});
  else Promise.resolve(firstRead()).catch(() => {});
  return controller;
}

// How long a failure waits for the words of the page's language (a pack on
// its way, wordsComing): a pack that hangs does not keep the reader loading.
const WORDS_WAIT = 2000;

// A pager on the page that names this element (data-sf-for) and does not
// follow it yet -- its element not defined or not connected: the first read
// waits for it (at most PAGER_WAIT ms), so the list reads the pager's page
// once instead of its own first page and then the pager's. Null when none.
const PAGER_WAIT = 1500;
function pagerComing(element) {
  const id = element?.id || element?.getAttribute?.('id');
  const root = element?.getRootNode?.() ?? element?.ownerDocument ?? null;
  if (!id || element.__sfDataPager || typeof root?.querySelectorAll !== 'function') return null;
  const pager = [...root.querySelectorAll('[data-sf-for]')].find((one) => one.getAttribute('data-sf-for') === id
    && one !== element && !one.hasAttribute('data-sf-source') && !one.__sfDataFor);
  if (!pager) return null;
  const defined = globalThis.customElements?.whenDefined?.(pager.localName);
  if (!defined) return null;
  const later = (ms) => new Promise((done) => setTimeout(done, ms));
  return Promise.race([defined.then(() => later(0)), later(PAGER_WAIT)]);
}

// The first query of an element a pager follows: the pager adapter's lead(),
// null when it has none.
function leadOf(pager, binding) {
  const lead = pager?.__sfDataFor?.adapter?.lead;
  return typeof lead === 'function' ? lead(pager, binding) : null;
}

/**
 * Follows the binding of the element named by data-sf-for (an id in the same
 * document or shadow root) with `adapter`, as soon as that element follows
 * one, and again whenever it takes another. Null when the element names no
 * target, or carries its own data-sf-source.
 */
function followFor(element, adapter = {}) {
  const id = element?.getAttribute?.('data-sf-for');
  if (!id || element.hasAttribute?.('data-sf-source')) return null;
  if (element.__sfDataFor) return element.__sfDataFor;
  const signal = element.sfScope ?? null;
  const take = (target) => {
    const ctx = target?.ctx;
    if (!ctx?.binding || (signal && signal.aborted)) return;
    followData(element, ctx.binding, {signal, items: ctx.kit}, adapter);
  };
  const entry = {target: null, stop: null, adapter};
  const attach = () => {
    const root = element.getRootNode?.() ?? element.ownerDocument ?? null;
    const target = root?.getElementById?.(id) ?? element.ownerDocument?.getElementById?.(id) ?? null;
    if (!target || target === element) return false;
    entry.target = target;
    const followers = target.__sfDataFollowers ?? (target.__sfDataFollowers = new Set());
    followers.add(take);
    // The target is paged while the pager follows it: its own continuation
    // stops, and what it shows is drawn again without it.
    target.__sfDataPager = element;
    entry.stop = () => {
      followers.delete(take);
      if (target.__sfDataPager === element) {
        target.__sfDataPager = null;
        target.__sfDataFollow?.redraw?.();
      }
    };
    target.__sfDataFollow?.redraw?.();
    if (target.__sfDataFollow) take(target.__sfDataFollow);
    // The target's first answer is on its way: the follower waits for it in
    // its loading state, as the target does.
    else if (target.hasAttribute?.('data-sf-source')) waitingFor(element);
    return true;
  };
  element.__sfDataFor = entry;
  const end = () => {
    entry.stop?.();
    element.__sfDataFollow?.stop?.();
    if (element.__sfDataFor === entry) element.__sfDataFor = null;
  };
  if (signal && typeof signal.addEventListener === 'function') signal.addEventListener('abort', end, {once: true});
  if (!attach()) {
    // The target may stand later in the page: tried again once it is parsed.
    const doc = element.ownerDocument;
    if (doc?.readyState === 'loading') doc.addEventListener('DOMContentLoaded', () => { if (element.__sfDataFor === entry) attach(); }, {once: true});
    else globalThis.queueMicrotask?.(() => { if (element.__sfDataFor === entry && !entry.target) attach(); });
  }
  return entry;
}

/** Items nested by parent: a record whose parent is not in the list is a root. */
function nestByParent(items, of = (item) => ({...item})) {
  const byId = new Map(items.map((item) => [item.id, {item, out: of(item), children: []}]));
  const roots = [];
  for (const node of byId.values()) {
    const parent = node.item.parent;
    const holder = parent != null && parent !== node.item.id ? byId.get(parent) : null;
    if (holder) holder.children.push(node);
    else roots.push(node);
  }
  const build = (node, seen) => {
    if (seen.has(node.item.id)) return node.out;
    seen.add(node.item.id);
    if (node.children.length) node.out.children = node.children.map((child) => build(child, seen));
    return node.out;
  };
  const seen = new Set();
  return roots.map((node) => build(node, seen));
}

__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ "ecd80479c6a8"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   cardRecordOf: () => (/* binding */ cardRecordOf),
/* harmony export */   cardsData: () => (/* binding */ cardsData),
/* harmony export */   dateFieldOf: () => (/* binding */ dateFieldOf),
/* harmony export */   textFieldOf: () => (/* binding */ textFieldOf)
/* harmony export */ });
// sf-cards over an sf.data source (core/js/data/follow.mjs; sf.data 1.0 §5.5
// list roles): each record becomes a card through the element's own
// setItems, as a page's records do. The roles map onto the cards shape of
// composition-blocks.v1:
//
//   title -> title, link -> url, image -> image, description -> text,
//   badge -> badge, caption -> date
//
// and with no caption role, the first date or datetime field of the schema
// is the date; with no description role, the first text field is the text.
// Other roles come from data-sf-fields ("description:summary badge:tag") or
// the source's view columns, as for every page-fed list. While the first page is on its way the cards show their
// loading sign; a first read that fails with nothing shown is the cards'
// failure (load-failed: «Повторить» when the source is unavailable, no
// access when forbidden, the host's sentence for any other refusal), never
// the empty state; a ready answer with no records is the empty state.
// «Показать ещё» is sf-pagination appearance="more" with data-sf-for naming
// the cards (owner decision C167 (1)): it reads the next page of the same
// binding and the cards draw the records the binding holds, the new ones
// appended. Pure but for the element it is handed: Node tests run it.

const own = (object, key) => Boolean(object) && Object.prototype.hasOwnProperty.call(object, key);

/** The first field of a schema of one of `types` (not deprecated), or null. */
function firstField(schema, types) {
  const fields = schema && typeof schema.fields === 'object' ? schema.fields : {};
  return Object.keys(fields).find((key) => types.includes(fields[key]?.type) && !fields[key]?.deprecated) ?? null;
}

/** The first date or datetime field of a schema, or null. */
function dateFieldOf(schema) {
  return firstField(schema, ['date', 'datetime']);
}

/** The first text field of a schema, or null. */
function textFieldOf(schema) {
  return firstField(schema, ['text']);
}

/** A record of the cards shape from items.mjs's item (and the record, for the date and the text). */
function cardRecordOf(item, record = null, dateField = null, textField = null) {
  if (!item) return null;
  const card = {id: item.id};
  if (item.label !== undefined) card.title = item.label;
  if (item.href) card.url = item.href;
  if (item.src) card.image = {src: item.src, alt: ''};
  const text = item.description ?? (textField && record && own(record, textField) ? record[textField] : undefined);
  if (typeof text === 'string' && text) card.text = text;
  if (item.badge) card.badge = item.badge;
  const date = item.caption ?? (dateField && record && own(record, dateField) ? record[dateField] : undefined);
  if (typeof date === 'string' && date) card.date = date;
  return card;
}

// The failure state of a first read; an element without load-failed only
// ends its loading.
function failedFirst(element, failure) {
  if (typeof element.loadFailed === 'function') element.loadFailed(failure);
  else if (element.loading) element.loading = false;
}

const cardsData = Object.freeze({
  start({element}) {
    // The first page is on its way: the loading sign, not «no records».
    if (!(element.cards?.length)) element.loading = true;
  },
  draw(ctx, view) {
    const {element, binding} = ctx;
    const dateField = view.roles?.caption ? null : dateFieldOf(binding.schema);
    const textField = view.roles?.description ? null : textFieldOf(binding.schema);
    const byId = new Map((binding.records ?? []).map((record) => [String(record.id), record]));
    const records = view.items.map((item) => cardRecordOf(item, byId.get(String(item.id)), dateField, textField)).filter(Boolean);
    element.setItems(records);
  },
  // Nothing shown and the read failed: the failure state.
  empty({element}, failure) {
    failedFirst(element, failure);
  },
  failed(ctx) {
    if (!ctx.shown()) failedFirst(ctx.element, ctx.failure());
  },
  events: {
    // «Повторить» of the failure state: the same query once more.
    retry(ctx) {
      ctx.retry();
    },
  },
});


/***/ },

/***/ "da1beca7784a"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__),
/* harmony export */   files: () => (/* binding */ files)
/* harmony export */ });
/* harmony import */ var _en_json__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("b0b2c5e93136");
// Written by scripts/build-language-packs.mjs from src/core/lang/built-in.json
// (owner decision C282); do not edit. The words this bundle carries: the
// built-in languages' (en); every other language comes from
// a language file (core/lang/<code>.js or its parts).


const files = { en: { runtime: _en_json__WEBPACK_IMPORTED_MODULE_0__.runtime } };

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = ({ en: _en_json__WEBPACK_IMPORTED_MODULE_0__.runtime });


/***/ },

/***/ "705807582c6d"
(module) {

module.exports = /*#__PURE__*/JSON.parse('{"id":"smart.cards","tag":"sf-cards","version":"1.0.0","kind":"leaf","settings":{"items":{"type":"list","schema":{"items":{"type":"object","properties":{"id":{"type":["string","number"]},"title":{"type":"string"},"text":{"type":"string"},"url":{"type":"string"},"image":{},"date":{"type":"string"},"badge":{},"actions":{"type":"array"}},"required":["title"]}},"default":[]},"layout":{"type":"enum","values":["grid","list"],"default":"grid"},"card-size":{"type":"enum","values":["s","m","l"],"default":"m"},"ratio":{"type":"enum","values":["1/1","4/3","3/2","16/9","21/9","auto"],"default":"16/9"},"heading-level":{"type":"number","default":3,"integer":true,"min":2,"max":6},"label":{"type":"string","default":""},"loading":{"type":"boolean","default":false},"empty-heading":{"type":"string","default":""},"empty-text":{"type":"string","default":""},"empty-icon":{"type":"icon","default":""}},"values":{},"events":{"action":{"carries":{"id":"string","record":"id"},"own-verb":true},"retry":{"carries":{},"cancelable":true}},"actions":{"set-items":{"with":{"items":{"type":"list","schema":{"items":{"type":"object","properties":{"id":{"type":["string","number"]},"title":{"type":"string"},"text":{"type":"string"},"url":{"type":"string"},"image":{},"date":{"type":"string"},"badge":{},"actions":{"type":"array"}},"required":["title"]}}}}},"append-items":{"with":{"items":{"type":"list","schema":{"items":{"type":"object","properties":{"id":{"type":["string","number"]},"title":{"type":"string"},"text":{"type":"string"},"url":{"type":"string"},"image":{},"date":{"type":"string"},"badge":{},"actions":{"type":"array"}},"required":["title"]}}}}},"load-failed":{"with":{"kind":{"type":"enum","values":["error","no-access","refused"]},"text":{"type":"string","nullable":true}}}},"presentation":{"skeleton":{"late":["items"]}},"host-states":{"data-empty":"boolean"},"css-variables":{"--sf-cards-gap":{"type":"length","state":"default"},"--sf-cards-min-inline-size":{"type":"length","state":"default"},"--sf-cards-media-inline-size":{"type":"length","state":"default"},"--sf-cards-text-color":{"type":"color","state":"default"},"--sf-cards-meta-color":{"type":"color","state":"default"},"--sf-cards-hover-shadow":{"type":"shadow","state":"hover"},"--sf-cards-hover-background":{"type":"color","state":"hover"}}}');

/***/ },

/***/ "b0b2c5e93136"
(module) {

module.exports = /*#__PURE__*/JSON.parse('{"title":"Cards","runtime":{"loading-text":"Loading records"},"events":{"action":{"label":"Press a card\'s own action"},"retry":{"label":"Try loading the cards again"}}}');

/***/ }

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	const __webpack_module_cache__ = {};
/******/
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		const cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		const module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/
/******/ 		// Execute the module function
/******/ 		if (!(moduleId in __webpack_modules__)) {
/******/ 			delete __webpack_module_cache__[moduleId];
/******/ 			const e = new Error("Cannot find module '" + moduleId + "'");
/******/ 			e.code = 'MODULE_NOT_FOUND';
/******/ 			throw e;
/******/ 		}
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/
/************************************************************************/
/******/ 	/* webpack/runtime/async module */
/******/ 	(() => {
/******/ 		const hasSymbol = typeof Symbol === "function";
/******/ 		const webpackQueues = hasSymbol ? Symbol("webpack queues") : "__webpack_queues__";
/******/ 		const webpackExports = hasSymbol ? Symbol("webpack exports") : "__webpack_exports__";
/******/ 		const webpackError = hasSymbol ? Symbol("webpack error") : "__webpack_error__";
/******/
/******/ 		const resolveQueue = (queue) => {
/******/ 			if(queue?.d < 1) {
/******/ 				queue.d = 1;
/******/ 				queue.forEach((fn) => (fn.r--));
/******/ 				queue.forEach((fn) => (fn.r-- ? fn.r++ : fn()));
/******/ 			}
/******/ 		}
/******/ 		const wrapDeps = (deps) => (deps.map((dep) => {
/******/ 			if(dep !== null && typeof dep === "object") {
/******/
/******/ 				if(dep[webpackQueues]) return dep;
/******/ 				if(dep.then) {
/******/ 					const queue = [];
/******/ 					queue.d = 0;
/******/ 					dep.then((r) => {
/******/ 						obj[webpackExports] = r;
/******/ 						resolveQueue(queue);
/******/ 					}, (e) => {
/******/ 						obj[webpackError] = e;
/******/ 						resolveQueue(queue);
/******/ 					});
/******/ 					const obj = {};
/******/
/******/ 					obj[webpackQueues] = (fn) => (fn(queue));
/******/ 					return obj;
/******/ 				}
/******/ 			}
/******/ 			const ret = {};
/******/ 			ret[webpackQueues] = x => {};
/******/ 			ret[webpackExports] = dep;
/******/ 			return ret;
/******/ 		}));
/******/ 		__webpack_require__.a = (module, body, hasAwait) => {
/******/ 			let queue;
/******/ 			hasAwait && ((queue = []).d = -1);
/******/ 			const depQueues = new Set();
/******/ 			const exports = module.exports;
/******/ 			let currentDeps;
/******/ 			let outerResolve;
/******/ 			let reject;
/******/ 			const promise = new Promise((resolve, rej) => {
/******/ 				reject = rej;
/******/ 				outerResolve = resolve;
/******/ 			});
/******/ 			promise[webpackExports] = exports;
/******/ 			promise[webpackQueues] = (fn) => (queue && fn(queue), depQueues.forEach(fn), promise["catch"](x => {}));
/******/ 			module.exports = promise;
/******/ 			const handle = (deps) => {
/******/ 				currentDeps = wrapDeps(deps);
/******/ 				let fn;
/******/ 				const getResult = () => (currentDeps.map((d) => {
/******/
/******/ 					if(d[webpackError]) throw d[webpackError];
/******/ 					return d[webpackExports];
/******/ 				}))
/******/ 				const promise = new Promise((resolve) => {
/******/ 					fn = () => (resolve(getResult));
/******/ 					fn.r = 0;
/******/ 					const fnQueue = (q) => (q !== queue && !depQueues.has(q) && (depQueues.add(q), q && !q.d && (fn.r++, q.push(fn))));
/******/ 					currentDeps.map((dep) => (dep[webpackQueues](fnQueue)));
/******/ 				});
/******/ 				return fn.r ? promise : getResult();
/******/ 			}
/******/ 			const done = (err) => ((err ? reject(promise[webpackError] = err) : outerResolve(exports)), resolveQueue(queue))
/******/ 			body(handle, done);
/******/ 			queue?.d < 0 && (queue.d = 0);
/******/ 		};
/******/ 	})();
/******/
/******/ 	/* webpack/runtime/compat get default export */
/******/ 	(() => {
/******/ 		// getDefaultExport function for compatibility with non-harmony modules
/******/ 		__webpack_require__.n = (module) => {
/******/ 			const getter = module && module.__esModule ?
/******/ 				() => (module['default']) :
/******/ 				() => (module);
/******/ 			__webpack_require__.d(getter, { a: getter });
/******/ 			return getter;
/******/ 		};
/******/ 	})();
/******/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter/value functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			if(Array.isArray(definition)) {
/******/ 				var i = 0;
/******/ 				while(i < definition.length) {
/******/ 					var key = definition[i++];
/******/ 					var binding = definition[i++];
/******/ 					if(!__webpack_require__.o(exports, key)) {
/******/ 						if(binding === 0) {
/******/ 							Object.defineProperty(exports, key, { enumerable: true, value: definition[i++] });
/******/ 						} else {
/******/ 							Object.defineProperty(exports, key, { enumerable: true, get: binding });
/******/ 						}
/******/ 					} else if(binding === 0) { i++; }
/******/ 				}
/******/ 			} else {
/******/ 				for(var key in definition) {
/******/ 					if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 						Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 					}
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/
/************************************************************************/
/******/
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module used 'module' so it can't be inlined
/******/ 	let __webpack_exports__ = __webpack_require__("f594fc8daa50");
/******/
/******/ })()
;