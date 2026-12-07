import { expect, test } from '@playwright/test';
import { labs } from '../dist/labs.js';
import { lessons } from '../dist/content.js';
import { questions } from '../dist/questions.js';
import { courseCatalog } from '../dist/course-review.js';

test('mỗi bài có tình huống, mã ví dụ và kết quả mong đợi', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/');
  for (const lesson of lessons) {
    await page.goto('/#lesson/' + lesson.id);
    const example = page.getByRole('region', { name: 'Ví dụ thực tế' });
    await expect(example.getByRole('heading', { name: lesson.example.title, exact: true })).toBeVisible();
    await expect(example.getByRole('heading', { name: 'Kết quả mong đợi' })).toBeVisible();
    const samples = example.locator(':scope > .code-block code');
    await expect(samples).toHaveCount(lesson.example.blocks.length);
    for (const [index, block] of lesson.example.blocks.entries()) {
      expect(await samples.nth(index).textContent()).toBe(block.code);
    }
  }
});

test('tìm ví dụ theo tình huống và sao chép đúng tệp trên màn hình hẹp', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.keyboard.press('Control+k');
  await page.getByRole('textbox', { name: 'Tìm bài học, bài lab hoặc khóa học' }).fill('Gom thao tác giỏ hàng dùng chung');
  await page.getByRole('dialog').getByRole('link', { name: /Page Object Model và helper/ }).click();
  const example = page.getByRole('region', { name: 'Ví dụ thực tế' });
  const spec = example.locator('.code-block').filter({ has: page.getByText('tests/pom.spec.ts', { exact: true }) });
  await spec.getByRole('button', { name: 'Sao chép' }).click();
  const displayed = await spec.locator('code').textContent();
  await expect.poll(async () => (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n')).toBe(displayed);
  await expect(example.getByRole('link', { name: /Mở màn hình demo/ })).toHaveAttribute('href', 'practice.html?scenario=shop');
  await example.getByText('Cách chạy trên máy', { exact: true }).click();
  await expect(example.getByText('npx playwright test tests/pom.spec.ts --project=chromium')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('tìm bài học, lưu bài và giữ tiến độ sau khi tải lại', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Học kiểm thử tự động với Playwright');
  await expect(page.locator('.sample-code')).toContainText('/practice.html?scenario=login');
  await expect(page.getByRole('link',{name:'Thử bài đăng nhập'})).toHaveAttribute('href','#lab/login');
  await page.keyboard.press('Control+k');
  await page.getByRole('textbox', { name: 'Tìm bài học, bài lab hoặc khóa học' }).fill('viet test playwright dau tien');
  await page.getByRole('dialog').getByRole('link', { name: /Viết test Playwright đầu tiên/ }).click();
  await page.getByRole('button', { name: 'Lưu bài' }).click();
  await page.getByRole('button', { name: 'Đánh dấu hoàn thành' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Đã lưu' })).toHaveAttribute('aria-pressed','true');
  await expect(page.getByRole('button', { name: 'Đã hoàn thành' })).toBeVisible();
  await page.getByRole('navigation').getByRole('link', { name: 'Tiến độ của tôi' }).click();
  await expect(page.getByRole('link', { name: /Viết test Playwright đầu tiên/ })).toBeVisible();
  await expect(page.getByText('1/' + lessons.length, { exact: true })).toBeVisible();
});

for (const lab of labs.filter(item => item.checks.length)) {
  test('bộ chạy web · ' + lab.id, async ({ page }) => {
    await page.goto('/#lab/' + lab.id);
    const preview = page.frameLocator('#lab-frame');
    await expect(preview.locator('#demo > *').first()).toBeVisible();
    await page.getByRole('button', { name: 'Nạp mã mẫu' }).click();
    await page.getByRole('button', { name: 'Chạy test' }).click();
    await expect(page.getByRole('log')).toContainText('Hoàn thành nhiệm vụ');
    await expect(page.locator('#lab-status')).toHaveText('Đã hoàn thành');
  });
}

test('lab phản hồi rõ lỗi cú pháp, assertion sai và nhiệm vụ chưa đủ', async ({ page }) => {
  await page.goto('/#lab/login');
  const code = page.getByRole('textbox', { name: 'Mã test' });
  const run = page.getByRole('button', { name: 'Chạy test' });
  await expect(page.frameLocator('#lab-frame').getByRole('heading')).toHaveText('Đăng nhập');
  await code.fill("await page.getByLabel('Email').fill('qa@example.test');");
  await run.click();
  await expect(page.getByRole('log')).toContainText('Còn 1 kiểm tra');
  await code.fill("await expect(page.getByRole('heading')).toHaveText('Sai tiêu đề');");
  await run.click();
  await expect(page.getByRole('log')).toContainText('chưa đạt');
  await code.fill('unexpected()');
  await run.click();
  await expect(page.getByRole('log')).toContainText('Cần “await”');
});

test('lab cục bộ xuất spec, lưu bản nháp và cho phép xác nhận đã làm', async ({ page }) => {
  await page.goto('/#lab/popup');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Tải spec' }).click();
  expect((await download).suggestedFilename()).toBe('popup.spec.ts');
  const source = page.getByRole('textbox', { name: 'Mã test' });
  await source.fill('// Bản nháp popup');
  await page.getByRole('button', { name: 'Tôi đã chạy thành công' }).click();
  await page.reload();
  await expect(source).toHaveValue('// Bản nháp popup');
  await expect(page.getByRole('button', { name: 'Đã đánh dấu hoàn thành' })).toHaveAttribute('aria-pressed','true');
});

test('quiz giải thích từng câu, ghi nhận điểm và ôn câu sai', async ({ page }) => {
  const startQuestions = questions.filter(question => question.module === 'start');
  await page.goto('/#quiz');
  await page.getByLabel('Chủ đề').selectOption('start');
  await page.getByRole('button', { name: 'Bắt đầu quiz' }).click();
  await expect(page.getByText('Câu 1 / ' + startQuestions.length)).toBeVisible();
  for (const [i,question] of startQuestions.entries()) {
    const answer = i === 0 ? question.options[1] : question.correct;
    await page.locator('.quiz-options').getByText(answer, { exact: true }).click();
    await expect(page.locator('.quiz-feedback')).toBeVisible();
    await page.getByRole('button', { name: i === startQuestions.length - 1 ? 'Xem kết quả' : 'Câu tiếp theo' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Kết quả quiz' })).toBeVisible();
  const correct = startQuestions.length - 1;
  await expect(page.locator('.large-score')).toHaveText(correct + '/' + startQuestions.length);
  await page.getByRole('button', { name: 'Ôn câu sai' }).click();
  await expect(page.getByText('Câu 1 / 1')).toBeVisible();
  await page.goto('/#progress');
  await expect(page.getByText(Math.round(correct / startQuestions.length * 100) + '%', { exact: true })).toBeVisible();
});

test('đối chiếu khóa học có nguồn, lọc theo stack và mở từ tìm kiếm', async ({ page }) => {
  await page.goto('/#courses');
  await expect(page.getByRole('heading', { name: 'Đối chiếu khóa học' })).toBeVisible();
  await expect(page.locator('#filtered-list article')).toHaveCount(courseCatalog.length);
  await page.getByRole('button', { name: 'Theo stack' }).click();
  await expect(page.locator('#filtered-list article')).toHaveCount(courseCatalog.filter(item => item.track === 'Theo stack').length);
  await expect(page.getByRole('link', { name: 'Đọc đề cương gốc · Playwright Python and Pytest for Web Automation Testing' }))
    .toHaveAttribute('href', /^https:\/\/www\.coursera\.org\/learn\//);
  await page.keyboard.press('Control+k');
  await page.getByRole('textbox', { name: 'Tìm bài học, bài lab hoặc khóa học' }).fill('Playwright Power Techniques');
  await page.getByRole('dialog').getByRole('link', { name: /Playwright Power Techniques/ }).click();
  await expect(page.locator('#course-coursera-power')).toBeFocused();
});

test('lọc tài liệu và tải bộ thực hành', async ({ page, request }) => {
  await page.goto('/#cheats');
  await page.getByRole('button', { name: 'CLI', exact: true }).click();
  await page.getByRole('textbox', { name: 'Tìm cú pháp' }).fill('chay lai de tim flaky');
  await expect(page.locator('.cheat-card')).toHaveCount(1);
  await expect(page.locator('.cheat-card')).toContainText('--repeat-each=20');
  await page.goto('/#resources');
  const href = await page.getByRole('link', { name: 'Tải bộ thực hành' }).getAttribute('href');
  const response = await request.get('/' + href);
  expect(response.ok()).toBe(true);
  expect((await response.body()).subarray(0,2).toString()).toBe('PK');
});

test('điều hướng và giao diện sáng ở màn hình điện thoại', async ({ page }) => {
  await page.emulateMedia({colorScheme:'dark'});
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await expect(page.locator('.sample-code')).toBeHidden();
  await expect(page.getByRole('link',{name:'Bắt đầu học'})).toBeVisible();
  const quickNav = page.getByRole('navigation', {name:'Điều hướng nhanh'});
  await expect(quickNav.getByRole('link', {name:'Tổng quan'})).toHaveAttribute('aria-current','page');
  await page.getByRole('button', { name: 'Mở menu' }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'Phòng thực hành' }).click();
  await expect(page.getByRole('heading', { name: 'Phòng thực hành', exact:true })).toBeVisible();
  await expect(quickNav.getByRole('link', {name:'Thực hành'})).toHaveAttribute('aria-current','page');
  await page.getByRole('button', { name: 'Nâng cao', exact:true }).click();
  await expect(page.locator('.lab-card')).toHaveCount(2);
  await page.getByRole('button', { name: 'Bật giao diện sáng' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('tìm kiếm hỗ trợ phím mũi tên và trả focus khi đóng', async ({ page }) => {
  await page.goto('/');
  const search = page.getByRole('button',{name:/Tìm bài học/});
  await search.click();
  const input = page.getByRole('textbox',{name:'Tìm bài học, bài lab hoặc khóa học'});
  await input.fill('khongco001');
  await expect(page.getByRole('dialog').getByRole('status')).toHaveText('0 kết quả');
  await input.fill('viet test playwright dau tien');
  await input.press('ArrowDown');
  await expect(page.getByRole('dialog').getByRole('link').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(search).toBeFocused();
});

test('lab khôi phục nháp sau khi nạp mẫu và chỉ vị trí cần sửa',async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/#lab/login');
  await expect(page.frameLocator('#lab-frame').getByRole('heading')).toHaveText('Đăng nhập');
  const source = page.getByRole('textbox',{name:'Mã test'});
  await page.getByRole('button',{name:'Xem ứng dụng'}).click();
  await expect(page.getByRole('region',{name:'Ứng dụng demo'})).toBeFocused();
  await page.getByRole('button',{name:'Về trình soạn'}).click();
  await expect(source).toBeFocused();
  const draft = '// Ghi chú\nlỗi';
  await source.fill(draft);
  await page.getByRole('button',{name:'Nạp mã mẫu'}).click();
  expect(await source.evaluate(editor => editor.scrollLeft)).toBe(0);
  await page.getByRole('button',{name:'Hoàn tác nạp mẫu'}).click();
  await expect(source).toHaveValue(draft);
  await source.press('Control+Enter');
  await page.getByRole('button',{name:'Sửa ở dòng 2'}).click();
  await expect(source).toBeFocused();
  expect(await source.evaluate((editor:HTMLTextAreaElement) =>
    editor.value.slice(editor.selectionStart,editor.selectionEnd))).toBe('lỗi');
});

test('có thể dừng lab đang chờ assertion rồi chạy lại',async ({page}) => {
  await page.goto('/#lab/dynamic');
  await expect(page.frameLocator('#lab-frame').getByRole('heading')).toHaveText('Tải dữ liệu');
  const source = page.getByRole('textbox',{name:'Mã test'});
  await source.fill("await expect(page.getByRole('status')).toHaveText('Chưa sẵn sàng');");
  await page.getByRole('button',{name:'Chạy test'}).click();
  await page.getByRole('button',{name:'Dừng chạy'}).click();
  await expect(page.locator('#lab-status')).toHaveText('Đã dừng');
  await page.getByRole('button',{name:'Nạp mã mẫu'}).click();
  await page.getByRole('button',{name:'Chạy test'}).click();
  await expect(page.locator('#lab-status')).toHaveText('Đã hoàn thành');
});
