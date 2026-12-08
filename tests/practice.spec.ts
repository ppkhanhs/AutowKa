import { Buffer } from 'node:buffer';
import { expect, test } from '@playwright/test';

test('đăng nhập thành công', async ({ page }) => {
  await page.goto('/practice.html?scenario=login');
  await page.getByLabel('Email').fill('qa@example.test');
  await page.getByLabel('Mật khẩu').fill('academy123');
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page.getByRole('heading', { name: 'Khu vực thành viên' })).toBeVisible();
});

test('chờ dữ liệu hiển thị và nút được bật', async ({ page }) => {
  await page.goto('/practice.html?scenario=dynamic');
  await page.getByRole('button', { name: 'Tải dữ liệu', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Dữ liệu đã sẵn sàng');
  await expect(page.getByRole('button', { name: 'Xem kết quả' })).toBeEnabled();
});

test('đặt hàng với đúng tổng giá', { tag: '@smoke' }, async ({ page }) => {
  await page.goto('/practice.html?scenario=shop');
  const item = page.getByRole('listitem').filter({ hasText: 'Bàn phím cơ' });
  await item.getByRole('button', { name: 'Thêm vào giỏ' }).click();
  await expect(page.getByTestId('total')).toHaveText('Tổng tiền: 750.000 ₫');
  await page.getByRole('button', { name: 'Đặt hàng' }).click();
  await expect(page.getByRole('status')).toHaveText('Đặt hàng thành công');
});

test('gom điều kiện đúng trong một dòng của bảng', async ({ page }) => {
  await page.goto('/practice.html?scenario=table');
  await page.getByLabel('Tìm thành viên').fill('Mai Linh');
  await expect(page.getByRole('row')).toHaveCount(2);
  const row = page.getByRole('row').filter({ hasText: 'Mai Linh' });
  await expect(row.getByRole('cell', { name: 'Đang hoạt động' })).toBeVisible();
});

test('xác nhận mã trong iframe', async ({ page }) => {
  await page.goto('/practice.html?scenario=frame');
  const frame = page.frameLocator('iframe[title="Biểu mẫu nhúng"]');
  await frame.getByLabel('Mã xác nhận').fill('2468');
  await frame.getByRole('button', { name: 'Xác nhận mã' }).click();
  await expect(frame.getByRole('status')).toHaveText('Đã xác nhận');
});

test('mở hóa đơn ở tab mới', async ({ page }) => {
  await page.goto('/practice.html?scenario=popup');
  const pending = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Mở hóa đơn' }).click();
  const popup = await pending;
  await expect(popup.getByRole('heading', { name: 'Hóa đơn mẫu' })).toBeVisible();
});

test('đồng ý xóa bản nháp trong JavaScript dialog', async ({ page }) => {
  await page.goto('/practice.html?scenario=dialog');
  page.once('dialog', async dialog => { await dialog.accept(); });
  await page.getByRole('button', { name: 'Xóa bản nháp' }).click();
  await expect(page.getByRole('status')).toHaveText('Đã xóa bản nháp');
});

test('upload dữ liệu từ bộ nhớ và tải CSV', async ({ page }) => {
  await page.goto('/practice.html?scenario=upload');
  await page.getByLabel('Tệp đính kèm').setInputFiles({
    name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('QA Academy'),
  });
  await expect(page.getByRole('status')).toHaveText('Đã chọn: notes.txt');
  const pending = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Tải mẫu CSV' }).click();
  expect((await pending).suggestedFilename()).toBe('academy.csv');
});

test('kiểm tra hợp đồng dữ liệu sản phẩm bằng HTTP', async ({ request }) => {
  const response = await request.get('/api/products.json');
  await expect(response).toBeOK();
  expect(await response.json()).toEqual(expect.arrayContaining([
    expect.objectContaining({ id: 1, name: 'Bàn phím cơ', price: 750000 }),
  ]));
});

test('UI hiển thị thông báo khi API bị mock lỗi', async ({ page }) => {
  await page.route('**/api/products.json', route =>
    route.fulfill({ status: 503, json: { message: 'Unavailable' } }));
  await page.goto('/practice.html?scenario=network');
  await page.getByRole('button', { name: 'Gọi API' }).click();
  await expect(page.getByRole('status')).toHaveText('Không thể tải dữ liệu');
});
