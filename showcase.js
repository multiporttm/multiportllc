/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

const showcaseItems = document.querySelectorAll('.showcase-item');
const screenshotStack = document.querySelector('.screenshot-stack');

if (showcaseItems.length && screenshotStack) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shotLibrary = {
    counter: { src: '/screenshots/counter-preview.png', alt: 'Multiport Counter App screenshot' },
    games: { src: '/screenshots/games-preview.png', alt: 'MultiportGames screenshot' },
    fonts: { src: '/screenshots/fonts-preview.png', alt: 'Multiport Fonts screenshot' },
  };
  const slots = {
    front: screenshotStack.querySelector('.screenshot-front'),
    middle: screenshotStack.querySelector('.screenshot-middle'),
    back: screenshotStack.querySelector('.screenshot-back'),
  };

  function applyShots(details) {
    const keys = (details.dataset.shots || '').split(',').map((key) => key.trim());
    const [frontKey, middleKey, backKey] = keys;
    const shots = { front: shotLibrary[frontKey], middle: shotLibrary[middleKey], back: shotLibrary[backKey] };
    if (!shots.front || !shots.middle || !shots.back) return;

    const swap = () => {
      Object.keys(slots).forEach((slot) => {
        slots[slot].src = shots[slot].src;
        slots[slot].alt = shots[slot].alt;
      });
    };

    if (reducedMotion) {
      swap();
      return;
    }
    screenshotStack.classList.add('is-swapping');
    window.setTimeout(() => {
      swap();
      screenshotStack.classList.remove('is-swapping');
    }, 220);
  }

  showcaseItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      showcaseItems.forEach((other) => {
        if (other !== item) other.removeAttribute('open');
      });
      applyShots(item);
    });
  });
}
