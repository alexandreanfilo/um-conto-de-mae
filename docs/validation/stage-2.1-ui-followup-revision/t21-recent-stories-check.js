async (page) => {
  const errors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.setViewportSize({ width: 1280, height: 800 });
  const listResponse = page.waitForResponse((response) =>
    response.url().includes('/api/v1/stories?page=1') &&
    response.url().includes('pageSize=7') && response.status() === 200);
  await page.goto('http://localhost:8081');
  const response = await listResponse;
  const list = await response.json();
  if (list.page !== 1 || list.pageSize !== 7 || list.items.length !== 7) {
    throw Error(`The real recent catalog window is wrong: ${JSON.stringify(list)}`);
  }
  const dates = list.items.map((story) => Date.parse(story.publishedAt));
  if (dates.some((date, index) => index > 0 && date > dates[index - 1])) {
    throw Error('The real catalog results are not newest first');
  }
  await page.getByText('Pronto para ouvir').waitFor();
  const artwork = page.getByLabel(`Ilustração de ${list.items[0].title}`).first();
  const desktopPadding = await artwork.evaluate((element) => {
    const art = element.getBoundingClientRect();
    const card = element.parentElement.getBoundingClientRect();
    return { left: art.left - card.left, top: art.top - card.top };
  });
  if (desktopPadding.left < 10 || desktopPadding.top < 10) {
    throw Error(`Featured desktop content touches the frame: ${JSON.stringify(desktopPadding)}`);
  }
  await page.screenshot({ path: '/tmp/.playwright-mcp/t21-desktop-featured.png' });
  const heading = page.getByRole('heading', { name: 'Mais histórias pra descobrir' });
  await heading.scrollIntoViewIfNeeded();
  const titleFrame = await heading.evaluate((element) => {
    const headingBounds = element.getBoundingClientRect();
    const frameBounds = element.parentElement.getBoundingClientRect();
    return { border: getComputedStyle(element.parentElement).borderWidth,
      background: getComputedStyle(element.parentElement).backgroundColor,
      centerOffset: Math.abs((headingBounds.left + headingBounds.right) / 2 -
        (frameBounds.left + frameBounds.right) / 2) };
  });
  if (titleFrame.border !== '1px' || titleFrame.background !== 'rgba(0, 0, 0, 0)' ||
      titleFrame.centerOffset > 1) {
    throw Error(`Supporting title is not a centered transparent pill: ${JSON.stringify(titleFrame)}`);
  }
  const cardLabels = await page.locator('[role="button"][aria-label^="Abrir "]')
    .evaluateAll((elements) => elements.map((element) => element.getAttribute('aria-label'))
      .filter((label) => label !== 'Abrir reprodutor completo'));
  const expected = list.items.slice(1).map((story) => `Abrir ${story.title}`);
  if (JSON.stringify(cardLabels) !== JSON.stringify(expected)) {
    throw Error(`The six newest supporting cards differ: ${JSON.stringify({ cardLabels, expected })}`);
  }
  if (await page.getByRole('button', { name: /Anterior|Próxima/ }).count()) {
    throw Error('Catalog pagination controls remain');
  }
  await page.screenshot({ path: '/tmp/.playwright-mcp/t21-desktop-supporting.png' });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://localhost:8081');
  await page.getByText('Pronto para ouvir').waitFor();
  const mobilePadding = await page.getByLabel(`Ilustração de ${list.items[0].title}`)
    .first().evaluate((element) => {
      const art = element.getBoundingClientRect();
      const card = element.parentElement.getBoundingClientRect();
      return { left: art.left - card.left, top: art.top - card.top };
    });
  if (mobilePadding.left < 10 || mobilePadding.top < 10 ||
      await page.evaluate(() => document.documentElement.scrollWidth) !== 390) {
    throw Error(`Featured mobile padding or width is wrong: ${JSON.stringify(mobilePadding)}`);
  }
  await page.screenshot({ path: '/tmp/.playwright-mcp/t21-mobile-featured.png' });
  const input = page.getByRole('textbox', { name: 'Buscar histórias' });
  await input.fill('  piquenique  ');
  const searchResponse = page.waitForResponse((item) =>
    item.url().includes('q=piquenique') && item.url().includes('pageSize=7') &&
    item.status() === 200);
  await input.press('Enter');
  if ((await (await searchResponse).json()).total !== 1) {
    throw Error('Search did not retain the seven-result window');
  }
  const combined = page.waitForResponse((item) =>
    item.url().includes('q=piquenique') && item.url().includes('emotion=playful') &&
    item.url().includes('pageSize=7') && item.status() === 200);
  await page.getByRole('button', { name: 'Emoção: Brincalhona' }).click();
  if ((await (await combined).json()).total !== 0) {
    throw Error('Query and category did not combine in the seven-result window');
  }
  await page.getByText('Nenhuma história encontrada para esta busca ou filtro.').waitFor();
  if (await page.getByRole('button', { name: /Anterior|Próxima/ }).count() || errors.length) {
    throw Error(`Pagination or console errors remain: ${JSON.stringify(errors)}`);
  }
  return { pageSize: list.pageSize, newest: list.items[0].title,
    supporting: cardLabels, desktopPadding, mobilePadding, titleFrame,
    searchTotal: 1, combinedTotal: 0, consoleErrors: errors.length };
}
