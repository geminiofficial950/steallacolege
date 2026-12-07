// Shared by the server layout and the client panel (no "use client": layout.tsx needs the plain string).
export const A11Y_STORAGE_KEY = "stella-a11y-prefs";

// Inline script for layout.tsx: puts the visitor's saved accessibility classes on <html> before the
// first paint, so a page never flashes in the default look first.
export const A11Y_BOOT_SCRIPT = `(function(){try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(
  A11Y_STORAGE_KEY
)})||"{}");var c=document.documentElement.classList;if(p.textSize===1)c.add("a11y-text-1");if(p.textSize===2)c.add("a11y-text-2");if(p.contrast)c.add("a11y-contrast");if(p.underlineLinks)c.add("a11y-links");if(p.readableFont)c.add("a11y-font");if(p.spacing)c.add("a11y-spacing");if(p.stopMotion)c.add("a11y-no-motion");}catch(e){}})();`;
