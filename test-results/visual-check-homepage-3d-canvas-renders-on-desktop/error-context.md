# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: visual-check.spec.ts >> homepage 3d canvas renders on desktop
- Location: visual-check.spec.ts:7:7

# Error details

```
Error: expect(received).toBeGreaterThan(expected)

Expected: > 100
Received:   0
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - main [ref=e2]:
    - generic [ref=e3]:
      - generic [ref=e5]:
        - button "VI" [pressed] [ref=e6]
        - button "EN" [ref=e7]
        - button "中" [ref=e8]
      - generic [ref=e9]:
        - generic [ref=e10]:
          - generic [ref=e12]: Nền tảng học ngoại ngữ tích hợp AI
          - heading "Học ngoại ngữ thực tế cùng AI" [level=1] [ref=e14]
          - paragraph [ref=e16]: Luyện nói, luyện viết, ôn từ vựng ngắt quãng, lộ trình theo trình độ và theo dõi tiến bộ trong một không gian học tập tập trung.
          - generic [ref=e18]:
            - link "Bắt đầu miễn phí" [ref=e19] [cursor=pointer]:
              - /url: /register
            - link "Đăng nhập" [ref=e20] [cursor=pointer]:
              - /url: /login
        - generic [ref=e24]:
          - generic [ref=e25]:
            - paragraph [ref=e26]: AI
            - paragraph [ref=e27]: Live
          - generic [ref=e28]:
            - paragraph [ref=e29]: SRS
            - paragraph [ref=e30]: Live
          - generic [ref=e31]:
            - paragraph [ref=e32]: CMS
            - paragraph [ref=e33]: Live
    - generic [ref=e34]:
      - heading "Mọi thứ bạn cần để giỏi ngoại ngữ" [level=2] [ref=e36]
      - generic [ref=e37]:
        - generic [ref=e39]:
          - generic [ref=e40]: SP
          - heading "Luyện nói AI" [level=3] [ref=e41]
          - paragraph [ref=e42]: Ghi âm, nhận diện lời nói, AI chấm phát âm và độ trôi chảy.
        - generic [ref=e44]:
          - generic [ref=e45]: WR
          - heading "Luyện viết AI" [level=3] [ref=e46]
          - paragraph [ref=e47]: Phản hồi theo tiêu chí ngữ pháp, từ vựng, mạch lạc và sửa lỗi.
        - generic [ref=e49]:
          - generic [ref=e50]: SR
          - heading "Sổ từ vựng SRS" [level=3] [ref=e51]
          - paragraph [ref=e52]: Lưu từ và ôn tập ngắt quãng để nhớ lâu.
        - generic [ref=e54]:
          - generic [ref=e55]: PT
          - heading "Lộ trình cá nhân" [level=3] [ref=e56]
          - paragraph [ref=e57]: Bài kiểm tra đầu vào tạo lộ trình học phù hợp trình độ.
        - generic [ref=e59]:
          - generic [ref=e60]: XP
          - heading "Gamification" [level=3] [ref=e61]
          - paragraph [ref=e62]: XP, chuỗi ngày, huy hiệu và bảng xếp hạng tạo động lực.
        - generic [ref=e64]:
          - generic [ref=e65]: CM
          - heading "CMS quản trị" [level=3] [ref=e66]
          - paragraph [ref=e67]: Quản lý khóa học, chương, bài học, bài tập và từ vựng.
    - generic [ref=e68]:
      - heading "Bắt đầu chỉ với 3 bước" [level=2] [ref=e70]
      - generic [ref=e71]:
        - generic [ref=e73]:
          - generic [ref=e74]: "1"
          - heading "Kiểm tra đầu vào" [level=3] [ref=e75]
          - paragraph [ref=e76]: Làm bài test để xác định trình độ.
        - generic [ref=e78]:
          - generic [ref=e79]: "2"
          - heading "Học theo lộ trình" [level=3] [ref=e80]
          - paragraph [ref=e81]: Hệ thống đề xuất bài học phù hợp.
        - generic [ref=e83]:
          - generic [ref=e84]: "3"
          - heading "Luyện cùng AI" [level=3] [ref=e85]
          - paragraph [ref=e86]: Thực hành nói/viết và nhận phản hồi tức thì.
    - generic [ref=e89]:
      - heading "Sẵn sàng chinh phục ngoại ngữ?" [level=2] [ref=e90]
      - paragraph [ref=e91]: Tạo tài khoản miễn phí và bắt đầu học cùng AI ngay hôm nay.
      - link "Đăng ký ngay" [ref=e92] [cursor=pointer]:
        - /url: /register
  - button "Open Next.js Dev Tools" [ref=e98] [cursor=pointer]:
    - img [ref=e99]
  - alert [ref=e102]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | for (const viewport of [
  4  |   { name: 'desktop', width: 1440, height: 900 },
  5  |   { name: 'mobile', width: 390, height: 844 },
  6  | ]) {
  7  |   test(`homepage 3d canvas renders on ${viewport.name}`, async ({ page }) => {
  8  |     await page.setViewportSize({ width: viewport.width, height: viewport.height });
  9  |     await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  10 |     await page.waitForTimeout(1200);
  11 |     const result = await page.evaluate(() => {
  12 |       const canvas = document.querySelector('canvas');
  13 |       if (!canvas) return { hasCanvas: false, width: 0, height: 0, varied: 0 };
  14 |       const rect = canvas.getBoundingClientRect();
  15 |       const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
  16 |       if (!gl) return { hasCanvas: true, width: rect.width, height: rect.height, varied: 0 };
  17 |       const points = [
  18 |         [0.5, 0.5],
  19 |         [0.35, 0.42],
  20 |         [0.65, 0.42],
  21 |         [0.38, 0.62],
  22 |         [0.68, 0.62],
  23 |         [0.5, 0.25],
  24 |         [0.5, 0.75],
  25 |       ];
  26 |       const seen = new Set<string>();
  27 |       for (const [px, py] of points) {
  28 |         const data = new Uint8Array(4);
  29 |         gl.readPixels(
  30 |           Math.floor(canvas.width * px),
  31 |           Math.floor(canvas.height * py),
  32 |           1,
  33 |           1,
  34 |           gl.RGBA,
  35 |           gl.UNSIGNED_BYTE,
  36 |           data,
  37 |         );
  38 |         seen.add(`${data[0]},${data[1]},${data[2]},${data[3]}`);
  39 |       }
  40 |       return { hasCanvas: true, width: rect.width, height: rect.height, varied: seen.size };
  41 |     });
  42 |     expect(result.hasCanvas).toBe(true);
> 43 |     expect(result.width).toBeGreaterThan(100);
     |                          ^ Error: expect(received).toBeGreaterThan(expected)
  44 |     expect(result.height).toBeGreaterThan(100);
  45 |     expect(result.varied).toBeGreaterThan(1);
  46 |   });
  47 | }
  48 | 
```