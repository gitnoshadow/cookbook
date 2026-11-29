import { test, expect } from "@playwright/test";
import axe from "axe-core";

const seasoning = { id: 1, name: "咖哩粉", description: "香香的調味粉", imageUrl: null, flavorProfile: "溫和", _count: { recipes: 1 } };
const recipe = { id: 1, name: "咖哩飯", description: "暖暖的一餐", photoUrl: null, cookingTime: 15, difficulty: "簡單", isFavorited: true, ingredients: '["米飯"]', steps: '["煮熟"]', seasoningPowders: [{ seasoningPowder: seasoning }] };

test.beforeEach(async ({ page }) => {
  await page.route("**/api/**", route => {
    if (route.request().method() !== "GET") return route.fulfill({ status: 500, json: { error: "測試禁止寫入真實資料" } });
    const path = new URL(route.request().url()).pathname;
    return route.fulfill({ json: path === "/api/seasonings" ? [seasoning] : path === "/api/recipes" ? [recipe] : path === "/api/recipes/1" ? recipe : { ...seasoning, recipes: [{ recipe }] } });
  });
});

test("取消收藏後移除卡片，送出正確狀態", async ({ page }) => {
  await page.route("**/api/recipes/1/favorite", async route => {
    expect(route.request().postDataJSON()).toEqual({ isFavorited: false });
    await route.fulfill({ json: { ...recipe, isFavorited: false } });
  });
  await page.goto("/favorites");
  const button = page.getByRole("button", { name: "收藏「咖哩飯」" });
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await button.click();
  await expect(page.getByText("還沒有收藏任何食譜，去逛逛吧！")).toBeVisible();
});

test("收藏失敗保留原狀並可重試", async ({ page }) => {
  await page.route("**/api/recipes/1/favorite", route => route.abort());
  await page.goto("/favorites");
  const button = page.getByRole("button", { name: "收藏「咖哩飯」" });
  await button.click();
  await expect(page.locator("main").getByRole("alert")).toContainText("連線失敗");
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await expect(button).toBeEnabled();
});

for (const path of ["/recipes/new", "/recipes/1/edit", "/seasonings/new", "/seasonings/1/edit"]) {
  test(`${path} 斷線後保留內容並恢復儲存按鈕`, async ({ page }) => {
    await page.route("**/api/**", route => route.request().method() === "GET" ? route.fallback() : route.abort());
    await page.goto(path);
    const name = page.getByLabel(path.startsWith("/recipes") ? /食譜名稱/ : /調味粉名稱/);
    await name.fill("保留這份內容");
    if (path === "/recipes/new") await page.getByRole("button", { name: "咖哩粉", exact: true }).click();
    const save = page.getByRole("button", { name: /💾/ });
    await save.click();
    await expect(page.locator("main").getByRole("alert")).toContainText("連線失敗");
    await expect(save).toBeEnabled();
    await expect(name).toHaveValue("保留這份內容");
  });
}

test("上傳期間禁止重送與儲存，HTTP 錯誤可見", async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/upload", async route => { await gate; await route.fulfill({ status: 413, json: { error: "照片太大" } }); });
  await page.goto("/seasonings/new");
  await page.locator('input[type="file"]').setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: Buffer.from("test") });
  await expect(page.getByRole("button", { name: "上傳照片" })).toBeDisabled();
  await expect(page.getByRole("button", { name: /💾/ })).toBeDisabled();
  release();
  await expect(page.locator("main").getByRole("alert")).toHaveText("照片太大");
  await expect(page.getByRole("button", { name: "上傳照片" })).toBeEnabled();
  await expect(page.getByRole("button", { name: /💾/ })).toBeEnabled();
});

test("載入失敗顯示重試，不誤報沒有資料", async ({ page }) => {
  await page.route("**/api/recipes", route => route.fulfill({ status: 503, json: { error: "暫時無法載入" } }));
  await page.goto("/recipes");
  await expect(page.locator("main").getByRole("alert")).toHaveText("暫時無法載入");
  await expect(page.getByText("還沒有任何食譜，快來新增第一道吧！")).not.toBeVisible();
  await page.unroute("**/api/recipes");
  await page.getByRole("button", { name: "重新載入" }).click();
  await expect(page.getByRole("heading", { name: "咖哩飯" })).toBeVisible();
});

