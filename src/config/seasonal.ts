// Seasonal decorations on the landing page. Dates are month-day in Europe/London, inclusive, and repeat
// every year. Checked in the browser, so they switch on and off without a rebuild.
// Add `?halloween=1`, `?christmas=1` or `?newyear=1` to the URL to preview outside the dates.

export const halloween = { from: "10-01", to: "10-31" };
export const christmas = { from: "11-14", to: "12-31" };
// New Year banner and pop-up for the first two weeks of January.
export const newYear = { from: "01-01", to: "01-14" };
