/* Actual raised CAD gallery. Start at its declared angle, not a stale TOP/detail selection. */
(()=>{
  'use strict';
  const actualAngle = new Set(['mixed','classic','varied']);
  for (const section of document.querySelectorAll('.raised-model')) {
    const buttons = [...section.querySelectorAll('[data-angle-style]')];
    const figures = [...section.querySelectorAll('[data-angle-image]')];
    if (!figures.length) continue; // standalone image: never hide an existing visible render
    const hasFigure = style => figures.some(f => f.dataset.angleImage === style);
    const available = buttons.filter(b => hasFigure(b.dataset.angleStyle));
    const valid = style => available.some(b => b.dataset.angleStyle === style);
    const preferred = section.dataset.angleDefault;
    const initial =
      (actualAngle.has(preferred) && valid(preferred) && preferred) ||
      (valid('mixed') && 'mixed') ||
      available.find(b => actualAngle.has(b.dataset.angleStyle))?.dataset.angleStyle ||
      (valid(preferred) && preferred) ||
      available[0]?.dataset.angleStyle ||
      figures.find(f => actualAngle.has(f.dataset.angleImage))?.dataset.angleImage ||
      figures[0].dataset.angleImage;
    function render(style) {
      if (!hasFigure(style)) return;
      for (const button of buttons)
        button.setAttribute('aria-pressed',String(button.dataset.angleStyle === style));
      for (const figure of figures)
        figure.hidden = figure.dataset.angleImage !== style;
    }
    render(initial);
    for (const button of available)
      button.addEventListener('click',()=>render(button.dataset.angleStyle));
  }
})();