test("上傳完成不覆蓋期間輸入的內容", async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/upload", async route => { await gate; await route.fulfill({ json: { url: "/cat-paw.svg" } }); });
  await page.goto("/seasonings/new");
  await page.locator('input[type="file"]').setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: Buffer.from("test") });
  await expect(page.getByRole("button", { name: "上傳照片" })).toBeDisabled();
  await page.getByLabel(/調味粉名稱/).fill("上傳時繼續填寫");
  release();
  await expect(page.getByRole("button", { name: "更換照片" })).toBeEnabled();
  await expect(page.getByLabel(/調味粉名稱/)).toHaveValue("上傳時繼續填寫");
});

for (const path of ["/", "/favorites", "/recipes", "/seasonings", "/recipes/new", "/seasonings/new", "/recipes/1", "/seasonings/1", "/recipes/1/edit", "/seasonings/1/edit"]) {
  test(`${path} 手機版無橫向溢出且通過無障礙檢查`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(path);
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.getByText("🐾 載入中…")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.addScriptTag({ content: axe.source });
    const violations = await page.evaluate(async () => (await (window as unknown as { axe: typeof axe }).axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] } })).violations.map(v => ({ id: v.id, targets: v.nodes.map(n => n.target) })));
    expect(violations).toEqual([]);
    if (path === "/") await page.screenshot({ path: "test-results/home-mobile.png", fullPage: true });
  });
}

test("鍵盤可跳至內容，桌面導覽正常", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "跳至主要內容" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await expect(page.getByRole("navigation", { name: "主要" })).toBeVisible();
  await page.screenshot({ path: "test-results/home-desktop.png", fullPage: true });
});

test("收藏成功才播放愛心回饋，重新載入不自動慶祝", async ({ page }) => {
  await page.route("**/api/recipes", route => route.fulfill({ json: [{ ...recipe, isFavorited: false }] }));
  await page.goto("/recipes");
  const button = page.getByRole("button", { name: "收藏「咖哩飯」" });
  await expect(button).toHaveAttribute("aria-pressed", "false");
  await button.click();
  await expect(page.locator(".heart-burst")).toHaveCount(0);
  await page.route("**/api/recipes/1/favorite", route => route.fulfill({ json: { ...recipe, isFavorited: true } }));
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".heart-burst")).toHaveCount(1);
  await expect(page.locator(".heart-pop")).toHaveCSS("animation-name", "heart-pop");
  await page.reload();
  await expect(page.locator(".heart-burst")).toHaveCount(0);
});

for (const mode of ["normal", "reduced", "fallback"] as const) {
  test(`${mode} 增刪食材與步驟保留內容、焦點及正確提交資料`, async ({ page }) => {
    if (mode === "reduced") await page.emulateMedia({ reducedMotion: "reduce" });
    if (mode === "fallback") await page.addInitScript(() => { Object.defineProperty(document, "startViewTransition", { value: undefined }); });
    await page.goto("/recipes/new");
    await page.getByLabel(/食譜名稱/).fill("測試動態食譜");
    await page.getByRole("button", { name: "咖哩粉", exact: true }).click();
    for (const label of ["食材", "步驟"]) {
      await page.getByLabel(`${label} 1`, { exact: true }).fill("刪掉的內容");
      await page.getByRole("button", { name: `＋ 新增${label}` }).click();
      const second = page.getByLabel(`${label} 2`, { exact: true });
      await expect(second).toBeFocused();
      await second.fill("保留的內容");
      await page.getByRole("button", { name: `刪除${label} 1` }).click();
      await expect(page.getByLabel(`${label} 1`, { exact: true })).toHaveValue("保留的內容");
      await expect(page.getByLabel(`${label} 1`, { exact: true })).toBeFocused();
      await expect(page.getByLabel(`${label} 2`, { exact: true })).toHaveCount(0);
    }
    await page.route("**/api/recipes", async route => {
      if (route.request().method() === "GET") return route.fallback();
      expect(route.request().postDataJSON()).toMatchObject({ ingredients: ["保留的內容"], steps: ["保留的內容"] });
      await route.fulfill({ json: recipe });
    });
    await page.getByRole("button", { name: /💾/ }).click();
    await expect(page).toHaveURL(/\/recipes$/);
    await expect(page.getByRole("status").filter({ hasText: "記下來了，喵！食譜已儲存" })).toBeVisible();
  });
}

