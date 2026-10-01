async (page) => {
  const consoleErrors = [];
  const mediaRequests = [];
  page.on('console', (message) => {
    if (message.type() === 'error') {
      consoleErrors.push({ text: message.text(), url: message.location().url });
    }
  });
  page.on('request', (request) => {
    if (request.url().includes('/api/v1/audio/')) mediaRequests.push(request.url());
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://localhost:8081');
  const navigation = page.getByRole('toolbar', { name: 'Navegação principal' });
  await navigation.waitFor();
  await page.getByText('Pronto para ouvir').waitFor();
  const mobileFonts = await page.evaluate(() => {
    const heading = [...document.querySelectorAll('h1')]
      .find((element) => element.textContent.includes('Bom dia'));
    const description = [...document.querySelectorAll('div')]
      .find((element) => element.textContent === 'Histórias delicadas para imaginar, descobrir e compartilhar.');
    const input = document.querySelector('input[placeholder]');
    const action = document.querySelector('[role="radio"][aria-label="Modo diurno"]')
      .querySelector('div');
    return {
      heading: getComputedStyle(heading).fontFamily,
      description: getComputedStyle(description).fontFamily,
      input: getComputedStyle(input).fontFamily,
      action: getComputedStyle(action).fontFamily,
    };
  });
  if (!mobileFonts.heading.includes('PlusJakartaSans') ||
      !mobileFonts.action.includes('PlusJakartaSans') ||
      !mobileFonts.description.includes('NunitoSans') ||
      !mobileFonts.input.includes('NunitoSans')) {
    throw Error(`Mobile typography does not match Stitch: ${JSON.stringify(mobileFonts)}`);
  }
  if (mediaRequests.length !== 0) throw Error('The paused preview requested media');
  const navBounds = await navigation.boundingBox();
  const dockBounds = await page.getByRole('progressbar').evaluate((element) =>
    element.parentElement.parentElement.getBoundingClientRect().toJSON(),
  );
  if (!navBounds || dockBounds.bottom > navBounds.y) throw Error('Dock overlaps navigation');
  if (await page.evaluate(() => document.documentElement.scrollWidth) !== 390) {
    throw Error('Mobile document exceeds viewport width');
  }
  const smallControls = await page.locator('button,[role=button],[role=radio]').evaluateAll((nodes) =>
    nodes.filter((element) => {
      const bounds = element.getBoundingClientRect();
      return bounds.width && bounds.height && (bounds.width < 44 || bounds.height < 44);
    }).map((element) => element.getAttribute('aria-label') || element.textContent),
  );
  if (smallControls.length) throw Error(`Small controls: ${smallControls.join(', ')}`);
  await navigation.getByRole('button', { name: 'Histórias' }).focus();
  const focusOutline = await navigation.getByRole('button', { name: 'Histórias' })
    .evaluate((element) => getComputedStyle(element).outlineStyle);
  if (focusOutline === 'none') throw Error('Navigation focus is not visible');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  const artwork = page.getByLabel('Ilustração de Antônio').first();
  await page.waitForTimeout(100);
  const stableStart = await artwork.boundingBox();
  await page.waitForTimeout(350);
  const stableEnd = await artwork.boundingBox();
  if (!stableStart || !stableEnd || Math.abs(stableStart.y - stableEnd.y) > 0.1) {
    throw Error('Artwork moves under reduced motion');
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  const input = page.getByRole('textbox', { name: 'Buscar histórias' });
  await input.fill('  piquenique  ');
  const searchResponse = page.waitForResponse((response) =>
    response.url().includes('q=piquenique') && response.status() === 200,
  );
  await input.press('Enter');
  const search = await searchResponse;
  if ((await search.json()).total !== 1 || await input.inputValue() !== 'piquenique') {
    throw Error('The real catalog search did not return the expected story');
  }
  const combinedResponse = page.waitForResponse((response) =>
    response.url().includes('emotion=playful') && response.url().includes('q=piquenique'),
  );
  await page.getByRole('button', { name: 'Emoção: Brincalhona' }).click();
  if ((await (await combinedResponse).json()).total !== 0) {
    throw Error('The category and query did not compose');
  }
  await page.getByText('Nenhuma história encontrada para esta busca ou filtro.').waitFor();
  const unfilteredResponse = page.waitForResponse((response) =>
    response.url().includes('q=piquenique') && !response.url().includes('emotion='),
  );
  await page.getByRole('button', { name: 'Emoção: Brincalhona' }).click();
  await unfilteredResponse;

  await navigation.getByRole('button', { name: 'Modo noturno' }).click();
  if (await page.getByRole('radio', { name: 'Modo noturno' }).getAttribute('aria-checked') !== 'true') {
    throw Error('Navigation did not change appearance');
  }
  await navigation.getByRole('button', { name: 'Responsável' }).click();
  await page.getByRole('textbox', { name: 'E-mail' }).fill('invalid@example.com');
  await page.getByLabel('Senha').fill('wrong-password');
  const loginResponse = page.waitForResponse((response) =>
    response.url().includes('/api/v1/auth/login') && response.status() === 401,
  );
  await page.getByLabel('Senha').press('Enter');
  await loginResponse;
  await page.getByText('E-mail ou senha inválidos. Confira e tente novamente.').waitFor();
  await navigation.getByRole('button', { name: 'Histórias' }).click();
  if (await input.inputValue() !== 'piquenique') throw Error('Search was lost after account navigation');

  await page.getByRole('button', { name: 'Ver detalhes' }).click();
  await navigation.getByRole('button', { name: 'Histórias' }).click();
  if (await input.inputValue() !== 'piquenique') throw Error('Search was lost after detail navigation');
  const mediaResponse = page.waitForResponse((response) =>
    response.url().includes('/api/v1/audio/') && response.status() === 206,
  );
  await page.getByRole('button', { name: 'Reproduzir história' }).click();
  await mediaResponse;
  await page.getByRole('button', { name: 'Pausar história' }).waitFor();
  await page.getByRole('button', { name: 'Avançar 15 segundos' }).click();
  const progress = await page.getByRole('progressbar').getAttribute('aria-label');
  if (!progress || !progress.includes('0:15')) throw Error('Dock seek did not update progress');
  await navigation.getByRole('button', { name: 'Reprodutor' }).click();
  await page.getByRole('slider').waitFor();
  await navigation.getByRole('button', { name: 'Histórias' }).click();
  if (await input.inputValue() !== 'piquenique') throw Error('Search was lost after player navigation');
  if (await page.getByRole('radio', { name: 'Modo noturno' }).getAttribute('aria-checked') !== 'true') {
    throw Error('Appearance was lost after player navigation');
  }
  await page.getByRole('button', { name: 'Pausar história' }).click();
  if (await page.locator('[data-testid=story-soundwave]').count() !== 0) {
    throw Error('The active wave remained visible while paused');
  }

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('http://localhost:8081');
  await page.getByText('Pronto para ouvir').waitFor();
  const desktop = await page.evaluate(() => {
    const heading = [...document.querySelectorAll('h1')]
      .find((element) => element.textContent.includes('Bom dia'));
    const description = [...document.querySelectorAll('div')]
      .find((element) => element.textContent === 'Histórias delicadas para imaginar, descobrir e compartilhar.');
    const input = document.querySelector('input[placeholder]');
    return {
      headingFont: getComputedStyle(heading).fontFamily,
      descriptionFont: getComputedStyle(description).fontFamily,
      inputFont: getComputedStyle(input).fontFamily,
      columnWidth: input.parentElement.getBoundingClientRect().width,
      documentWidth: document.documentElement.scrollWidth,
    };
  });
  if (!desktop.headingFont.includes('Quicksand') ||
      !desktop.descriptionFont.includes('Lora') ||
      !desktop.inputFont.includes('Quicksand') ||
      desktop.columnWidth !== 672 || desktop.documentWidth !== 1280) {
    throw Error(`Desktop editorial composition is incorrect: ${JSON.stringify(desktop)}`);
  }
  const cardNames = ['Piquenique', 'Long Preview 2', 'Long Preview 3'];
  const cardBounds = [];
  for (const name of cardNames) {
    cardBounds.push(await page.getByRole('button', { name: `Abrir ${name}` }).boundingBox());
  }
  if (!cardBounds.every((bounds) => bounds && Math.abs(bounds.y - cardBounds[0].y) < 2)) {
    throw Error('The desktop card row does not contain three stories');
  }
  const unexpectedErrors = consoleErrors.filter((entry) => !entry.url.includes('/api/v1/auth/login'));
  if (unexpectedErrors.length) throw Error(`Unexpected console errors: ${JSON.stringify(unexpectedErrors)}`);

  return {
    mobileWidth: 390,
    mobileFonts,
    dockBottom: dockBounds.bottom,
    navigationTop: navBounds.y,
    smallControls: smallControls.length,
    focusOutline,
    reducedMotionArtworkY: [stableStart.y, stableEnd.y],
    searchStatus: search.status(),
    loginStatus: 401,
    mediaStatus: 206,
    seekProgress: progress,
    desktop,
    unexpectedConsoleErrors: unexpectedErrors.length,
  };
}
