import { test, expect, type APIRequestContext } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';

test.describe.configure({ mode:'serial' });
test.skip(Boolean(process.env.BASE_URL), 'Các ca tạo và khóa tài khoản chỉ chạy trên database test riêng.');

const headers = { 'X-Academy-Request':'1' };
const password = 'Mat-khau-thu-nghiem-58';
const email = () => 'qa-' + randomUUID() + '@example.test';
const endpoint = (action: string) => '/api/academy?action=' + action;
const post = (api: APIRequestContext, action: string, data: object) => api.post(endpoint(action), { headers, data });
async function register(api: APIRequestContext, address: string, name: string) {
  const response = await post(api,'register',{ name, email:address, password });
  expect(response.status()).toBe(201);
  return (await (await api.get(endpoint('session'))).json()).user;
}

test('học viên giữ tiến độ trên hai thiết bị và tách khỏi dữ liệu khách', async ({ page, browser, baseURL }) => {
  const address = email();
  await page.goto('/#lesson/first-test');
  await page.getByRole('button',{ name:'Lưu bài' }).click();
  await page.goto('/#account/register');
  await page.getByLabel('Tên hiển thị').fill('Linh QA');
  await page.getByLabel('Email', { exact:true }).fill(address);
  await page.getByLabel('Mật khẩu').fill(password);
  await page.getByRole('button',{ name:'Tạo tài khoản' }).click();
  await expect(page.getByRole('heading',{ name:'Tài khoản của tôi' })).toBeVisible();
  await page.goto('/#lesson/first-test');
  await expect(page.getByRole('button',{ name:'Lưu bài' })).toHaveAttribute('aria-pressed','false');
  await page.getByRole('button',{ name:'Đánh dấu hoàn thành' }).click();
  await page.goto('/#account');
  await page.getByRole('button',{ name:'Đăng xuất' }).click();
  await expect(page.getByRole('heading',{ name:'Đăng nhập' })).toBeVisible();
  await page.goto('/#lesson/first-test');
  await expect(page.getByRole('button',{ name:'Đã lưu' })).toBeVisible();
  await expect(page.getByRole('button',{ name:'Đánh dấu hoàn thành' })).toBeVisible();

  const other = await browser.newContext({ baseURL });
  try {
    const second = await other.newPage();
    await second.goto('/#account');
    await second.getByLabel('Email', { exact:true }).fill(address);
    await second.getByLabel('Mật khẩu').fill(password);
    await second.getByRole('button',{ name:'Đăng nhập' }).click();
    await expect(second.getByRole('heading',{ name:'Tài khoản của tôi' })).toBeVisible();
    await second.goto('/#lesson/first-test');
    await expect(second.getByRole('button',{ name:'Đã hoàn thành' })).toBeVisible();
    await expect(second.getByRole('button',{ name:'Lưu bài' })).toBeVisible();
  } finally { await other.close(); }
});

test('bản nháp và lượt quiz được gộp theo thay đổi riêng của học viên', async ({ request, playwright, baseURL }) => {
  const user = await register(request,email(),'Học viên A');
  const duplicate = await post(request,'register',{ name:'Trùng email', email:user.email.toUpperCase(), password });
  expect(duplicate.status()).toBe(409);
  const change = { userId:user.id, id:randomUUID(), fields:{ 'drafts.login':'// nháp A' }, attempts:1, best:80 };
  const notes = { ...change, id:randomUUID(), fields:{ 'bookmarks.roles':true }, attempts:0, best:0 };
  const responses = await Promise.all([post(request,'progress',change),post(request,'progress',notes),post(request,'progress',change)]);
  expect(responses.map(r => r.status())).toEqual([200,200,200]);
  const saved = await (await request.get(endpoint('session'))).json();
  expect(saved.learning).toEqual({ fields:{ 'drafts.login':'// nháp A', 'bookmarks.roles':true }, attempts:1, best:80 });

  const other = await playwright.request.newContext({ baseURL });
  try {
    await register(other,email(),'Học viên B');
    expect((await post(other,'progress',change)).status()).toBe(409);
    expect((await other.get(endpoint('dashboard'))).status()).toBe(403);
    expect((await (await other.get(endpoint('session'))).json()).learning.fields).toEqual({});
  } finally { await other.dispose(); }
});

test('admin xem thống kê, quản lý đăng ký, khóa và mở lại học viên', async ({ page, request, playwright, baseURL }) => {
  const admin = await register(page.request,email(),'Quản trị thử');
  execFileSync(process.execPath,['scripts/grant-admin.mjs',admin.id],{ env:{ ...process.env,
    ACADEMY_DATA_DIR:process.env.ACADEMY_E2E_DATA_DIR, VERCEL:'', NODE_ENV:'test', TURSO_DATABASE_URL:'', TURSO_AUTH_TOKEN:'' } });
  const studentEmail = email();
  await register(request,studentEmail,'Người học quản trị thử');
  await page.goto('/#admin');
  await expect(page.getByRole('heading',{ name:'Quản trị học viện' })).toBeVisible();
  await expect(page.getByText('Trình duyệt truy cập',{exact:true})).toBeVisible();
  await page.getByLabel('Khoảng thời gian').selectOption('30');
  await page.getByText('Thống kê từng ngày',{exact:true}).click();
  await expect(page.getByRole('table',{ name:'Truy cập và đăng ký theo ngày' }).locator('tbody tr')).toHaveCount(30);
  await page.getByLabel('Tìm học viên').fill(studentEmail);
  await page.getByRole('button',{ name:'Tìm', exact:true }).click();
  const row = page.getByRole('row').filter({ hasText:studentEmail });
  await row.getByRole('button',{ name:'Khóa ' + studentEmail, exact:true }).click();
  await expect(row.getByText('Đã khóa',{exact:true})).toBeVisible();
  expect((await (await request.get(endpoint('session'))).json()).user).toBeNull();
  expect((await post(request,'login',{email:studentEmail,password})).status()).toBe(401);
  await row.getByRole('button',{ name:'Mở khóa ' + studentEmail, exact:true }).click();
  await expect(row.getByText('Hoạt động',{exact:true})).toBeVisible();
  expect((await post(request,'login',{email:studentEmail,password})).status()).toBe(200);

  const visitor = await playwright.request.newContext({baseURL});
  try {
    const before = await (await page.request.get(endpoint('dashboard'))).json();
    expect((await post(visitor,'visit',{})).ok()).toBe(true);
    expect((await post(visitor,'visit',{})).ok()).toBe(true);
    const after = await (await page.request.get(endpoint('dashboard'))).json();
    expect(after.views).toBeGreaterThanOrEqual(before.views + 2);
    expect(after.browsers).toBeGreaterThanOrEqual(before.browsers + 1);
    const daily: { views: number; registrations: number }[] = after.daily;
    expect(after.views).toBe(daily.reduce((n, day) => n + day.views, 0));
    expect(after.registrations).toBe(daily.reduce((n, day) => n + day.registrations, 0));
    await page.getByRole('button',{name:'Tạm dừng đăng ký'}).click();
    await expect(page.getByRole('button',{name:'Mở đăng ký'})).toBeVisible();
    expect((await post(visitor,'register',{name:'Khách',email:email(),password})).status()).toBe(403);
    await page.getByRole('button',{name:'Mở đăng ký'}).click();
    await expect(page.getByRole('button',{name:'Tạm dừng đăng ký'})).toBeVisible();
    await register(visitor,email(),'Học viên mới');
  } finally { await visitor.dispose(); }
});
