import { JSDOM } from 'jsdom';
import pLimit, { LimitFunction } from 'p-limit';

async function crawlSiteAsync(baseURL: string, maxConcurrency: number) {
  var crawler = new ConcurrentCrawler(baseURL, maxConcurrency);
  await crawler.crawl();
  return crawler.pages;
}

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

class ConcurrentCrawler {
  baseURL: string;
  pages: Record<string, number>;
  limit: LimitFunction;

  constructor(baseURL: string, maxConcurrency: number) {
    this.baseURL = baseURL;
    this.pages = {};
    this.limit = pLimit(maxConcurrency);
  }

  async crawl() {
    await this.crawlPage(this.baseURL);
    return this.pages;
  }

  private addPageVisit(normalizedURL: string): boolean {
    if (normalizedURL in this.pages) {
      this.pages[normalizedURL] += 1;
      return false;
    } else {
      this.pages[normalizedURL] = 1;
      return true;
    }
  }

  private async getHTML(url: string): Promise<string> {
    return await this.limit(async () => {
      try {
        var response = await fetch(url);
      } catch (err) {
        throw new Error(`Got Network error: ${(err as Error).message}`);
      }
      if (response.status >= 400) {
        throw new Error('Invalid request');
      }
      if (!response.headers.get('content-type')?.includes('text/html')) {
        throw new Error('Invalid content-type.');
      }
      return response.text();
    });
  }

  private async crawlPage(currentURL: string): Promise<void> {
    var normalised = normalizeURL(currentURL);
    var current = new URL(currentURL);
    var base = new URL(this.baseURL);

    if (current.hostname !== base.hostname) {
      return;
    }
    var newPage = this.addPageVisit(normalised);
    if (!newPage) {
      return;
    }
    try {
      var html = await this.getHTML(currentURL);
    } catch (err) {
      console.log(`${(err as Error).message}`);
      return;
    }
    var urls = getURLsFromHTML(html, currentURL);
    var promises = [];
    for (const url of urls) {
      console.log(`Crawling page ${url}`);
      promises.push(this.crawlPage(url));
    }
    await Promise.all(promises);
  }
}

export { normalizeURL, getURLsFromHTML, crawlSiteAsync };
