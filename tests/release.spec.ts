import { expect, test } from '@playwright/test';

const discounts = [
  { requirement: 'AC-02', subtotal: '499999', code: 'SAVE10', status: 'Đơn hàng chưa đạt 500.000 ₫', total: '499.999', smoke: false },
  { requirement: 'AC-01', subtotal: '500000', code: 'SAVE10', status: 'Áp dụng mã SAVE10', total: '450.000', smoke: true },
  { requirement: 'AC-01', subtotal: '500001', code: 'SAVE10', status: 'Áp dụng mã SAVE10', total: '450.001', smoke: false },
  { requirement: 'AC-03', subtotal: '500000', code: 'WRONG', status: 'Mã ưu đãi không hợp lệ', total: '500.000', smoke: false },
];

for (const entry of discounts) {
  test(entry.requirement + ' · ' + entry.subtotal + ' VND / ' + entry.code,
    { tag: entry.smoke ? ['@release', '@smoke'] : '@release' }, async ({ page }) => {
    await page.goto('/practice.html?scenario=discount');
    await page.getByLabel('Tạm tính (VND)').fill(entry.subtotal);
    await page.getByLabel('Mã ưu đãi').fill(entry.code);
    await page.getByRole('button', { name: 'Áp dụng mã' }).click();

    await expect(page.getByRole('status')).toHaveText(entry.status);
    await expect(page.getByTestId('payable')).toHaveText('Tổng thanh toán: ' + entry.total + ' ₫');
  });
}

test('AC-04 · phân quyền phê duyệt trên UI mô phỏng', { tag: '@release' }, async ({ page }) => {
  await page.goto('/practice.html?scenario=permissions');
  const role = page.getByLabel('Vai trò thử nghiệm');
  const approve = page.getByRole('button', { name: 'Phê duyệt hoàn tiền' });

  await test.step('Người xem chỉ có quyền đọc', async () => {
    await role.selectOption('viewer');
    await expect(approve).toBeDisabled();
    await expect(page.getByRole('status')).toHaveText('Đang chờ phê duyệt');
  });
  await test.step('Quản lý xác nhận một lần', async () => {
    await role.selectOption('manager');
    await expect(approve).toBeEnabled();
    await approve.click();
    await expect(page.getByRole('status')).toHaveText('Yêu cầu đã được phê duyệt');
    await expect(approve).toBeDisabled();
  });
});

test('AC-05 · giao diện phục hồi sau lần đầu nhận 503', { tag: '@release' }, async ({ page }) => {
  await page.route('**/api/products.json', route =>
    route.fulfill({ status: 503, json: { message: 'Unavailable' } }), { times: 1 });
  await page.goto('/practice.html?scenario=network');
  const load = page.getByRole('button', { name: 'Gọi API' });

  await load.click();
  await expect(page.getByRole('status')).toHaveText('Không thể tải dữ liệu');
  await expect(page.getByRole('listitem')).toHaveCount(0);
  await load.click();
  await expect(page.getByRole('status')).toHaveText('Đã tải 3 sản phẩm');
  await expect(page.getByRole('listitem')).toHaveCount(3);
});

test('AC-06 · danh mục tuân thủ hợp đồng dữ liệu', { tag: ['@release', '@smoke'] }, async ({ request }) => {
  const response = await request.get('/api/products.json');
  await expect(response).toBeOK();
  expect(response.headers()['content-type']).toContain('application/json');

  const products: { id: number; name: string; price: number }[] = await response.json();
  expect(Array.isArray(products)).toBe(true);
  expect(products.length).toBeGreaterThan(0);
  for (const product of products) {
    expect(product).toMatchObject({
      id: expect.any(Number),
      name: expect.any(String),
      price: expect.any(Number),
    });
    expect(product.name.trim().length).toBeGreaterThan(0);
    expect(product.price).toBeGreaterThanOrEqual(0);
  }
  expect(new Set(products.map(product => product.id)).size).toBe(products.length);
});