test("四個表單成功提示跨頁保留，失敗不顯示成功", async ({ page }) => {
  for (const path of ["/recipes/new", "/recipes/1/edit", "/seasonings/new", "/seasonings/1/edit"]) {
    await page.goto(path);
    await page.getByLabel(path.startsWith("/recipes") ? /食譜名稱/ : /調味粉名稱/).fill("測試儲存");
    if (path === "/recipes/new") await page.getByRole("button", { name: "咖哩粉", exact: true }).click();
    await page.getByRole("button", { name: /💾/ }).click();
    await expect(page.locator("main").getByRole("alert")).toBeVisible();
    await expect(page.locator(".success-notice")).toHaveCount(0);
    const handler = async (route: import("@playwright/test").Route) => route.request().method() === "GET" ? route.fallback() : route.fulfill({ json: recipe });
    await page.route("**/api/**", handler);
    await page.getByRole("button", { name: /💾/ }).click();
    await expect(page).not.toHaveURL(new RegExp(`${path}$`));
    await expect(page.locator(".success-notice")).toContainText("記下來了，喵！");
    await page.getByRole("button", { name: "關閉成功提示" }).click();
    await expect(page.locator(".success-notice")).toHaveCount(0);
    await page.unroute("**/api/**", handler);
  }
});

test("手機減少動態模式不播放空間動畫且仍能操作", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "咖哩飯" })).toBeVisible();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("link", { name: "＋ 新增調味粉" }).first().click();
  await expect(page.getByLabel(/調味粉名稱/)).toBeVisible();
});

test("首頁歡迎與卡片進場有限次播放，上傳貓掌會停止", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".welcome-paw")).toHaveCSS("animation-iteration-count", "1");
  await expect(page.locator(".card-grid").first().locator(":scope > *").first()).toHaveCSS("animation-name", "soft-arrival");
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/upload", async route => { await gate; await route.fulfill({ json: { url: "/cat-paw.svg" } }); });
  await page.goto("/seasonings/new");
  await page.locator('input[type="file"]').setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: Buffer.from("test") });
  await expect(page.locator(".upload-paws i").first()).toHaveCSS("animation-iteration-count", "4");
  release();
  await expect(page.getByRole("status").filter({ hasText: "照片上傳完成" })).toBeVisible();
  await expect(page.locator(".photo-arrival")).toBeVisible();
});

test.describe("手機觸控", () => {
  test.use({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  test("觸控增刪與儲存提示可用，沒有殘留動畫", async ({ page }) => {
    await page.route("**/api/recipes", route => route.request().method() === "GET" ? route.fallback() : route.fulfill({ json: recipe }));
    await page.goto("/recipes/new");
    await page.getByLabel(/食譜名稱/).fill("手機料理");
    await page.getByRole("button", { name: "咖哩粉", exact: true }).tap();
    await page.getByRole("button", { name: "＋ 新增步驟" }).tap();
    await expect(page.getByLabel("步驟 2", { exact: true })).toBeFocused();
    await page.getByLabel("步驟 2", { exact: true }).fill("完成料理");
    await page.getByRole("button", { name: "刪除步驟 1" }).tap();
    await expect(page.getByLabel("步驟 1", { exact: true })).toHaveValue("完成料理");
    await page.getByRole("button", { name: /💾/ }).tap();
    await expect(page).toHaveURL(/\/recipes$/);
    await expect(page.locator(".success-notice")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect.poll(() => page.evaluate(() => document.getAnimations().filter(a => a.playState === "running" && !((a.effect as KeyframeEffect)?.target as Element)?.closest(".ambient-decorations")).length)).toBe(0);
    await page.screenshot({ path: "test-results/success-mobile.png", fullPage: true });
  });
});

test("背景開關立即停止動畫並跨頁、重新整理記住選擇", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "背景飄動", exact: true });
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".ambient-decorations")).toBeVisible();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".ambient-decorations")).toBeHidden();
  expect(await page.locator(".ambient-decorations").evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  await page.getByRole("link", { name: "所有食譜", exact: true }).click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
});

