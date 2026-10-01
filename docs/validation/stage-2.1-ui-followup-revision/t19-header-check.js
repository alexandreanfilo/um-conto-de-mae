async (page) => {
  const output = {};
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://localhost:8081');
  await page.getByText('Pronto para ouvir').waitFor();
  const day = page.getByRole('radio', { name: 'Modo diurno' });
  const night = page.getByRole('radio', { name: 'Modo noturno' });
  const eyebrow = page.getByText('Encontre uma história');
  const dayBounds = await day.boundingBox();
  const nightBounds = await night.boundingBox();
  if (!dayBounds || !nightBounds || dayBounds.height < 44 || nightBounds.height < 44) {
    throw Error('Appearance controls are below the 44px target');
  }
  await day.focus();
  const focusOutline = await day.evaluate((element) => getComputedStyle(element).outlineStyle);
  if (focusOutline === 'none') throw Error('Appearance keyboard focus is hidden');
  const appearanceStyles = await day.evaluate((element) => ({
    background: getComputedStyle(element).backgroundColor,
    border: getComputedStyle(element).borderWidth,
    icon: element.textContent,
    selected: element.getAttribute('aria-checked'),
    textColor: getComputedStyle(element.querySelector('div:last-child')).color,
  }));
  const eyebrowStyle = await eyebrow.evaluate((element) => ({
    border: getComputedStyle(element.parentElement).borderWidth,
    background: getComputedStyle(element.parentElement).backgroundColor,
  }));
  if (!appearanceStyles.icon.includes('☀') || appearanceStyles.background !== 'rgba(0, 0, 0, 0)' ||
      appearanceStyles.border !== '1px' || appearanceStyles.selected !== 'true' ||
      eyebrowStyle.border !== '1px' || eyebrowStyle.background !== 'rgba(0, 0, 0, 0)') {
    throw Error(`Day header styling differs: ${JSON.stringify({ appearanceStyles, eyebrowStyle })}`);
  }
  await night.click();
  const nightStyles = await night.evaluate((element) => ({
    background: getComputedStyle(element).backgroundColor,
    border: getComputedStyle(element).borderWidth,
    icon: element.textContent,
    selected: element.getAttribute('aria-checked'),
    textColor: getComputedStyle(element.querySelector('div:last-child')).color,
  }));
  if (!nightStyles.icon.includes('☾') || nightStyles.background !== 'rgba(0, 0, 0, 0)' ||
      nightStyles.border !== '1px' || nightStyles.selected !== 'true' ||
      nightStyles.textColor === appearanceStyles.textColor) {
    throw Error(`Night header styling differs: ${JSON.stringify(nightStyles)}`);
  }
  if (await page.getByRole('button', { name: 'Área do responsável' }).count()) {
    throw Error('Top adult account button remains');
  }
  await page.getByRole('toolbar', { name: 'Navegação principal' })
    .getByRole('button', { name: 'Responsável' }).click();
  await page.getByRole('textbox', { name: 'E-mail' }).waitFor();
  await page.getByRole('toolbar', { name: 'Navegação principal' })
    .getByRole('button', { name: 'Histórias' }).click();
  await page.getByText('Encontre uma história').waitFor();
  output.mobile = { appearanceStyles, nightStyles, eyebrowStyle,
    focusOutline, width: await page.evaluate(() => document.documentElement.scrollWidth) };
  if (output.mobile.width !== 390) throw Error('Mobile page overflows');
  await page.screenshot({ path: '/tmp/.playwright-mcp/t19-mobile-night.png' });

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('http://localhost:8081');
  await page.getByText('Pronto para ouvir').waitFor();
  if (await page.getByRole('button', { name: 'Área do responsável' }).count()) {
    throw Error('Desktop top adult account button remains');
  }
  await page.getByRole('link', { name: 'Área do responsável' }).click();
  await page.getByRole('textbox', { name: 'E-mail' }).waitFor();
  await page.getByRole('button', { name: 'Voltar ao catálogo' }).click();
  await page.getByText('Encontre uma história').waitFor();
  output.desktopWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  if (output.desktopWidth !== 1280) throw Error('Desktop page overflows');
  await page.goto('http://localhost:8081');
  await page.getByText('Pronto para ouvir').waitFor();
  await page.screenshot({ path: '/tmp/.playwright-mcp/t19-desktop-day.png' });
  return output;
}
