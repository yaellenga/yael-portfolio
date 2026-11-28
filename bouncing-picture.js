// Home page, first screen: one project picture floats around the screen on its own,
// like the old DVD logo screen saver. It moves in a straight slanted line, and when it hits an edge
// of the screen it bounces back, and at that moment it changes to the next picture (1, 2, 3, 4, 5, 1…)
// and the screen changes to that picture's two colors.
// Picture 1, the holiday table, has no project page: clicking it opens the 404 page (404.html), straight away.
//
// The pictures are in images/tail/ (1.webp … 5.webp). Their sizes and corners are in the list below,
// in Figma pixels (from the Figma frames of each picture's screen).
// The colors of each picture's screen are in styles.css (--color-hero-1-left … --color-hero-5-right):
// the main element gets data-hero-picture="1"…"5" (the picture's "colors" number), and the CSS takes the colors from it.
// How fast it moves: --bouncing-picture-speed in styles.css (Figma pixels per second).
//
// The screen is split in two halves (two columns), so the picture is in both halves:
// one copy in each, and each half shows only the part of it that falls inside.
// All five pictures are on the page from the start (hidden), each at its own size, so changing picture
// is only hiding one and showing the next, in the same moment: there is never a moment where the old
// picture shows at the new one's size or spot.
// The new picture takes the old one's place against the edge it hit, centered where the old one was
// along that edge (so it doesn't jump sideways).
// While the mouse is over the picture, it freezes in place, and goes on when the mouse leaves it.
// When the mouse comes onto the picture, "scroll down" at the bottom of the screen plays its whole wave once
// (letter-roll.js): the letters go up, the word comes back from below, and then it goes back, without waiting
// for the mouse to leave the picture.
// Clicking the picture opens its project's page (the "page" of each picture in the list below), like on the phone:
// first the project's two halves come in and fill the screen (the left one up from the bottom, the right one
// down from the top, pushing the first screen out of the way, as the scrolling does), they stay a moment,
// and then the page opens (sweepToProject, below; how fast: --home-sweep-time and --home-sweep-hold).
// For people who asked their computer for less motion, the first picture stays still.

