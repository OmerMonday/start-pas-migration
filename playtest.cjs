const { chromium } = require("playwright"),
  assert = require("node:assert");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME });
  try {
    for (const width of [390, 1440]) {
      const p = await b.newPage({ viewport: { width, height: 800 } });
      p.on("pageerror", (e) => {
        throw e;
      });
      p.setDefaultTimeout(7000);
      await p.goto(
        process.argv[2] || "file://" + process.cwd() + "/index.html",
      );
      const click = (s) => p.locator(s).first().click();
      await click("#start");
      await click("#no");
      assert(await p.locator("#feedback").innerText());
      for (let i = 0; i < 60; i++) {
        if (await p.locator("#replay").count()) break;
        if (await p.locator("#challenge button").count()) {
          if (await p.locator("[data-step]").count()) {
            await click('[data-step="2"]');
            for (let j = 1; j <= 9; j++) await click('[data-step="' + j + '"]');
          } else if (await p.locator("[data-link]").count()) {
            for (const n of [2, 4, 1, 3])
              await click('[data-link="' + n + '"]');
          } else
            for (const n of [0, 4, 8])
              await p.locator("#challenge button").nth(n).click();
        }
        if (await p.locator("input#sign").count())
          await p.fill("#sign", "YES I READ THE DOC");
        await click("#yes");
      }
      await click("#replay");
      assert(await p.locator("#start").isVisible());
      await p.close();
      console.log(width, "passed");
    }
  } finally {
    await b.close();
  }
})();
