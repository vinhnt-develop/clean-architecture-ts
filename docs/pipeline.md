# Pipeline và vòng đời server

[← Mục lục tài liệu](README.md)

![Pipeline HTTP từ request tới response và nhánh xử lý lỗi](assets/http-pipeline.png)

## Khởi động

1. [Entry point](../src/main.ts) nạp cấu hình môi trường và gọi composition root.
2. [Composition root](../src/presentation/express/composition/container.ts) kiểm tra cấu hình và ghép logger, PostgreSQL, Redis khi được chọn làm rate-limit store, use case, module và HTTP app.
3. [HTTP server](../src/presentation/express/composition/server.ts) kiểm tra tài nguyên trước khi mở cổng. Khi shutdown, server ngừng nhận traffic và đóng tài nguyên đã đăng ký.

## Xử lý request

[HTTP platform](../src/presentation/express/platform.ts) gắn request ID và ghi log khi request kết thúc, sau đó áp dụng Helmet, compression và CORS theo cấu hình. [Express app](../src/presentation/express/app.ts) mount các router, rồi gắn 404 fallback và error middleware.

API đi qua router `/api` và router version `/v1`. Rate limit áp dụng cho nhóm API. Route có tham số chạy schema Zod trước controller. Controller gọi use case và tạo HTTP response. Use case gọi interface repository. Composition đã truyền implementation Drizzle, nên đường thực thi tiếp tục xuống PostgreSQL.

Ở nhánh lỗi, middleware cuối pipeline ánh xạ lỗi có mã sang HTTP status, ghi log lỗi server và trả thông báo lỗi phù hợp. Health và Swagger có router riêng ở cấp ứng dụng.

[Express middleware](https://expressjs.com/en/guide/using-middleware.html) · [Express health checks và graceful shutdown](https://expressjs.com/en/advanced/healthcheck-graceful-shutdown.html)


## Các điểm mở rộng ở biên HTTP

| Vị trí | Khi cần thêm |
| --- | --- |
| Cấu hình HTTP | Tách cấu hình CORS, proxy, timeout và security headers khi có nhiều môi trường hoặc chính sách riêng. |
| Middleware route | Gắn authentication, authorization, body validation và idempotency vào nhóm endpoint cần chúng. Với API ghi, giới hạn kích thước payload và xác định thứ tự parse/validate. |
| DTO và mapper | Dùng mapper khi HTTP contract cần chuyển đổi output application hoặc có nhiều kiểu biểu diễn. |
| OpenAPI | Thêm security schemes, response phân trang hoặc các schema dùng chung khi hợp đồng yêu cầu. Operation thuộc docs của module, router chịu trách nhiệm bind. |
| Versioning | Giữ mỗi version trong router riêng. Chọn chiến lược tương thích và thời hạn bỏ version cũ khi phát hành thay đổi breaking. |
