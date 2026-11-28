// Project pages, side column: the text must never push the links at the bottom out of the window.
// The column doesn't scroll, and the text grows as paragraphs open (scroll-text.js). So, with every
// paragraph open, check whether it all fits between "next project" (with the usual space under it)
// and the bottom of the window. If it doesn't, make the running text a little smaller, step by step,
// until it fits (but never under --side-text-fit-min). On a tall enough window nothing changes (14).
// It checks again when the window changes size and once the font has loaded.

(function () {
  const side = document.querySelector('.project-side');
  const about = side && side.querySelector('.side-about');
  if (!about) return;

  const rootStyle = getComputedStyle(document.documentElement);
  const smallest = parseFloat(rootStyle.getPropertyValue('--side-text-fit-min')); // in pixels

  // With every paragraph open (no animation), is the text lower than it should be?
  function overflows() {
    const sideBox = side.getBoundingClientRect();
    const bottomSpace = parseFloat(getComputedStyle(side).paddingBottom) || 0;
    return about.getBoundingClientRect().bottom > sideBox.bottom - bottomSpace + 0.5;
  }

  function fit() {
    side.style.removeProperty('--side-paragraph-size'); // start from the usual size
    side.classList.add('is-measuring');                 // every paragraph open, at once (styles.css)
    let size = parseFloat(getComputedStyle(about.querySelector('.side-text')).fontSize);
    while (overflows() && size > smallest) {
      size = Math.max(smallest, size - 0.25);
      side.style.setProperty('--side-paragraph-size', `${size}px`);
    }
    side.classList.remove('is-measuring');
  }

  fit();
  document.fonts.ready.then(fit);
  window.addEventListener('resize', fit);
})();
