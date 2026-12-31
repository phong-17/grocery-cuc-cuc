# Tiệm Cúc Cúc

Web app đặt bánh, sữa trong công ty. Next.js (App Router, Server Actions) làm việc trực tiếp với Neon Postgres, deploy trên Vercel, không có backend riêng.

## Cách hoạt động

1. Admin tạo **ngày đặt hàng** ở màn Tạo ngày đặt hàng, ví dụ 08/01, và chọn các món sẽ bán trong ngày đó.
2. User chỉ đặt được cho ngày đã mở. Đặt, sửa và huỷ được đến hết ngày hôm trước (07/01), khi đơn chưa thanh toán và admin chưa đóng nhận đơn.
3. Admin có thể **thêm đơn** hộ người khác, cho tài khoản có sẵn hoặc chỉ ghi tên người không có tài khoản. Admin thêm được cả khi ngày đó đã đóng hay đã qua hạn.
4. User bấm Thanh toán, quét QR rồi bấm "Tôi đã chuyển khoản". Đơn khoá sửa và chuyển sang chờ xác nhận.
5. Admin kiểm tra tiền về rồi bấm "Đã nhận tiền", lúc này `payment = true`. Nếu chưa nhận được thì trả đơn về chưa thanh toán.

Đơn của ngày đã qua không sửa được nhưng vẫn thanh toán được. Mọi mốc ngày tính theo giờ Việt Nam. Các luật này nằm trong `src/server/order-service.ts`, có test ở `tests/`.

## Chạy và deploy

Xem [HUONG-DAN.md](HUONG-DAN.md).

## Lệnh khác

| Lệnh | Việc |
| --- | --- |
| `npm test` | Test các luật đặt, sửa, thanh toán |
| `npm run lint` | Kiểm tra lint |
| `npm run typecheck` | Kiểm tra kiểu |

Đổi tên tiệm ở `src/lib/config.ts`. Bảng màu nằm ở đầu `src/app/globals.css`.
