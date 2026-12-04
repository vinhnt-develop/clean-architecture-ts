# Reliability, observability và triển khai

[Mục lục](README.md)

## Ngân sách thời gian và xử lý lỗi

Xác định deadline của request từ ngoài vào. Ngân sách của DB và gọi dịch vụ con phải nằm trong deadline còn lại. Retry có backoff và jitter khi lỗi tạm thời và thao tác đủ an toàn, giới hạn số lần và tổng thời gian. Circuit breaker có thể dừng gọi dependency lỗi kéo dài, còn bulkhead giới hạn tài nguyên để một nhóm request không chiếm hết pool.

Ví dụ API đã gửi lệnh thanh toán nhưng client nhận timeout. Trạng thái thực của lệnh có thể chưa rõ. Gọi lại cần khóa idempotency hoặc đối soát. Chỉ retry theo các lỗi xác định và ghi log lý do.

## Tín hiệu vận hành

| Tín hiệu | Mục đích | Ví dụ |
| --- | --- | --- |
| Logs | Sự kiện và ngữ cảnh cụ thể | Request ID, error code, duration, trạng thái. Loại credential và dữ liệu nhạy cảm. |
| Metrics | Xu hướng, ngưỡng và cảnh báo | Tỷ lệ lỗi, latency percentile, DB pool saturation, queue age. Dùng nhãn cardinality hữu hạn. |
| Traces | Chi phí và đường thực thi xuyên process | HTTP span, DB span, consumer span qua propagation. |
| Health | Quyết định giám sát hoặc cấp traffic | Liveness cho tiến trình, readiness cho điều kiện phục vụ traffic. |

## Phát hành và phục hồi

Chuẩn bị migration tương thích trong thời gian chạy song song nhiều phiên bản. Xác nhận readiness và smoke test chức năng thiết yếu. Khi shutdown, ngừng nhận traffic, đợi request đang chạy trong thời hạn, rồi đóng tài nguyên. Tập thử restore DB, theo dõi thời gian khôi phục và lượng dữ liệu có thể mất theo mục tiêu vận hành.

**Bài tập.** Đặt mục tiêu latency và lỗi cho một endpoint. Giả lập DB chậm, thử hành vi timeout và kiểm tra log, metrics, trace có đủ để tìm dependency gây chậm hay không.

[OpenTelemetry · Signals](https://opentelemetry.io/docs/concepts/signals/) · [Express · Graceful shutdown](https://expressjs.com/en/advanced/healthcheck-graceful-shutdown/)
