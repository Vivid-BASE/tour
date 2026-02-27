/**
 * NEXUS SOLUTIONS - Spreadsheet Loader (Disabled)
 * Samples site uses static content. integration disabled.
 */

const SpreadsheetLoader = (function () {
  'use strict';
  return {
    init: () => { console.log('[SpreadsheetLoader] Disabled for sample site.'); },
    loadData: async () => null,
    setEndpoint: () => { },
    convertGoogleDriveUrl: (url) => url,
    renderLocalGuide: () => { },
    renderWorks: () => { },
    renderCEODaily: () => { }
  };
})();

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', SpreadsheetLoader.init);
} else {
  SpreadsheetLoader.init();
}
