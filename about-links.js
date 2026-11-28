// About page: phone, email, LinkedIn, CV and process under "reach out:", spread across the text's width.
// When one of them opens up on hover (phone, email, LinkedIn: letter-roll.js), only the ones to its right
// move over to make room; the ones to its left stay where they are.
// So the row is not spread by the browser (that would move all of them); instead, with all of them closed,
// the space between them is measured once (as if spread across the width) and kept as a fixed space,
// and the row starts at the left.

(function () {
  const row = document.querySelector('.about-links');
  if (!row) return;

  function keepSpaces() {
    row.classList.remove('has-fixed-spaces');  // spread across the width, to measure the spaces
    row.style.removeProperty('--about-link-space');
    const links = [...row.children];
    const linksWidth = links.reduce((sum, link) => sum + link.getBoundingClientRect().width, 0);
    const space = (row.getBoundingClientRect().width - linksWidth) / (links.length - 1);
    row.style.setProperty('--about-link-space', `${space}px`);
    row.classList.add('has-fixed-spaces');     // from the left, with that space between them
  }

  // After letter-roll.js has measured the links (it does it again once the font has loaded, and on resize)
  keepSpaces();
  document.fonts.ready.then(() => requestAnimationFrame(keepSpaces));
  window.addEventListener('resize', () => requestAnimationFrame(keepSpaces));
})();
