async (page) => {
  const errors = [];
  const failed = [];
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('requestfailed', (request) => failed.push(request.url()));
  const captures = [];
  for (const width of [390, 1280]) {
    for (const appearance of ['day', 'night']) {
      const height = width === 390 ? 844 : 800;
      await page.setViewportSize({ width, height });
      const response = page.waitForResponse((item) => item.url().includes('/api/v1/stories?page=1') && item.status() === 200);
      await page.goto('http://localhost:8081');
      const list = await (await response).json();
      await page.getByText('Pronto para ouvir').waitFor();
      if (appearance === 'night') await page.getByRole('radio', { name: 'Modo noturno' }).click();
      await page.waitForFunction((theme) => {
        const image = document.querySelector('img[alt="Um Conto de Mãe"]');
        return image?.complete && image.naturalWidth === 1024 && image.currentSrc.includes(`stitch-logo-${theme}`);
      }, appearance);
      const logo = page.getByAltText('Um Conto de Mãe');
      const image = await logo.evaluate((element) => ({
        src: element.currentSrc, loaded: element.complete && element.naturalWidth === 1024 && element.naturalHeight === 1024,
        width: element.getBoundingClientRect().width,
      }));
      if (!image.loaded || !image.src.includes(`stitch-logo-${appearance}`) ||
          (width === 390 && image.width !== 56) || (width === 1280 && image.width !== 76)) {
        throw Error(`The local ${appearance} logo did not render at ${width}px: ${JSON.stringify(image)}`);
      }
      if (await page.getByRole('button', { name: 'Área do responsável' }).count()) throw Error('Top adult button remains');
      if (await page.evaluate(() => document.documentElement.scrollWidth) !== width) throw Error(`Horizontal overflow at ${width}px`);
      const prefix = `t23-${width === 390 ? 'mobile' : 'desktop'}-${appearance}`;
      await page.screenshot({ path: `/tmp/.playwright-mcp/${prefix}-viewport.png` });
      await page.setViewportSize({ width, height: width === 390 ? 3300 : 1800 });
      await page.screenshot({ path: `/tmp/.playwright-mcp/${prefix}-full.png` });
      captures.push({ prefix, logo: image.src.split('/').pop(), published: list.items.length });
    }
  }
  if (errors.length || failed.length) throw Error(`Console or failed requests: ${JSON.stringify({ errors, failed })}`);
  return { captures, consoleErrors: errors.length, failedRequests: failed.length };
}
