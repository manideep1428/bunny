import puppeteer from 'puppeteer';

// Deduplicated list of URLs provided by user
const URLS = [
  "https://pixel-orbilt-1934.b-cdn.net/diycraftstvofficial_1775508723_3869569857863997161_52469688584_1.mp4",
  "https://zen-byte-video13.b-cdn.net/diycraftstvofficial_1774882318_3864315207866714574_52469688584_1.mp4",
  "https://nova-flare-2026-pull.b-cdn.net/diycraftstvofficial_1774961500_3864979439751070195_52469688584_1.mp4",
  "https://cryptic-wave-14234f.b-cdn.net/download%20(1).mp4",
  "https://hantan-smith-232.b-cdn.net/diycraftstvofficial_1774956127_3864934341352925357_52469688584_1.mp4"
];




const TOTAL_DURATION_MS = 3 * 60 * 60 * 1000; // 3 hours
const TAB_OPEN_DURATION_MS = 60 * 2000;       // 2 minute
const CYCLE_DELAY_MS = 20000;                   // 20 seconds delay between cycles

async function runCycle(cycleNum: number) {
  console.log(`\n==================================================`);
  console.log(`[Cycle ${cycleNum}] Starting browser at ${new Date().toLocaleTimeString()}`);
  console.log(`==================================================`);

  let browser;
  try {
    // Launch Chromium. headless: false allows viewing the tabs.
    // defaultViewport: null + '--start-maximized' maximizes the window.
    browser = await puppeteer.launch({
      headless: true,
      defaultViewport: null,
      args: ['--start-maximized', '--no-sandbox', '--disable-setuid-sandbox']
    });

    // Reuse the first tab that Puppeteer opens by default
    const pages = await browser.pages();
    const mainPage = pages[0] || await browser.newPage();

    console.log(`[Cycle ${cycleNum}] Loading URL 1 in main tab: ${URLS[0]}`);
    try {
      await mainPage.goto(URLS[0]!, { waitUntil: 'domcontentloaded', timeout: 30000 });
    } catch (err) {
      console.error(`[Cycle ${cycleNum}] Failed to load URL 1: ${(err as Error).message}`);
    }

    // Open rest of URLs in separate tabs
    for (let i = 1; i < URLS.length; i++) {
      const url = URLS[i];
      console.log(`[Cycle ${cycleNum}] Opening new tab and loading URL ${i + 1}: ${url}`);
      try {
        const page = await browser.newPage();
        await page.goto(url!, { waitUntil: 'domcontentloaded', timeout: 30000 });
      } catch (err) {
        console.error(`[Cycle ${cycleNum}] Failed to load URL ${i + 1}: ${(err as Error).message}`);
      }
    }

    console.log(`[Cycle ${cycleNum}] All tabs opened successfully. Keeping open for 2 minute...`);
    await new Promise(resolve => setTimeout(resolve, TAB_OPEN_DURATION_MS));

    console.log(`[Cycle ${cycleNum}] 2 minute elapsed. Closing browser...`);
    await browser.close();
    console.log(`[Cycle ${cycleNum}] Browser closed.`);

  } catch (error) {
    console.error(`[Cycle ${cycleNum}] Error in cycle execution:`, error);
    if (browser) {
      try {
        console.log(`[Cycle ${cycleNum}] Attempting emergency browser shutdown...`);
        await browser.close();
      } catch (closeErr) {
        console.error(`[Cycle ${cycleNum}] Error during emergency shutdown:`, closeErr);
      }
    }
  }
}

async function main() {
  const startTime = Date.now();
  const endTime = startTime + TOTAL_DURATION_MS;
  let cycleNum = 2;

  console.log(`==================================================`);
  console.log(`Chromium Tab Cycling Loop Initialized`);
  console.log(`Start Time: ${new Date(startTime).toLocaleString()}`);
  console.log(`End Time:   ${new Date(endTime).toLocaleString()}`);
  console.log(`Duration:   4 hours`);
  console.log(`Cycle time: 1 minute active per iteration`);
  console.log(`==================================================`);

  while (Date.now() < endTime) {
    const remainingMs = endTime - Date.now();
    const remainingHrs = Math.floor(remainingMs / (1000 * 60 * 60));
    const remainingMins = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));
    console.log(`\nRemaining Time: ${remainingHrs} hours, ${remainingMins} minutes`);

    await runCycle(cycleNum);
    cycleNum++;

    if (Date.now() >= endTime) {
      break;
    }

    console.log(`Waiting ${CYCLE_DELAY_MS / 1000} seconds before next cycle...`);
    await new Promise(resolve => setTimeout(resolve, CYCLE_DELAY_MS));
  }

  console.log(`\n==================================================`);
  console.log(`4-hour execution period complete. Exiting.`);
  console.log(`==================================================`);
}

main().catch(console.error);