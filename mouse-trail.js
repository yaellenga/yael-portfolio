// About page and the 404 page: a tail of the page's mouse picture that follows the mouse
// (data-trail="about" or data-trail="404" on the area: which picture, from the list below).
// (The home page had a tail of project photos too; now it has a floating picture instead: bouncing-picture.js.)
// While the mouse moves over the area, a picture is left behind it every time it has moved far enough
// that the new picture covers only --mouse-trail-overlap of the one before.
// Each stays --mouse-trail-stay-time, then fades away (--mouse-trail-fade-time).
// A picture that falls behind the text (on the about page: the text about me and "reach out:") shows at
// 35% (.is-behind-text in styles.css). It is checked against the lines of text themselves,
// so the space around the text doesn't count.
// Only with a real mouse (not on touch screens), and not for people who asked for less motion.

(function () {
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!canHover || lessMotion) return;

  const trails = [...document.querySelectorAll('.mouse-trail')]; // the layer the pictures go in, under the text
  const areas = [...document.querySelectorAll('.mouse-trail-area')]; // where the mouse leaves a tail

  if (areas.length === 0) return;
  const rootStyle = getComputedStyle(document.documentElement);

  // The tail's picture: the page's mouse picture, as big as the mouse (.cursor-about / .cursor-404 in styles.css):
  // its width (in Figma pixels) and its width ÷ height
  const pictures = {
    'about': { src: 'images/cursor-about.webp', width: 65, ratio: 195 / 303, behindText: '.about-info' },
    '404':   { src: 'images/cursor-404.webp',   width: 61, ratio: 183 / 273 },
  };
  const photos = [pictures[areas[0].dataset.trail] || pictures.about];
  const textBoxes = photos[0].behindText ? [...document.querySelectorAll(photos[0].behindText)] : [];

  // The lines of text (each line's own box, just around its letters), on the screen now
  function textLines() {
    const lines = [];
    for (const box of textBoxes) {
      const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (!node.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        lines.push(...range.getClientRects());
      }
    }
    return lines;
  }

  // Does a picture at this spot (centered at x, y) cover any of the letters?
  function isBehindText(x, y, width, height) {
    const left = x - width / 2, right = x + width / 2, top = y - height / 2, bottom = y + height / 2;
    return textLines().some(line => line.left < right && line.right > left && line.top < bottom && line.bottom > top);
  }
  const overlap = parseFloat(rootStyle.getPropertyValue('--mouse-trail-overlap')); // share that overlaps
  const stayTime = parseFloat(rootStyle.getPropertyValue('--mouse-trail-stay-time')) * 1000;

  let next = 0;       // which photo comes next
  let last = null;    // where the last photo was left: { x, y, width, height }

  // Load the photos ahead of time, so they show at once
  for (const photo of photos) new Image().src = photo.src;

  // The size of the next photo on the screen
  function nextSize() {
    const unit = window.innerWidth / 1440; // 1 Figma pixel
    const width = photos[next].width * unit;
    return { width, height: width / photos[next].ratio };
  }

  // Leave the next photo, centered at x, y
  function leavePhoto(x, y) {
    const { width, height } = nextSize();

    // The picture in each tail layer, placed relative to the layer
    for (const trail of trails) {
      const half = trail.getBoundingClientRect();
      const image = document.createElement('img');
      image.className = 'mouse-trail-photo';
      image.src = photos[next].src;
      image.alt = '';
      image.style.width = `${width}px`;
      image.style.left = `${x - width / 2 - half.left}px`;
      image.style.top = `${y - height / 2 - half.top}px`;
      if (textBoxes.length && isBehindText(x, y, width, height)) image.classList.add('is-behind-text');
      trail.appendChild(image);

      // After it has stayed long enough: fade it away, then remove it
      setTimeout(() => {
        image.classList.add('is-fading');
        image.addEventListener('transitionend', () => image.remove(), { once: true });
      }, stayTime);
    }

    last = { x, y, width, height };
    next = (next + 1) % photos.length;
  }

  // How long a photo is in the direction (dx, dy): its width when moving sideways,
  // its height when moving up or down, and in between for slanted moves
  function lengthThatWay(photo, dx, dy) {
    return Math.min(
      dx === 0 ? Infinity : photo.width / Math.abs(dx),
      dy === 0 ? Infinity : photo.height / Math.abs(dy)
    );
  }

  window.addEventListener('mousemove', (event) => {
    const isOverFirstScreen = areas.some(area => area.contains(event.target));
    if (!isOverFirstScreen) { last = null; return; } // left the first screen: the tail starts again next time

    const x = event.clientX;
    const y = event.clientY;
    if (!last) { leavePhoto(x, y); return; }

    // The direction the mouse moved
    let dx = x - last.x;
    let dy = y - last.y;
    const distance = Math.hypot(dx, dy);
    if (distance === 0) return;
    dx /= distance;
    dy /= distance;

    // Leave photos along the way, as long as the mouse is far enough for the next one.
    // From the middle of one photo to the middle of the next: half of each, minus the overlap
    // (--mouse-trail-overlap of the smaller of the two, in that direction).
    const startX = last.x;
    const startY = last.y;
    let traveled = 0;
    while (true) {
      const lastLength = lengthThatWay(last, dx, dy);
      const nextLength = lengthThatWay(nextSize(), dx, dy);
      const step = (lastLength + nextLength) / 2 - overlap * Math.min(lastLength, nextLength);
      if (traveled + step > distance) break;
      traveled += step;
      leavePhoto(startX + dx * traveled, startY + dy * traveled);
    }
  });
})();
