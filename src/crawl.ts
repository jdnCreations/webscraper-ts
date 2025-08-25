import { JSDOM } from 'jsdom';

function normalizeURL(url: string): string {
  const myURL = new URL(url);

  if (myURL.pathname[myURL.pathname.length - 1] === '/') {
    return myURL.hostname + myURL.pathname.slice(0, -1);
  }

  return myURL.hostname + myURL.pathname;
}

function getURLsFromHTML(html: string, baseURL: string) {
  var anchorHrefs = [];
  var dom = new JSDOM(html);
  var anchorElements = dom.window.document.querySelectorAll('a');
  for (const anchor of anchorElements) {
    var href = anchor.getAttribute('href');
    if (href) {
      try {
        var url = new URL(href, baseURL);
        anchorHrefs.push(url.toString());
      } catch (error) {
        console.error(error);
      }
    }
  }
  return anchorHrefs;
}

async function getHTML(url: string) {
  try {
    console.log('getHTML: ', url);
    var response = await fetch(url);
    if (response.status >= 400) {
      console.error('Invalid request');
      return;
    }
    if (!response.headers.get('content-type')?.includes('text/html')) {
      console.error('Invalid content-type - must be text/html.');
      return;
    }

    return await response.text();
  } catch (error) {
    console.error(error);
  }
}

async function crawlPage(
  baseURL: string,
  currentURL: string = baseURL,
  pages: Record<string, number> = {}
) {
  var normalized = normalizeURL(currentURL);
  // make sure currentURL has same hostname as baseURL
  var current = new URL(currentURL);
  var base = new URL(baseURL);

  if (current.hostname !== base.hostname) {
    return;
  }

  if (normalized in pages) {
    pages[normalized] += 1;
    return pages;
  } else {
    pages[normalized] = 1;
  }

  var html = await getHTML(currentURL);
  if (!html) {
    console.log('No HTML returned...');
    return pages;
  }
  var urls = getURLsFromHTML(html, baseURL);
  var promises = [];
  for (const url of urls) {
    promises.push(crawlPage(baseURL, url, pages));
  }
  await Promise.all(promises);
  return pages;
}

export { normalizeURL, getURLsFromHTML, getHTML, crawlPage };
