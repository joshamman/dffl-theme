/* Every photo the site can swim into: where to look, what floats in it, and the color of its water.
   x, y and size are shares of the screen. d is how far away the words float: 0 far, 1 near. */
window.SCENES = {
  7847: {air: 1, light: 0, focus: .52, tall: .60, pivot: 5, fog: [.50, .66, .90], words: [
    {t: 'DIVE FAR.', x: .70, y: .245, size: .27, fit: .54, d: .05, ink: [1, .94, .76], tall: {x: .54, y: .20, size: .2, fit: .82}},
    {t: 'FIND LIFE.', x: .72, y: .475, size: .26, fit: .5, d: .05, ink: [.91, .365, .094], tall: {x: .54, y: .325, size: .2, fit: .82}}]},
  7881: {light: .55, focus: .5, tall: .58, focusY: .52, fog: [.03, .42, .62], words: [{t: 'ROATÁN', x: .5, y: .335, size: .46, fit: .9, d: .13, tall: {y: .185}}]},
  7862: {light: .45, focus: .5, tall: .54, fog: [.02, .32, .42], words: [{t: '58 FEET', x: .5, y: .2, size: .36, fit: .74, d: .36, tall: {y: .24, fit: .9}}]},
  7869: {light: .15, focus: .52, tall: .54, pivot: 2.2, fog: [.01, .05, .09]},
  7891: {light: .5, focus: .5, tall: .45, fog: [.02, .16, .55], words: [{t: 'ALIVE', x: .5, y: .2, size: .40, fit: .8, d: .27}]},
  7876: {giant: {k: 'sperm', z: 4.6, size: 4.6, y: .0, yTall: .02, speed: .042, quick: 1.05, lean: .30, dim: .42, wait: 10, first: -1, trickTime: 6, cut: .55}, light: 0, focus: .48, tall: .47, fog: [.0, .3, .55], pivot: 4, words: [{t: '56 DIVES', x: .5, y: .23, size: .40, fit: .9, d: .22, tall: {y: .2}}]},
  8066: {giant: {k: 'shark', z: 4.9, size: 4.3, y: .02, yTall: .05, speed: .055, quick: 1.9, lean: .28, dim: .38, wait: 9, first: 1, trickTime: 4}, light: .2, focus: .46, tall: .43, fog: [.05, .45, .52], pivot: 2.4, words: [{t: 'HELLO', x: .5, y: .21, size: .5, fit: .93, d: .33, tall: {y: .24, fit: .8}}]},
  7851: {light: .35, tall: .45}, 7870: {light: .3, tall: .72}, 7880: {light: .5}, 7885: {light: .5, tall: .7}, 7895: {air: 1, light: 0}
};
