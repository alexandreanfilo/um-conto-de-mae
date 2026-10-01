async (page) => {
  const errors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://localhost:8081');
  await page.getByText('Pronto para ouvir').waitFor();
  const microphone = page.locator('[data-testid="search-microphone"]');
  if (await microphone.count() !== 1 ||
      await microphone.getAttribute('role') === 'button') {
    throw Error('The microphone is missing, duplicated or actionable');
  }
  const micStyle = await microphone.evaluate((element) => ({
    background: getComputedStyle(element).backgroundImage,
    width: element.getBoundingClientRect().width,
    height: element.getBoundingClientRect().height,
    radius: getComputedStyle(element).borderRadius,
  }));
  if (!micStyle.background.includes('linear-gradient') || micStyle.width !== 44 ||
      micStyle.height !== 44 || micStyle.radius !== '12px') {
    throw Error(`The left microphone capsule is wrong: ${JSON.stringify(micStyle)}`);
  }
  const searchButton = page.getByRole('button', { name: 'Buscar histórias' });
  const searchStyle = await searchButton.evaluate((element) => ({
    background: getComputedStyle(element).backgroundColor,
    border: getComputedStyle(element).borderWidth,
    hasLens: Boolean(element.querySelector('div')),
    bounds: element.getBoundingClientRect().toJSON(),
  }));
  if (!searchStyle.hasLens || searchStyle.background === 'rgb(232, 141, 103)' ||
      searchStyle.bounds.width < 44 || searchStyle.bounds.height < 44) {
    throw Error(`The right search button colors or target are wrong: ${JSON.stringify(searchStyle)}`);
  }
  const category = page.getByRole('button', { name: 'Emoção: Brincalhona' });
  const unselected = await category.evaluate((element) => ({
    background: getComputedStyle(element).backgroundColor,
    border: getComputedStyle(element).borderColor,
    text: getComputedStyle(element.querySelector('div')).color,
  }));
  if (unselected.background !== 'rgba(0, 0, 0, 0)') {
    throw Error(`The unselected category is filled: ${JSON.stringify(unselected)}`);
  }
  const filterResponse = page.waitForResponse((response) =>
    response.url().includes('emotion=playful') && response.status() === 200);
  await category.click();
  await filterResponse;
  const selected = await category.evaluate((element) => ({
    background: getComputedStyle(element).backgroundColor,
    border: getComputedStyle(element).borderColor,
    text: getComputedStyle(element.querySelector('div')).color,
    pressed: element.getAttribute('aria-pressed'),
  }));
  if (selected.background !== 'rgba(0, 0, 0, 0)' ||
      selected.border === unselected.border || selected.text === unselected.text ||
      selected.pressed !== 'true') {
    throw Error(`The selected category style or state is wrong: ${JSON.stringify(selected)}`);
  }
  const input = page.getByRole('textbox', { name: 'Buscar histórias' });
  await input.fill(' piquenique ');
  const combined = page.waitForResponse((response) =>
    response.url().includes('q=piquenique') && response.url().includes('emotion=playful') &&
    response.status() === 200);
  await input.press('Enter');
  if ((await (await combined).json()).total !== 0) throw Error('Enter did not combine query and category');
  await page.getByText('Nenhuma história encontrada para esta busca ou filtro.').waitFor();
  await category.click();
  await page.getByRole('button', { name: 'Ver detalhes' }).waitFor();
  await input.fill('unlikely-match-20261001');
  const noMatch = page.waitForResponse((response) =>
    response.url().includes('q=unlikely-match-20261001') && response.status() === 200);
  await searchButton.click();
  if ((await (await noMatch).json()).total !== 0) throw Error('Search button did not submit the real query');
  await page.getByRole('button', { name: 'Limpar busca' }).click();
  await page.getByText('Pronto para ouvir').waitFor();
  if (await page.evaluate(() => document.documentElement.scrollWidth) !== 390) {
    throw Error('Mobile page overflows');
  }
  await page.screenshot({ path: '/tmp/.playwright-mcp/t20-mobile-day.png' });

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('http://localhost:8081');
  await page.getByText('Pronto para ouvir').waitFor();
  if (await page.evaluate(() => document.documentElement.scrollWidth) !== 1280) {
    throw Error('Desktop page overflows');
  }
  await page.screenshot({ path: '/tmp/.playwright-mcp/t20-desktop-day.png' });
  if (errors.length) throw Error(`Unexpected console errors: ${JSON.stringify(errors)}`);
  return { micStyle, searchStyle, unselected, selected, errors: errors.length };
}