(function () {
  const layers = [...document.querySelectorAll('.bouncing-picture-layer')]; // one in each half
  const main = document.querySelector('.split');
  if (layers.length === 0 || !main) return;

  // The pictures, in order: the file, its size in Figma pixels, its rounded corners, its page,
  // and which colors the screen takes with it (--color-hero-<colors>-left / -right)
  const pictures = [
    { src: 'images/tail/1.webp', width: 313, height: 318, corners: 0,  page: '404.html',         colors: 1 }, // the holiday table (no project page: the 404 page)
    { src: 'images/tail/2.webp', width: 380, height: 307, corners: 0,  page: 'trac.html',        colors: 2 }, // trac.: the landing page on a computer
    { src: 'images/tail/3.webp', width: 337, height: 275, corners: 0,  page: 'hamotzi.html',     colors: 3 }, // Hamotzi: the knife and the challah
    { src: 'images/tail/4.webp', width: 166, height: 347, corners: 27, page: 'lets-talk.html',   colors: 4 }, // Lets Talk About It: the app on a phone
    { src: 'images/tail/5.webp', width: 266, height: 402, corners: 0,  page: 'davar-echad.html', colors: 5 }, // Davar Echad: the newspaper
  ];

  const rootStyle = getComputedStyle(document.documentElement);
  const speed = parseFloat(rootStyle.getPropertyValue('--bouncing-picture-speed')); // Figma pixels per second
  const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Every picture, in each half: copies[half][picture]. Only the current picture shows (.is-showing).
  const copies = layers.map((layer) => pictures.map((picture) => {
    const image = document.createElement('img');
    image.className = 'bouncing-picture';
    image.alt = '';
    image.src = picture.src;
    image.decoding = 'sync'; // ready to show at once when its turn comes
    image.style.width = `calc(${picture.width} * var(--u))`;
    image.style.height = `calc(${picture.height} * var(--u))`;
    image.style.borderRadius = `calc(${picture.corners} * var(--u))`;
    layer.appendChild(image);
    // The mouse over the picture (in either half): it freezes in place until the mouse leaves
    image.addEventListener('mouseenter', () => { isFrozen = true; playScrollDownWave(); });
    image.addEventListener('mouseleave', () => { isFrozen = false; });
    // Clicking it: its project's page
    image.addEventListener('click', () => sweepToProject(picture.page));
    return image;
  }));

  // "scroll down" plays its whole wave once (letter-roll.js: "is-rolling" on both its words): on, and off again
  // as soon as the last letter has come up (--roll-time, plus --roll-stagger for each letter before it)
  let waveTimer = null;
  function playScrollDownWave() {
    const scrollDown = [...document.querySelectorAll('.scroll-down')];
    const letters = document.querySelectorAll('.scroll-down .roll-in .roll-letter').length;
    const rollTime = parseFloat(rootStyle.getPropertyValue('--roll-time')) * 1000;
    const stagger = parseFloat(rootStyle.getPropertyValue('--roll-stagger')) * 1000;
    scrollDown.forEach((each) => each.classList.add('is-rolling'));
    clearTimeout(waveTimer);
    waveTimer = setTimeout(() => {
      // back down (unless the mouse is on "scroll down" itself: then its own hover keeps it up)
      scrollDown.forEach((each) => { if (!each.matches(':hover')) each.classList.remove('is-rolling'); });
    }, rollTime + stagger * letters);
  }

  // The project's two halves (its screens in the left and right columns) come in and fill the screen,
  // pushing the two halves of the first screen away (the left column up, the right one down),
  // stay together for a moment, and then the project page opens
  let isSweeping = false;
  function sweepToProject(page) {
    if (isSweeping) return;
    // A picture without a project (the table): no halves to bring in, just open its page
    if (!document.querySelector(`.split-left .screen[href="${page}"]`)) {
      try { sessionStorage.setItem('home-came-from', 'picture'); } catch (error) { /* no storage: never mind */ }
      window.location.href = page;
      return;
    }
    const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (lessMotion) { // for people who asked for less motion: just open it
      try { sessionStorage.setItem('home-came-from', 'picture'); } catch (error) { /* no storage: never mind */ }
      window.location.href = page;
      return;
    }
    isSweeping = true;
    isFrozen = true; // the picture stops where it is
    // Remember that the project was opened from the floating picture: its "More Cool Stuff" brings you back
    // here, to the first screen (nav-slide.js and split-scroll.js read it)
    try { sessionStorage.setItem('home-came-from', 'picture'); } catch (error) { /* no storage: never mind */ }

    const seconds = (name) => parseFloat(rootStyle.getPropertyValue(name)) * 1000; // "1.1s" → 1100
    const height = window.innerHeight;
    const timing = { duration: seconds('--home-sweep-time'), easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' };

    // A layer over the page, with a copy of the project's screen from each column
    const layer = document.createElement('div');
    layer.className = 'home-sweep';
    layer.setAttribute('aria-hidden', 'true');
    const halves = [];
    for (const side of ['left', 'right']) {
      const half = document.createElement('div');
      half.className = `home-sweep-half home-sweep-${side}`;
      const screen = document.querySelector(`.split-${side} .screen[href="${page}"]`);
      if (screen) {
        const copy = screen.cloneNode(true);
        copy.removeAttribute('href');
        copy.querySelectorAll('img').forEach((image) => { image.loading = 'eager'; }); // show its pictures at once
        half.appendChild(copy);
      }
      layer.appendChild(half);
      halves.push(half);
    }
    document.body.appendChild(layer);

    // The left half comes up from under the screen, and the left column goes up with it;
    // the right half comes down from above the screen, and the right column goes down with it
    const [leftHalf, rightHalf] = halves;
    for (const [column, direction] of [['.split-left', -1], ['.split-right', 1]]) {
      const element = document.querySelector(column);
      const now = getComputedStyle(element).transform;
      const from = now === 'none' ? '' : now;
      element.animate([{ transform: from || 'none' }, { transform: `translateY(${direction * height}px) ${from}` }], timing);
    }
    leftHalf.animate([{ transform: `translateY(${height}px)` }, { transform: 'translateY(0)' }], timing);
    const last = rightHalf.animate([{ transform: `translateY(${-height}px)` }, { transform: 'translateY(0)' }], timing);

    // Together for a moment, then the project page
    last.finished.then(() => setTimeout(() => { window.location.href = page; }, seconds('--home-sweep-hold')));
  }

  // Coming back with the browser's back button, the page may be shown as it was left: take the halves away
  window.addEventListener('pageshow', () => {
    document.querySelectorAll('.home-sweep').forEach((layer) => layer.remove());
    document.querySelectorAll('.split-column').forEach((column) => column.getAnimations().forEach((animation) => animation.cancel()));
    isSweeping = false;
    isFrozen = false;
  });

  let isFrozen = false;            // the mouse is over the picture: it stays where it is
  let current = 0;                 // which picture is showing now
  let x = 776, y = 231;            // where its top-left corner is, in Figma pixels (the spot in the first Figma frame)
  let moveX = 1, moveY = 1;        // which way it moves: 1 = right / down, -1 = left / up

  // The size of the whole first screen (both halves together), in Figma pixels
  function screenSize() {
    const unit = window.innerWidth / 1440; // 1 Figma pixel
    const half = layers[0].getBoundingClientRect();
    return { width: 1440, height: half.height / unit, unit };
  }

  // Show the current picture (in both halves, the others hidden) and its colors
  function showPicture() {
    copies.forEach((half) => half.forEach((image, index) => image.classList.toggle('is-showing', index === current)));
    main.dataset.heroPicture = pictures[current].colors;
  }

  // Put the current picture's two copies at its spot (each one relative to its own half)
  function place() {
    const { unit } = screenSize();
    copies[0][current].style.transform = `translate(${x * unit}px, ${y * unit}px)`;          // left half
    copies[1][current].style.transform = `translate(${(x - 720) * unit}px, ${y * unit}px)`;  // right half: 720 further left
  }

  // Keep the picture inside the screen (after it changes size, or the window does)
  function keepInside() {
    const { width, height } = screenSize();
    const picture = pictures[current];
    x = Math.min(Math.max(x, 0), width - picture.width);
    y = Math.min(Math.max(y, 0), height - picture.height);
  }

  showPicture();
  keepInside();
  place();
  if (lessMotion) return; // stays still

  let lastTime = null;
  function move(now) {
    // How far to move: by the time that passed, so it moves at the same speed on every screen
    const seconds = lastTime === null ? 0 : Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;
    if (isFrozen) { requestAnimationFrame(move); return; } // the mouse is over it: don't move
    const step = speed * seconds / Math.SQRT2; // slanted, so a bit less in each direction

    x += moveX * step;
    y += moveY * step;

    // Hit an edge? Bounce back from it
    const { width, height } = screenSize();
    const picture = pictures[current];
    let hit = false;
    if (x <= 0)                             { x = 0; moveX = 1; hit = true; }
    if (x + picture.width >= width)         { x = width - picture.width; moveX = -1; hit = true; }
    if (y <= 0)                             { y = 0; moveY = 1; hit = true; }
    if (y + picture.height >= height)       { y = height - picture.height; moveY = -1; hit = true; }

    // ...and change to the next picture and its colors (once, even when it hits a corner).
    // The new one sits against the same edge, centered where the old one was (then kept inside the screen).
    if (hit) {
      const centerX = x + picture.width / 2, centerY = y + picture.height / 2;
      const hitLeft = x <= 0, hitRight = x + picture.width >= width;
      const hitTop = y <= 0, hitBottom = y + picture.height >= height;
      current = (current + 1) % pictures.length;
      const next = pictures[current];
      x = hitLeft ? 0 : hitRight ? width - next.width : centerX - next.width / 2;
      y = hitTop ? 0 : hitBottom ? height - next.height : centerY - next.height / 2;
      keepInside();
      // If being kept inside put it against another edge too (a bigger picture near a corner),
      // it goes away from that edge as well, as part of the same bounce (and doesn't count as another hit)
      if (x <= 0) moveX = 1;
      if (x + next.width >= width) moveX = -1;
      if (y <= 0) moveY = 1;
      if (y + next.height >= height) moveY = -1;
      place();        // first at its spot...
      showPicture();  // ...then shown, in the same moment
    }

    place();
    requestAnimationFrame(move);
  }
  requestAnimationFrame(move);

  // When the window changes size: keep the picture inside the new screen
  window.addEventListener('resize', () => { keepInside(); place(); });
})();
