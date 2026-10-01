async (page) => {
  const errors = [];
  const mediaResponses = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('response', (response) => {
    if (response.url().includes('/media/') || response.headers()['content-type']?.startsWith('audio/')) {
      mediaResponses.push({ status: response.status(), type: response.headers()['content-type'] });
    }
  });

  async function measureDock() {
    return page.getByRole('progressbar').evaluate((progress) => {
      const dock = progress.parentElement.parentElement;
      const identity = dock.querySelector('[aria-label="Abrir reprodutor completo"]');
      const artwork = identity.querySelector('[aria-label^="Ilustração de "]');
      const title = artwork.nextElementSibling;
      const controls = [...dock.querySelectorAll('[role="button"]')];
      const back = controls.find((item) => item.getAttribute('aria-label') === 'Voltar 15 segundos');
      const play = controls.find((item) => ['Reproduzir história', 'Pausar história'].includes(item.getAttribute('aria-label')));
      const forward = controls.find((item) => item.getAttribute('aria-label') === 'Avançar 15 segundos');
      const theme = controls.find((item) => ['Modo diurno', 'Modo noturno'].includes(item.getAttribute('aria-label')));
      const rect = (element) => { const box = element.getBoundingClientRect(); return { left: box.left, right: box.right, top: box.top, bottom: box.bottom, width: box.width, height: box.height }; };
      return { dock: rect(dock), timeline: rect(progress), artwork: rect(artwork), title: rect(title), back: rect(back), play: rect(play), forward: rect(forward), theme: rect(theme),
        fillBackground: getComputedStyle(progress.firstElementChild).backgroundImage,
        width: document.documentElement.scrollWidth };
    });
  }
  function assertLayout(layout, width) {
    if (layout.dock.height >= 148 || layout.width !== width || layout.timeline.bottom > layout.artwork.top ||
        layout.title.top < layout.artwork.bottom - 1 || layout.title.right >= layout.back.left ||
        !(layout.back.left < layout.play.left && layout.play.left < layout.forward.left && layout.forward.right < layout.theme.left) ||
        !layout.fillBackground.includes('linear-gradient') || !layout.fillBackground.includes('rgb(255, 255, 255)')) {
      throw Error(`Dock composition failed at ${width}px: ${JSON.stringify(layout)}`);
    }
    if ([layout.back, layout.play, layout.forward, layout.theme].some((item) => item.width < 44 || item.height < 44)) {
      throw Error(`Dock tap targets are too small at ${width}px: ${JSON.stringify(layout)}`);
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://localhost:8081');
  await page.getByText('Pronto para ouvir').waitFor();
  let layout = await measureDock();
  assertLayout(layout, 390);
  const mobileDockHeight = layout.dock.height;
  const nav = await page.getByRole('button', { name: 'Histórias', exact: true }).boundingBox();
  if (layout.dock.bottom >= nav.top) throw Error(`Dock obscures mobile navigation: ${JSON.stringify({ layout, nav })}`);
  await page.screenshot({ path: '/tmp/.playwright-mcp/t22-mobile-preview.png' });
  if (mediaResponses.length) throw Error('Paused preview fetched media before activation');
  await page.getByRole('button', { name: 'Abrir reprodutor completo' }).click();
  await page.getByRole('slider', { name: 'Buscar posição no áudio' }).waitFor();
  await page.getByRole('button', { name: 'Reproduzir história' }).waitFor();
  await page.getByRole('button', { name: 'Voltar à história' }).click();
  await page.getByRole('progressbar').waitFor();
  await page.getByRole('button', { name: 'Voltar ao catálogo' }).click();
  await page.getByRole('radio', { name: 'Modo diurno', checked: true }).waitFor();
  const dock = page.getByRole('progressbar').locator('xpath=../..');
  const theme = dock.getByRole('button', { name: 'Modo noturno' });
  await theme.focus();
  if (!(await theme.evaluate((element) => document.activeElement === element))) throw Error('Dock theme toggle is not keyboard focusable');
  await theme.click();
  await page.getByRole('radio', { name: 'Modo noturno', checked: true }).waitFor();
  await dock.getByRole('button', { name: 'Modo diurno' }).click();
  await page.getByRole('radio', { name: 'Modo diurno', checked: true }).waitFor();

  await page.getByRole('button', { name: 'Reproduzir história' }).click();
  await page.getByRole('button', { name: 'Pausar história' }).waitFor();
  await page.waitForTimeout(900);
  if (!mediaResponses.some((response) => response.status === 206 && response.type.startsWith('audio/'))) {
    throw Error(`Real range media did not play: ${JSON.stringify(mediaResponses)}`);
  }
  await page.getByRole('button', { name: 'Avançar 15 segundos' }).click();
  const progress = await page.getByRole('progressbar').getAttribute('aria-valuenow');
  if (Number(progress) < 1) throw Error(`Seek did not advance the real playback state: ${progress}`);
  await page.getByRole('button', { name: 'Pausar história' }).click();
  await page.getByRole('button', { name: 'Reproduzir história' }).waitFor();
  await page.screenshot({ path: '/tmp/.playwright-mcp/t22-mobile-playing.png' });
  await page.getByRole('button', { name: 'Abrir reprodutor completo' }).click();
  await page.getByRole('slider', { name: 'Buscar posição no áudio' }).waitFor();
  await page.getByRole('button', { name: 'Voltar à história' }).click();
  await page.getByRole('progressbar').waitFor();
  if (Number(await page.getByRole('progressbar').getAttribute('aria-valuenow')) < 1) {
    throw Error('Playback position was lost across full-player navigation');
  }

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('http://localhost:8081');
  await page.getByText('Pronto para ouvir').waitFor();
  layout = await measureDock();
  assertLayout(layout, 1280);
  await page.screenshot({ path: '/tmp/.playwright-mcp/t22-desktop-preview.png' });
  if (errors.length) throw Error(`Browser console errors: ${JSON.stringify(errors)}`);
  return { mobileDockHeight, rangeMediaResponses: mediaResponses, seekProgress: progress, desktopDockHeight: layout.dock.height, consoleErrors: errors.length };
}
