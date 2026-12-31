# Hướng dẫn Tiệm Cúc Cúc

App dùng một database duy nhất trên Neon, cả khi chạy trên máy lẫn khi deploy.

## Cài đặt (làm một lần)

1. Vào [Neon](https://neon.tech), tạo project (region Singapore), bấm **Connect** và chép chuỗi kết nối.
2. Mở file `.env` (không phải `.env.example`, file đó sẽ lên GitHub), dán vào `DATABASE_URL`, rồi đổi `sslmode=require` thành `sslmode=verify-full`.
3. Chạy:

```bash
npm run db:migrate    # tạo bảng
npm run db:seed       # tạo tài khoản admin
```

## Chạy trên máy

```bash
npm run dev
```

Mở http://localhost:3000. Dữ liệu bạn thử ở đây cũng hiện trên bản deploy.

## Deploy

**Lần đầu:**

1. Tạo repo **Private** trên GitHub rồi đẩy code lên:
   ```bash
   git add .
   git commit -m "Tiệm Cúc Cúc"
   git remote add origin https://github.com/<tài-khoản>/<tên-repo>.git
   git push -u origin main
   ```
2. Trên [Vercel](https://vercel.com): **Add New > Project**, chọn repo, thêm `DATABASE_URL` và `SESSION_SECRET` (chép từ `.env`, bỏ dấu ngoặc kép), rồi **Deploy**.

**Các lần sau:**

Nếu thư mục `drizzle/` có file mới thì chạy `npm run db:migrate` trước.

```bash
git add .
git commit -m "mô tả thay đổi"
git push
```

Gói Vercel miễn phí chỉ cho dùng [phi thương mại](https://vercel.com/legal/terms), mà app này có thu tiền. Bạn cân nhắc trước khi deploy.

## Ảnh QR

Lưu ảnh thành `public/qr.png` rồi deploy lại.

## Quên mật khẩu admin

```bash
npm run admin:create -- admin <mật khẩu mới>
```
