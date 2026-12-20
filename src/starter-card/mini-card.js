// ── starter-mini-card: Starter in one line ──────────────────────────────────────────
// The illustrated header alone, the first recommended projects named in its line; the button at the top right
// unfolds the full card (counts, projects, Install), a click elsewhere or leaving the page folds it again.
import { StarterCard } from "./card.js";
import { starterEsc, starterPlural, starterSensors, starterSvg } from "./helpers.js";

export class StarterMiniCard extends StarterCard {
  static getConfigElement() {
    return document.createElement('starter-card-editor');
  }

  getCardSize() {
    return this._open ? 5 : 2;
  }

  connectedCallback() {
    super.connectedCallback();
    this._outside = this._outside || ((ev) => {
      if (this._open && !ev.composedPath().includes(this)) {
        this._open = false;
        this._render();
      }
    });
    document.addEventListener('click', this._outside, true);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('click', this._outside, true);
    // Back folded when the card is shown again
    this._open = false;
  }

  _subtitle(t, a, _areas, locale) {
    var names = (a.projects || []).map((p) => p.title);
    var total = Number(starterSensors(this._hass).recommended?.state) || 0;
    if (!names.length) return t.card_all_set;
    var shown = names.slice(0, 2);
    var more = total - shown.length;
    return more > 0 ? `${shown.join(', ')} ${starterPlural(t, 'and_more', more, locale)}` : shown.join(', ');
  }

  _content(t, s) {
    var label = this._open ? t.fold : t.unfold;
    var btn = `<button class="rb" data-zoom aria-label="${starterEsc(label)}" aria-expanded="${this._open ? 'true' : 'false'}">${starterSvg(this._open ? 'arrowCollapseAll' : 'arrowExpandAll')}</button>`;
    return this._header(t, s, btn) + (this._open ? this._body(t, s) : '');
  }

  _click(ev) {
    if (ev.target.closest?.('[data-zoom]')) {
      this._open = !this._open;
      this._render();
      return;
    }
    super._click(ev);
  }
}
