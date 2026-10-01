async (page) => {
  const fixtureUrl =
    'data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%22120%22%20height=%2280%22%20viewBox=%220%200%20120%2080%22%3E%3Crect%20width=%22120%22%20height=%2280%22%20fill=%22%23264262%22/%3E%3Ccircle%20cx=%2260%22%20cy=%2240%22%20r=%2224%22%20fill=%22%23f4ca7a%22/%3E%3C/svg%3E';
  let realListStatus = null;
  await page.route('**/api/v1/stories*', async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    realListStatus = response.status();
    if (!body.items || !body.items.length) {
      throw Error('The real catalog fixture has no story to augment');
    }
    body.items[0].artworkUrl = fixtureUrl;
    await route.fulfill({ response, json: body });
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://localhost:8081');
  await page.getByText('Pronto para ouvir').waitFor();
  const artwork = page.getByLabel('Ilustração de Antônio');
  if (await artwork.count() < 2) {
    throw Error('Featured frame and dock thumbnail were not both rendered');
  }
  const frames = [];
  for (const frame of await artwork.all()) {
    const image = frame.locator('img');
    if (await image.count() !== 1) {
      throw Error('The approved image was not rendered inside an artwork frame');
    }
    const result = await image.evaluate((element) => {
      const imageBounds = element.getBoundingClientRect();
      const frameBounds = element.parentElement.getBoundingClientRect();
      const cover = element.previousElementSibling;
      const coverBounds = cover.getBoundingClientRect();
      return {
        source: element.getAttribute('src'),
        complete: element.complete,
        naturalWidth: element.naturalWidth,
        naturalHeight: element.naturalHeight,
        coverSource: getComputedStyle(cover).backgroundImage,
        coverSize: getComputedStyle(cover).backgroundSize,
        imageWidth: imageBounds.width,
        imageHeight: imageBounds.height,
        coverWidth: coverBounds.width,
        coverHeight: coverBounds.height,
        frameWidth: frameBounds.width,
        frameHeight: frameBounds.height,
      };
    });
    if (result.source !== fixtureUrl || !result.complete ||
        result.naturalWidth !== 120 || result.naturalHeight !== 80 ||
        !result.coverSource.includes(fixtureUrl) || result.coverSize !== 'cover' ||
        Math.abs(result.imageWidth - result.frameWidth) > 1 ||
        Math.abs(result.imageHeight - result.frameHeight) > 1 ||
        Math.abs(result.coverWidth - result.frameWidth) > 1 ||
        Math.abs(result.coverHeight - result.frameHeight) > 1) {
      throw Error(`Approved artwork source or crop is wrong: ${JSON.stringify(result)}`);
    }
    frames.push(result);
  }
  if (realListStatus !== 200) throw Error(`Real catalog status was ${realListStatus}`);

  await page.unroute('**/api/v1/stories*');
  await page.reload();
  await page.getByText('Pronto para ouvir').waitFor();
  const fallback = page.getByLabel('Ilustração de Antônio');
  if (await fallback.count() < 2 || await fallback.locator('img').count() !== 0) {
    throw Error('The original artwork fallback was not restored');
  }

  return { realListStatus, approvedImageFrames: frames, fallbackFrames: await fallback.count() };
}
