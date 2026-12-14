import assert from 'node:assert/strict';

export async function before(page) {
  const button = page.getByRole('button', { name: '查看取書時段', expanded: false });
  await button.waitFor();
  assert.equal(await page.locator('#pickup').isHidden(), true);
  await page.keyboard.press('Tab');
  assert.equal(await button.evaluate(el => el === document.activeElement), true, '鍵盤焦點應到達查看按鈕');
  return `焦點在「${await button.innerText()}」，取書資訊收合。`;
}

export async function after(page) {
  await page.keyboard.press('Enter');
  const button = page.getByRole('button', { name: '收合取書時段', expanded: true });
  const pickup = page.getByRole('region', { name: '河岸分館一樓服務臺' });
  await pickup.waitFor();
  const hours = await pickup.locator('p').innerText();
  assert.equal(hours, '週二至週六，上午十時至下午六時。');
  assert.equal(await button.evaluate(el => el === document.activeElement), true, '展開後焦點應留在按鈕');
  return `${await pickup.getByRole('heading').innerText()}，${hours}焦點在「${await button.innerText()}」。`;
}
