/* ==========================================================================
   ESTATEHUB — GLOBAL ENTRY POINT
   ========================================================================== */

import { renderSiteChrome } from './components/layout.js';
import { initPreloader, initPageMotion } from './utils/motion.js';
import { initHomePage } from './pages/home.js';
import { initPropertiesPage } from './pages/properties.js';
import { initPropertyDetailsPage } from './pages/propertyDetails.js';
import { initContactPage } from './pages/contact.js';

document.addEventListener('DOMContentLoaded', async () => {
  const page = document.body.dataset.page || 'home';
  const overHero = page === 'home' || page === 'property-details';

  renderSiteChrome({ activePage: page, overHero });

  if (page === 'home') {
    initHomePage();
  } else if (page === 'properties') {
    initPropertiesPage();
  } else if (page === 'property-details') {
    initPropertyDetailsPage();
  } else if (page === 'contact') {
    initContactPage();
  }

  await initPreloader();
  initPageMotion();
});