test("系統減少動態即時停止背景，小貓仍可操作", async ({ page }) => {
  await page.goto("/");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const toggle = page.getByRole("button", { name: "背景飄動", exact: true });
  await expect(toggle).toBeDisabled();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".ambient-decorations")).toBeHidden();
  await page.getByRole("button", { name: "小貓互動彩蛋" }).click();
  await expect(page.getByRole("region", { name: "小貓的料理鼓勵" })).toBeVisible();
  expect(await page.locator(".cat-surprise").evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(toggle).toBeEnabled();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
});

test("小貓彩蛋支援鍵盤、鼓勵語切換與關閉後焦點", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "小貓互動彩蛋" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  const region = page.getByRole("region", { name: "小貓的料理鼓勵" });
  await expect(region).toContainText("喵～今天也一起做點好吃的吧！");
  await region.getByRole("button", { name: "再給我一句鼓勵" }).click();
  await expect(region).toContainText("一點香料、一點耐心，就是你的獨家味道。");
  await page.keyboard.press("Escape");
  await expect(region).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Space");
  await region.getByRole("button", { name: "收起小貓" }).click();
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("儲存空間被封鎖時背景開關仍可操作", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new Error("Storage blocked"); };
    Storage.prototype.setItem = () => { throw new Error("Storage blocked"); };
  });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "背景飄動", exact: true });
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("link", { name: "所有食譜", exact: true }).click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
});

test("分頁隱藏時背景暫停，回來後恢復", async ({ page }) => {
  await page.goto("/");
  const decorations = page.locator(".ambient-decorations");
  await expect(decorations).toHaveAttribute("data-paused", "false");
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(decorations).toHaveAttribute("data-paused", "true");
  await expect(decorations.locator("span").first()).toHaveCSS("animation-play-state", "paused");
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(decorations).toHaveAttribute("data-paused", "false");
});

test.describe("手機彩蛋與版號", () => {
  test.use({ isMobile: true, hasTouch: true, viewport: { width: 320, height: 800 }, deviceScaleFactor: 2 });
  test("顯示 v0.4.1，小貓與開關無溢出且通過無障礙檢查", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByLabel("網站版本 0.4.1")).toHaveText("v0.4.1");
    await expect(page.getByRole("contentinfo")).toContainText("v0.4.1");
    await page.getByRole("button", { name: "小貓互動彩蛋" }).tap();
    await expect(page.getByRole("region", { name: "小貓的料理鼓勵" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await page.locator(".ambient-decorations span:visible").count()).toBe(3);
    await page.getByRole("button", { name: "背景飄動", exact: true }).tap();
    await expect(page.locator(".ambient-decorations")).toBeHidden();
    await page.addScriptTag({ content: axe.source });
    const violations = await page.evaluate(async () => (await (window as unknown as { axe: typeof axe }).axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] } })).violations.map(v => ({ id: v.id, targets: v.nodes.map(n => n.target) })));
    expect(violations).toEqual([]);
    await page.screenshot({ path: "test-results/cat-mobile-v0.4.1.png", fullPage: true });
  });
});

test("草稿、料理進度和購物清單保存",async({page})=>{
 await page.goto('/recipes/new');await page.getByLabel(/食譜名稱/).fill('草稿料理');await expect(page.getByText('草稿收好了，喵（保存在此瀏覽器）')).toBeVisible();await page.reload();await page.getByRole('button',{name:'恢復上次草稿'}).click();await expect(page.getByLabel(/食譜名稱/)).toHaveValue('草稿料理');
 await page.goto('/recipes/1');await page.getByRole('button',{name:'👩‍🍳 料理模式'}).click();await page.getByRole('button',{name:'完成這步'}).click();await expect(page.getByText('🐱 完成料理了，喵！')).toBeVisible();await page.getByRole('button',{name:'🛒 食材加入購物清單'}).click();await page.getByRole('link',{name:'查看購物清單'}).click();await page.getByRole('checkbox').check();await page.reload();await expect(page.getByRole('checkbox')).toBeChecked();
});

