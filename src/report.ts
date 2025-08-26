function printReport(baseURL: string, pages: Record<string, number>) {
  console.log('================================');
  console.log(`REPORT FOR ${baseURL}`);
  console.log('================================');

  var orderedPages = Object.entries(pages).sort(([, v1], [, v2]) => v2 - v1);
  for (const page of orderedPages) {
    console.log(`Found ${page[1]} internal links to ${page[0]}`);
  }
}

export { printReport };
