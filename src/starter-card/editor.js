// ── editor, and the cards defined ─────────────────────────────────────────────────
import { STARTER_CARD_VERSION, pickerDefine } from "./card-picker.js";
import { STARTER_DEFAULTS, STARTER_LANGUAGES } from "./i18n-helpers.js";
import { starterLang, starterT } from "./helpers.js";
import { StarterCard } from "./card.js";
import { StarterMiniCard } from "./mini-card.js";

export var STARTER_EDITOR_KEYS = {
  title: 'editor_title',
  max_items: 'editor_max_items',
  illustration: 'editor_illustration',
  animations: 'editor_animations',
  illustration_theme: 'editor_illustration_theme',
  language: 'editor_language',
};

export function starterEditorSchema(t) {
  return [
    { name: 'title', selector: { text: {} } },
    { name: 'max_items', selector: { number: { min: 1, max: 10, mode: 'box' } } },
    {
      type: 'grid',
      name: '',
      schema: [
        { name: 'illustration', selector: { boolean: {} } },
        { name: 'animations', selector: { boolean: {} } },
        { name: 'illustration_theme', selector: { select: { mode: 'dropdown', options: ['auto', 'day', 'night'].map((v) => ({ value: v, label: t[`theme_${v}`] })) } } },
      ],
    },
    {
      name: 'language',
      selector: { select: { mode: 'dropdown', options: [{ value: '', label: t.editor_lang_auto }].concat(STARTER_LANGUAGES.map((l) => ({ value: l[0], label: l[1] }))) } },
    },
  ];
}

export class StarterCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = Object.assign({}, config);
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._form) this._form.hass = hass;
    else this._render();
  }

  _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement('ha-form');
      this._form.addEventListener('value-changed', this._valueChanged.bind(this));
      this.appendChild(this._form);
    }
    // The schema and the labels follow the language, also once its translations have loaded after a first render
    var t = starterT(this._hass, this._config);
    var schema = starterEditorSchema(t);
    var key = JSON.stringify([starterLang(this._hass, this._config), schema, Object.values(STARTER_EDITOR_KEYS).map((k) => t[k])]);
    if (key !== this._schemaKey) {
      this._schemaKey = key;
      this._form.schema = schema;
      this._form.computeLabel = (field) => t[STARTER_EDITOR_KEYS[field.name]] || field.name;
    }
    this._form.hass = this._hass;
    this._form.data = Object.assign({}, STARTER_DEFAULTS, this._config);
  }

  _valueChanged(ev) {
    var value = Object.assign({}, ev.detail.value);
    Object.keys(STARTER_DEFAULTS).forEach((key) => {
      if (value[key] === STARTER_DEFAULTS[key]) delete value[key];
    });
    ['title', 'language'].forEach((key) => {
      if (!value[key]) delete value[key];
    });
    this._config = value;
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: value }, bubbles: true, composed: true }));
  }
}

if (!customElements.get('starter-card-editor')) pickerDefine('starter-card-editor', StarterCardEditor);

export var starterDefined = false;
if (!customElements.get('starter-card')) {
  pickerDefine('starter-card', StarterCard);
  starterDefined = true;
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: 'starter-card',
    name: 'Starter',
    description: 'The ha-* cards and integrations that fit your home, with why, and a button to install them.',
    preview: true,
    documentationURL: 'https://github.com/juju35/ha-starter',
  });
}
if (!customElements.get('starter-mini-card')) {
  pickerDefine('starter-mini-card', StarterMiniCard);
  starterDefined = true;
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: 'starter-mini-card',
    name: 'Starter mini',
    description: 'The projects Starter recommends, in one line, with a button to show the full card.',
    preview: true,
    documentationURL: 'https://github.com/juju35/ha-starter',
  });
}
if (starterDefined) {
  console.info(`%c STARTER-CARD %c v${STARTER_CARD_VERSION} `, 'color:#fff;background:#0891b2;font-weight:700', 'color:#0891b2;background:#fff');
}
