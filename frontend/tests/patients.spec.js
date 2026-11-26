import { test, expect } from "@playwright/test";

const username = process.env.E2E_USERNAME;
const password = process.env.E2E_PASSWORD;
test.skip(
  !username || !password,
  "E2E_USERNAME ve E2E_PASSWORD ile yalnız test hesabı kullanın.",
);

async function login(page) {
  await page.goto("/giris");
  await page.getByLabel("Kullanıcı adı").fill(username);
  await page.getByLabel(/^Parola(?:\s|$)/).fill(password);
  await page.getByRole("button", { name: "Giriş yap", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Hastalar", exact: true }),
  ).toBeVisible();
}

test("Giriş, hasta oluşturma, düzenleme, arama, onayla silme ve çıkış", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/hastalar");
  await expect(page).toHaveURL(/\/giris$/);
  await login(page);
  await page.getByRole("link", { name: "＋ Yeni Hasta", exact: true }).click();
  await page.getByRole("button", { name: "Kaydet", exact: true }).click();
  await expect(page.getByText("Ad zorunludur.", { exact: true })).toBeVisible();
  await page.getByLabel(/^Ad(?:\s|$)/).fill("Demo");
  await page.getByLabel(/^Soyad(?:\s|$)/).fill("Deneme");
  await page.getByLabel(/^Doğum tarihi(?:\s|$)/).fill("2000-01-01");
  await page.getByRole("button", { name: "Kaydet", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Demo Deneme" }),
  ).toBeVisible();
  const id = page.url().split("/").pop();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Demo Deneme" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Bilgileri düzenle" }).click();
  await page.getByLabel(/^Soyad(?:\s|$)/).fill("Güncel");
  // Başka sekmeye geçip dönmek kaydedilmemiş formu temizlememeli.
  await page.evaluate(() =>
    document.dispatchEvent(new Event("visibilitychange")),
  );
  await expect(page.getByLabel(/^Soyad(?:\s|$)/)).toHaveValue("Güncel");
  await page.getByRole("button", { name: "Kaydet", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Demo Güncel" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Hasta listesine dön" }).click();
  await page.getByLabel("Hasta ara").fill("Demo Güncel");
  await page.getByRole("button", { name: "Ara", exact: true }).click();
  await expect(page.getByText("Demo Güncel", { exact: true })).toBeVisible();
  expect(page.url()).not.toContain("Demo");
  await page.goto(`/hastalar/${id}`);
  await page.getByRole("button", { name: "Hasta kaydını sil" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Vazgeç", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Demo Güncel" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Hasta kaydını sil" }).click();
  await page.getByRole("button", { name: "Kaydı sil", exact: true }).click();
  await expect(page.getByText("Hasta kaydı silindi.")).toBeVisible();
  await page.getByRole("button", { name: "Çıkış yap", exact: true }).click();
  await expect(page).toHaveURL(/\/giris$/);
  await page.goto("/hastalar");
  await expect(page).toHaveURL(/\/giris$/);
  expect(errors).toEqual([]);
});

test("Üç ekran boyutunda taşma, form ve kaydedilmemiş değişiklik uyarısı", async ({
  page,
}) => {
  await login(page);
  for (const [width, height] of [
    [1366, 768],
    [768, 1024],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(
      page.getByRole("heading", { name: "Hastalar", exact: true }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    await page.screenshot({
      path: `test-results/hastalar-${width}.png`,
      fullPage: true,
    });
  }
  await page.getByRole("link", { name: "＋ Yeni Hasta", exact: true }).click();
  await page.getByLabel(/^Ad(?:\s|$)/).fill("Kaydedilmedi");
  const dismissed = page.waitForEvent("dialog");
  const firstClick = page
    .getByRole("link", { name: "Vazgeç", exact: true })
    .click();
  await (await dismissed).dismiss();
  await firstClick;
  await expect(page.getByLabel(/^Ad(?:\s|$)/)).toHaveValue("Kaydedilmedi");
  const accepted = page.waitForEvent("dialog");
  const secondClick = page
    .getByRole("link", { name: "Vazgeç", exact: true })
    .click();
  await (await accepted).accept();
  await secondClick;
  await expect(
    page.getByRole("heading", { name: "Hastalar", exact: true }),
  ).toBeVisible();
});
