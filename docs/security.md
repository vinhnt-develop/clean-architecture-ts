# Security và vận hành

[← Mục lục tài liệu](README.md)

| Biên | Kiểm soát trong repo | Cần xác nhận khi deploy |
| --- | --- | --- |
| HTTP | Helmet, CORS allowlist theo cấu hình, rate limit nhóm API, timeout và trusted proxy có cấu hình | Chính sách TLS, origin và cấu hình trust proxy khớp topology thực tế. |
| Dữ liệu trả về | Zod DTO, response User gồm ID và tên, thông báo 5xx được giản lược | Phạm vi dữ liệu và quyền truy cập. Endpoint User hiện public. |
| Kết nối | PostgreSQL, Redis khi chọn Redis rate-limit store, kiểm tra trước khi listen | Tài khoản DB quyền tối thiểu, kiểm soát mạng, quản lý bí mật và cấu hình mã hóa phù hợp. |
| Vận hành | Request ID, log hoàn tất request, health endpoints, graceful shutdown | Kiểm tra migration trong quy trình deploy. Readiness hiện phản ánh kết nối, chưa kiểm chứng schema. |
| Tài liệu HTTP | Swagger UI và OpenAPI chỉ mount khi bật cấu hình | Chọn phạm vi truy cập tài liệu ở môi trường triển khai. |

CORS là chính sách của browser. Chính sách xác thực và phân quyền phải được thiết kế theo phạm vi sử dụng dữ liệu. Dùng [.env.example](../.env.example) làm mẫu cấu hình. Cấp giá trị thật qua môi trường deploy.

[Express security best practices](https://expressjs.com/en/advanced/best-practice-security.html) · [Pipeline và lifecycle](pipeline.md)