for (const path of ['/recipes/new','/recipes/1/edit','/seasonings/new','/seasonings/1/edit']) {
 test(`${path} 草稿等待決定時不覆蓋，恢復與捨棄後繼續保存`,async({page})=>{
  const key='draft-'+(path.startsWith('/recipes')?'recipe':'seasoning')+(path.endsWith('/edit')?'-edit-1':'-new');
  await page.goto(path);const field=page.getByLabel(path.startsWith('/recipes')?/食譜名稱/:/調味粉名稱/);
  await field.fill('原本草稿');await expect.poll(()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'{}').name,key)).toBe('原本草稿');
  await page.reload();await page.getByRole('button',{name:'恢復上次草稿'}).waitFor();await field.fill('暫時輸入');
  await page.waitForTimeout(800);expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'{}').name,key)).toBe('原本草稿');
  await page.getByRole('button',{name:'恢復上次草稿'}).click();await expect(field).toHaveValue('原本草稿');await field.fill('恢復後修改');
  await expect.poll(()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'{}').name,key)).toBe('恢復後修改');
  await page.reload();await page.getByRole('button',{name:'捨棄舊草稿'}).click();await expect.poll(()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'{}').name,key)).not.toBe('恢復後修改');
 });
}

test("食譜搜尋支援名稱食材調味粉與組合篩選",async({page})=>{
 await page.route('**/api/recipes',route=>route.fulfill({json:[recipe,{...recipe,id:2,name:'胡椒蝦',ingredients:'["蝦子"]',cookingTime:30,difficulty:'中等',isFavorited:false,seasoningPowders:[{seasoningPowder:{id:2,name:'黑胡椒'}}]},{...recipe,id:3,name:'未填時間',ingredients:null,cookingTime:null,difficulty:null,isFavorited:false}]}));
 await page.goto('/recipes');const search=page.getByLabel('🔎 找找想做的料理');
 for(const term of ['胡椒蝦','蝦子','黑胡椒','蝦子 黑胡椒']){await search.fill(term);await expect(page.getByRole('heading',{name:'胡椒蝦',exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'咖哩飯',exact:true})).toHaveCount(0);}
 await page.getByRole('button',{name:'清除搜尋與篩選'}).click();await page.getByLabel('⏱ 烹調時間').selectOption('15');await expect(page.getByRole('heading',{name:'咖哩飯',exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'未填時間',exact:true})).toHaveCount(0);
 await page.getByLabel('📊 難易度').selectOption('中等');await expect(page.getByText(/沒有符合條件的食譜/)).toBeVisible();await page.getByRole('button',{name:'顯示全部食譜'}).click();await page.getByLabel('💗 只看收藏').check();await expect(page.getByRole('heading',{name:'咖哩飯',exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'胡椒蝦',exact:true})).toHaveCount(0);
 await page.route('**/api/recipes/1/favorite',route=>route.fulfill({json:{...recipe,isFavorited:false}}));await page.getByRole('button',{name:'收藏「咖哩飯」'}).click();await expect(page.getByText(/沒有符合條件的食譜/)).toBeVisible();
});

test("調味粉頁可搜尋並保留關鍵字，再清除搜尋",async({page})=>{
 await page.route('**/api/seasonings*',route=>{const q=new URL(route.request().url()).searchParams.get('q');return route.fulfill({json:q==='不存在'?[]:[seasoning]});});
 await page.goto('/seasonings');await page.getByLabel('搜尋調味粉').fill('咖哩');await page.getByRole('button',{name:'搜尋',exact:true}).click();await expect(page).toHaveURL(/q=/);await expect(page.getByLabel('搜尋調味粉')).toHaveValue('咖哩');await expect(page.getByRole('heading',{name:'咖哩粉',exact:true})).toBeVisible();await page.getByLabel('搜尋調味粉').fill('不存在');await page.getByRole('button',{name:'搜尋',exact:true}).click();await expect(page.getByText('沒有找到符合的調味粉，換個關鍵字試試？')).toBeVisible();await page.getByRole('button',{name:'清除搜尋'}).click();await expect(page.getByLabel('搜尋調味粉')).toHaveValue('');await expect(page.getByRole('heading',{name:'咖哩粉',exact:true})).toBeVisible();
});
