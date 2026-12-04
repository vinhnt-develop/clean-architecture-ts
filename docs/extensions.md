# Adapter và khả năng mở rộng

[Mục lục](README.md)

| Nhu cầu | Contract đề xuất | Adapter và điều kiện tích hợp |
| --- | --- | --- |
| Cấu hình và logger | Config port khi use case cần giá trị cấu hình, LoggerPort cho log có cấu trúc | Joi tại startup và Pino; phân nhóm cấu hình khi số lượng option tăng. |
| Cache | CachePort | Redis với TTL, quy ước key, invalidation, giới hạn truy cập và policy khi cache lỗi. |
| Identity và thời gian | ID generator, clock, OAuth provider | UUID và system clock khi cần thay bằng fake; OAuth adapter quản lý giao thức ở biên. |
| Security | Password hasher, token signer/verifier, digest, encryption, random generator | Chỉ thêm theo tính năng. Áp dụng vòng đời secret, quản lý khóa và chính sách rotation. |
| Storage | Object storage | Local, S3 hoặc GCS theo yêu cầu; xác định quyền, thời hạn URL và cleanup. |
| Notification | Email sender, push notification | SMTP hoặc provider API; xác định retry, trạng thái và chống gửi trùng. |
| Messaging và outbox | Event publisher, message publisher, outbox | In-memory trong một process, broker cho liên tiến trình; outbox khi ghi DB và phát tin cần phối hợp đáng tin cậy. |
| Queue và workers | Task queue | BullMQ hoặc dịch vụ queue; thiết kế idempotency, timeout, retry và dead-letter. |
| HTTP outbound | HTTP client | Fetch adapter khi tích hợp API ngoài; cấu hình timeout, ánh xạ lỗi, retry có giới hạn. |
| Observability | Metrics và tracing khi cần ranh giới adapter | OpenTelemetry, exporter và correlation; chọn tín hiệu theo mục tiêu vận hành. |
| Resilience | Chính sách ngay tại integration bị ảnh hưởng | Timeout trước; retry với backoff cho thao tác an toàn; circuit breaker khi cần giới hạn tác động dây chuyền. |

## Vòng đời và readiness

Đưa một thành phần vào cơ chế quản lý tài nguyên khi tiến trình sở hữu việc kiểm tra hoặc đóng nó. Thành phần thiết yếu ảnh hưởng readiness. Thành phần có thể suy giảm cần chính sách fallback rõ ràng. Khi có worker, xác định cách ngừng nhận job và đợi công việc đang chạy trong thời hạn shutdown.

## Adapter đầu vào mở rộng

CLI, worker và gRPC có thể gọi cùng use case qua hợp đồng application. Mỗi adapter có kiểu payload, validation, lỗi và vòng đời của riêng nó. Nếu các entry point có thời gian triển khai hoặc quyền vận hành khác nhau, cân nhắc composition root riêng cho từng tiến trình.

[Danh mục thư mục V2](structure.md) · [Vận hành](security.md)
