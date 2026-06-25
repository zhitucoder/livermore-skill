const { chromium } = require('playwright');
const path = require('path');
const { execSync } = require('child_process');

(async () => {
  const htmlPath = path.resolve(__dirname, '../assets/hero-animation.html');
  const videoDir = path.resolve(__dirname, '../_temp');
  const gifPath = path.resolve(__dirname, '../assets/hero.gif');

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1200, height: 600 },
    recordVideo: {
      dir: videoDir,
      size: { width: 1200, height: 600 }
    }
  });

  const page = await context.newPage();
  await page.goto(`file://${htmlPath}`);

  await page.waitForTimeout(6000);

  await context.close();
  await browser.close();

  const fs = require('fs');
  const files = fs.readdirSync(videoDir).filter(f => f.endsWith('.webm'));
  if (files.length === 0) {
    console.error('No video file found');
    process.exit(1);
  }
  const videoPath = path.join(videoDir, files[files.length - 1]);

  console.log('Converting video to GIF...');
  execSync(`ffmpeg -y -i "${videoPath}" -vf "fps=15,scale=800:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse" -loop 0 "${gifPath}"`, { stdio: 'inherit' });

  console.log(`GIF saved to: ${gifPath}`);

  fs.unlinkSync(videoPath);
  fs.rmdirSync(videoDir, { recursive: true });
})();
