// Class contracts for the header and footer links. `min-h-11` (44px) only applies to a box that is not
// inline, so the display mode lives in the same constant: the pair cannot be separated by a later edit.
const CHROME_LINK_BASE = 'inline-flex min-h-11 items-center';

export const CHROME_NAV_LINK = `${CHROME_LINK_BASE} text-sm font-medium transition-colors hover:text-primary`;

export const CHROME_MUTED_LINK = `${CHROME_LINK_BASE} text-sm text-muted-foreground transition-colors hover:text-foreground`;

// `min-w-0` lets the brand shrink inside the header row; the ellipsis belongs to the inner label,
// because `text-overflow` does not apply to a flex container.
export const CHROME_BRAND_LINK = `${CHROME_LINK_BASE} min-w-0 gap-2`;

export const CHROME_BRAND_LABEL = 'truncate text-xl font-bold';
