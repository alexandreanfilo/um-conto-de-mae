async (page) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('http://localhost:8081');
  await page.locator('canvas[data-ambient-scene]').waitFor();

  const sample = () =>
    page.evaluate(() => {
      const canvas = document.querySelector('canvas[data-ambient-scene]');
      return {
        image: canvas.toDataURL(),
        glow: canvas.parentElement.firstElementChild.style.transform,
        width: canvas.width,
        overflow: document.documentElement.scrollWidth,
      };
    });

  const movingA = await sample();
  await page.waitForTimeout(500);
  const movingB = await sample();
  if (movingA.image === movingB.image || movingA.glow === movingB.glow) {
    throw Error('Ambient stars and glows must animate in visible web pages');
  }
  if (movingA.width !== 1280 || movingA.overflow !== 1280) {
    throw Error('Ambient canvas must fit the desktop viewport');
  }

  const pointerRegion = () =>
    page.evaluate(() => {
      const canvas = document.querySelector('canvas[data-ambient-scene]');
      const pixels = canvas
        .getContext('2d')
        .getImageData(630, 390, 20, 20).data;
      let alpha = 0;
      for (let index = 3; index < pixels.length; index += 4)
        alpha += pixels[index];
      return alpha;
    });
  await page.mouse.move(0, 0);
  await page.waitForTimeout(1200);
  const pointerBefore = await pointerRegion();
  await page.mouse.move(640, 400);
  await page.waitForTimeout(80);
  const pointerDuring = await pointerRegion();
  await page.waitForTimeout(1500);
  const pointerAfter = await pointerRegion();
  if (pointerDuring <= pointerBefore || pointerAfter >= pointerDuring) {
    throw Error('Fine-pointer trail must appear and fade');
  }

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(100);
  const reducedA = await sample();
  await page.waitForTimeout(300);
  const reducedB = await sample();
  if (reducedA.image !== reducedB.image || reducedA.glow !== reducedB.glow) {
    throw Error('Reduced motion must stop continuous ambient effects');
  }

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  const hiddenA = await sample();
  await page.waitForTimeout(300);
  const hiddenB = await sample();
  if (hiddenA.image !== hiddenB.image || hiddenA.glow !== hiddenB.glow) {
    throw Error('A hidden page must stop continuous ambient effects');
  }
  await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });

  await page.evaluate(() => {
    const canvas = document.querySelector('canvas[data-ambient-scene]');
    canvas.parentElement.parentElement.style.display = 'none';
  });
  await page.waitForTimeout(100);
  const hiddenRouteA = await sample();
  await page.waitForTimeout(300);
  const hiddenRouteB = await sample();
  if (hiddenRouteA.image !== hiddenRouteB.image) {
    throw Error('Ambient animation must stop when the catalog route is hidden');
  }
  await page.evaluate(() => {
    const canvas = document.querySelector('canvas[data-ambient-scene]');
    canvas.parentElement.parentElement.style.display = '';
  });

  const touchContext = await page
    .context()
    .browser()
    .newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
  const touchPage = await touchContext.newPage();
  await touchPage.goto('http://localhost:8081');
  await touchPage.locator('canvas[data-ambient-scene]').waitFor();
  const touch = await touchPage.evaluate(() => ({
    fine: matchMedia('(pointer: fine)').matches,
    coarse: matchMedia('(pointer: coarse)').matches,
    width: innerWidth,
    overflow: document.documentElement.scrollWidth,
  }));
  const touchRegion = () =>
    touchPage.evaluate(() => {
      const canvas = document.querySelector('canvas[data-ambient-scene]');
      const pixels = canvas
        .getContext('2d')
        .getImageData(185, 390, 20, 20).data;
      let alpha = 0;
      for (let index = 3; index < pixels.length; index += 4)
        alpha += pixels[index];
      return alpha;
    });
  const touchBefore = await touchRegion();
  await touchPage.mouse.move(195, 400);
  await touchPage.waitForTimeout(100);
  const touchAfter = await touchRegion();
  await touchContext.close();
  if (
    touch.fine ||
    !touch.coarse ||
    touch.width !== 390 ||
    touch.overflow !== 390 ||
    touchBefore !== touchAfter
  ) {
    throw Error(
      'Touch view must use the coarse-pointer fallback without overflow',
    );
  }

  return {
    desktopWidth: movingA.width,
    movingStars: movingA.image !== movingB.image,
    movingGlow: movingA.glow !== movingB.glow,
    pointerTrail: {
      before: pointerBefore,
      during: pointerDuring,
      after: pointerAfter,
    },
    reducedMotionStable: reducedA.image === reducedB.image,
    hiddenPageStable: hiddenA.image === hiddenB.image,
    hiddenRouteStable: hiddenRouteA.image === hiddenRouteB.image,
    touch: {
      ...touch,
      cursorAlphaBefore: touchBefore,
      cursorAlphaAfter: touchAfter,
    },
  };
}
