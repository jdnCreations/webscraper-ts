import { crawlSiteAsync } from './crawl';
import { printReport } from './report';

const MAXCONCURRENCY = 5;

async function main() {
  const args = process.argv.slice(2);
  if (args.length < 1) {
    console.error('Invalid argument, requires a single url.');
    process.exit(1);
  }

  if (args.length > 1) {
    console.error('Invalid argument, requires a single url.');
    process.exit(1);
  }

  var baseURL = args[0];
  try {
    new URL(baseURL);
  } catch {
    console.error('Invalid argument, must be a valid URL.');
    process.exit(1);
  }

  console.log(`Starting crawler at: ${baseURL}...`);
  try {
    const pages = await crawlSiteAsync(baseURL, MAXCONCURRENCY);
    printReport(baseURL, pages);
  } catch (error) {
    console.error(error);
  }
}

main();
