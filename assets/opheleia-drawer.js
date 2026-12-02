/* Opheleia — side drawer. Open with any element carrying data-drawer-open="<drawer id>". */
if (!customElements.get('oph-drawer')) {
  class OphDrawer extends HTMLElement {
    connectedCallback() {
      if (this.parentElement !== document.body) {
        // Escape sticky/overflow parents so the fixed panel always covers the viewport.
        document.body.appendChild(this);
        return;
      }
      if (this.initialised) return;
      this.initialised = true;
      this.addEventListener('click', (e) => {
        if (e.target === this || e.target.closest('[data-drawer-close]')) this.close();
      });
      this.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') this.close();
      });
      if (this.hasAttribute('data-open-on-load') || this.querySelector('[data-open-drawer-on-load]')) this.open();
    }

    open(opener) {
      this.opener = opener || document.activeElement;
      this.hidden = false;
      requestAnimationFrame(() => this.classList.add('is-open'));
      document.body.classList.add('oph-drawer-lock');
      setTimeout(() => this.querySelector('[data-drawer-close]')?.focus(), 50);
      this.dispatchEvent(new CustomEvent('drawer:open', { bubbles: true }));
    }

    close() {
      this.classList.remove('is-open');
      document.body.classList.remove('oph-drawer-lock');
      setTimeout(() => (this.hidden = true), 300);
      this.opener?.focus?.();
    }
  }
  customElements.define('oph-drawer', OphDrawer);

  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-drawer-open]');
    if (!opener) return;
    const drawer = document.getElementById(opener.dataset.drawerOpen);
    if (!drawer) return;
    e.preventDefault();
    drawer.open(opener);
  });
}
