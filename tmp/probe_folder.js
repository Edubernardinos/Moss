(() => {
  const f = document.querySelector('.nav-files-container > div > .nav-folder');
  const t = f && f.querySelector('.nav-folder-title');
  const ic = t && t.querySelector('.collapse-icon');
  const cs = f && getComputedStyle(f);
  const ci = ic && getComputedStyle(ic, '::before');
  const out = {
    folderClass: f && f.className,
    bg: cs && cs.backgroundColor,
    bd: cs && [cs.borderTopWidth, cs.borderTopStyle, cs.borderTopColor].join(' '),
    rad: cs && cs.borderRadius,
    shadow: cs && cs.boxShadow,
    titleColor: t && getComputedStyle(t).color,
    titleWeight: t && getComputedStyle(t).fontWeight,
    iconBeforeContent: ci && ci.content,
    iconBeforeMask: ci && (ci.maskImage || ci.webkitMaskImage),
    iconBeforeSize: ci && [ci.width, ci.height, ci.maskSize || ci.webkitMaskSize].join(' '),
    iconBeforeBg: ci && ci.backgroundColor,
    iconBeforeDisplay: ci && ci.display,
    svgDisplay: ic && ic.querySelector('svg') && getComputedStyle(ic.querySelector('svg')).display,
    childFiles: [...document.querySelectorAll('.nav-folder-children .nav-file-title')].slice(0, 2).map((e) => {
      const c = getComputedStyle(e);
      const inner = e.querySelector('.nav-file-title-content');
      const ic2 = inner && getComputedStyle(inner);
      return { color: c.color, bg: c.backgroundColor, innerBg: ic2 && ic2.backgroundColor, innerBd: ic2 && ic2.border, innerPad: ic2 && ic2.padding };
    }),
  };
  return JSON.stringify(out, null, 1);
})()
