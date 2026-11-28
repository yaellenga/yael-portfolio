// Project page, top area: when "More Cool Stuff" or "Yael Lenga" is clicked,
// the two of them first slide sideways (keeping their height on the screen) toward the middle
// of the window, and only then the browser goes to the page that was clicked.
// They stop where "Cool stuff by" and "Yael Lenga" are on the home page: "More Cool Stuff" ends where
// "Cool stuff by" ends, and "Yael Lenga" starts where the home page's "Yael Lenga" starts
// (--nav-meet-left-end and --nav-meet-right-start in styles.css, in Figma pixels).
// (How long the slide takes is --nav-slide-time in styles.css.)

const moreStuff = document.querySelector('.top-more-stuff');
const myName = document.querySelector('.top-my-name');

// Slide the two sideways to the spots of "Cool stuff by" and "Yael Lenga" on the home page
function slideTogether() {
  // The texts themselves (the links), not their boxes
  const leftText = moreStuff.querySelector('a').getBoundingClientRect();
  const rightText = myName.querySelector('a').getBoundingClientRect();

  // The home page spots, from Figma pixels (a 1440-wide screen) to this window
  const unit = window.innerWidth / 1440;
  const rootStyle = getComputedStyle(document.documentElement);
  const leftEnd = parseFloat(rootStyle.getPropertyValue('--nav-meet-left-end')) * unit;
  const rightStart = parseFloat(rootStyle.getPropertyValue('--nav-meet-right-start')) * unit;

  const leftSpot = leftEnd - leftText.width; // where the left of "More Cool Stuff" goes
  const rightSpot = rightStart;              // where the left of "Yael Lenga" goes

  moreStuff.style.transform = `translateX(${leftSpot - leftText.left}px)`;
  myName.style.transform = `translateX(${rightSpot - rightText.left}px)`;
}

function slideTogetherAndGo(event) {
  // Going to the home page: back to where the project was opened from (split-scroll.js reads it).
  // From the floating picture on the first screen: back to the first screen ("picture").
  // From the split screens: back to this project's screens, not the beginning (e.g. "trac.html").
  if (event.currentTarget.getAttribute('href') === 'index.html') {
    const thisPage = window.location.pathname.split('/').pop(); // e.g. "trac.html"
    try {
      const cameFrom = sessionStorage.getItem('home-came-from');
      sessionStorage.setItem('home-return-to', cameFrom === 'picture' ? 'picture' : thisPage);
    } catch (error) { /* no storage: never mind */ }
  }

  // Let the browser handle it as usual for "open in a new tab" clicks
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  // People who asked their computer for less motion go straight to the page
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  event.preventDefault();
  const address = event.currentTarget.href;

  // They slide toward each other until they touch
  slideTogether();

  // When both of them get there, go to the page.
  // Only the end of their own slide counts: the letters inside them have small animations of their own
  // (when the mouse is over them), and the end of those must not send the page away in the middle of the slide.
  let isGone = false;
  const goToPage = () => {
    if (isGone) return;
    isGone = true;
    window.location.href = address;
  };
  const arrived = new Set();
  for (const item of [moreStuff, myName]) {
    item.addEventListener('transitionend', function onEnd(endEvent) {
      if (endEvent.target !== item || endEvent.propertyName !== 'transform') return;
      item.removeEventListener('transitionend', onEnd);
      arrived.add(item);
      if (arrived.size === 2) goToPage();
    });
  }
  // Just in case the browser doesn't report the end of the slide: go anyway, a moment after it should end
  const slideTime = parseFloat(getComputedStyle(moreStuff).transitionDuration) * 1000;
  setTimeout(goToPage, slideTime + 200);
}

for (const link of document.querySelectorAll('.top-more-stuff a, .top-my-name a')) {
  link.addEventListener('click', slideTogetherAndGo);
}

// Coming back with the browser's Back button: put them back in their places at once (no slide)
window.addEventListener('pageshow', () => {
  for (const item of [moreStuff, myName]) {
    item.style.transition = 'none';
    item.style.transform = '';
    item.offsetWidth; // makes the browser apply it now
    item.style.transition = '';
  }
});
