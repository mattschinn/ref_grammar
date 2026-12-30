// The cast of the front page's opening. Plain data.
//
// The order of events (tumble.js): the name stands there in letters, with three ways on under
// it, and nothing moves until the letters are clicked. Then a coconut drops and knocks them
// loose, and they fall off the page; meanwhile a bit of tail comes down from above, thinks
// about it, and goes back up. Click the coconut and a monkey drops, sits there, and shrugs, as
// everything it knocked loose comes down after it and falls on past, out of view, the paper
// changing colour and the page's three columns being ruled as it goes. The word feed lands in
// the middle column last, and the two hosts walk on in the outer ones.

/** What comes down after the monkey: drawings from src/word-art that read well while spinning. */
export const LOOSE = [
  'banana', 'carrot', 'ice-cream', 'egg', 'toast', 'coffee', 'juice', 'salt', 'mint', 'vanilla', 'lunch', 'soy-sauce',
  'dairy', 'decaf', 'car', 'violin', 'bed', 'home', 'school', 'money', 'bird', 'dining-table', 'coconut',
];
/** count: how many things come down; seconds: from the first to the last. */
export const DELUGE = { count: 50, seconds: 3.4 };

/** The two hosts. tall: standing height as a share of the view's height; top: how far above the feet their bubble sits, in standing heights. */
export const HOSTS = [
  { id: 'lessons', who: 'moose', side: -1, tall: 0.44, top: 1.24 },
  { id: 'read', who: 'puffin', side: 1, tall: 0.37, top: 1.08, book: true },
];
