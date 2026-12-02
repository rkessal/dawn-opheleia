/*
 * Opheleia — wishlist.
 * Saved per customer in localStorage (product handles). Guests get the login drawer;
 * the item they tried to save is added once they come back logged in.
 * Storage is behind OphWishlist.store so a server sync can replace it later.
 */
(() => {
  const customerId = window.ophCustomer?.id || null;
  const KEY = customerId ? `oph:wishlist:${customerId}` : null;
  const PENDING_KEY = 'oph:wishlist:pending';

  const read = (key) => {
    try {
      return JSON.parse(localStorage.getItem(key)) || [];
    } catch (e) {
      return [];
    }
  };
  const write = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  };

  const store = {
    all: () => (KEY ? read(KEY) : []),
    has: (handle) => store.all().includes(handle),
    add(handle) {
      if (!KEY || store.has(handle)) return;
      write(KEY, [handle, ...store.all()]);
    },
    remove(handle) {
      if (!KEY) return;
      write(KEY, store.all().filter((h) => h !== handle));
    },
  };

  let lastSignature = null;
  const render = () => {
    const items = store.all();
    document.querySelectorAll('[data-wishlist-count]').forEach((el) => {
      if (el.textContent !== String(items.length)) el.textContent = items.length;
    });
    document.querySelectorAll('[data-wishlist-badge]').forEach((el) => el.toggleAttribute('data-empty', !items.length));
    document.querySelectorAll('[data-wishlist-toggle]').forEach((button) => {
      const active = items.includes(button.dataset.handle);
      button.setAttribute('aria-pressed', String(active));
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-label', active ? button.dataset.labelRemove : button.dataset.labelAdd);
    });
    const signature = items.join(',');
    if (signature !== lastSignature) {
      lastSignature = signature;
      document.dispatchEvent(new CustomEvent('wishlist:change', { detail: { items } }));
    }
  };

  const toggle = (handle) => {
    store.has(handle) ? store.remove(handle) : store.add(handle);
    render();
  };

  document.addEventListener('click', (e) => {
    const button = e.target.closest('[data-wishlist-toggle]');
    if (!button) return;
    e.preventDefault();
    if (!customerId) {
      write(PENDING_KEY, [button.dataset.handle]);
      document.getElementById('WishlistLogin')?.open(button);
      return;
    }
    toggle(button.dataset.handle);
  });

  // Guests clicking the header link see the login drawer instead of an empty page.
  document.addEventListener('click', (e) => {
    if (customerId) return;
    const link = e.target.closest('[data-wishlist-link]');
    const drawer = document.getElementById('WishlistLogin');
    if (!link || !drawer) return;
    e.preventDefault();
    drawer.open(link);
  });

  if (customerId) {
    read(PENDING_KEY).forEach(store.add);
    try {
      localStorage.removeItem(PENDING_KEY);
    } catch (e) {}
  }

  window.OphWishlist = { store, render, toggle, customerId };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', render) : render();
  // Re-sync buttons that Dawn re-renders (variant change, quick add, filtering)
  new MutationObserver(() => {
    clearTimeout(window.__ophWishlistTimer);
    window.__ophWishlistTimer = setTimeout(render, 50);
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
