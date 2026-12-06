'use strict';

const {pathToFileURL} = require('node:url');

const documentURL = 'http://offline.invalid/index.html';

function isExternalRequest(url) {
  return /^https?:/i.test(url) && url !== documentURL;
}

async function openOfflineDocument(page, htmlPath) {
  if (process.env.USBRIN_TEST_OFFLINE_HTTP !== '1') {
    return page.goto(pathToFileURL(htmlPath).href);
  }
  // Only the main document is fulfilled. The context is offline for all other requests.
  await page.route(documentURL, route => route.request().isNavigationRequest()
    ? route.fulfill({path: htmlPath, contentType: 'text/html; charset=utf-8'})
    : route.abort());
  return page.goto(documentURL);
}

module.exports = {isExternalRequest, openOfflineDocument};
