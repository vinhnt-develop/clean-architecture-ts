# Messaging, outbox và workflow phân tán

[Mục lục](README.md)

## Event, command và job

Event mô tả sự kiện đã xảy ra như `OrderConfirmed`. Command yêu cầu một phía thực hiện hành động. Job là đơn vị thực thi có thể được xếp hàng, hẹn hoặc retry. Chọn loại thông điệp theo ngữ nghĩa, xác định producer, consumer và contract trước khi chọn broker.

## Transactional outbox

1. Use case lưu thay đổi nghiệp vụ và bản ghi outbox trong cùng transaction.
2. Worker tìm bản ghi chưa gửi, phát lên broker và ghi trạng thái theo cơ chế đã chọn.
3. Consumer xử lý bằng khóa idempotency và chỉ xác nhận message sau khi đạt trạng thái bền vững.

Publisher có thể mất điện sau khi broker nhận message nhưng trước khi lưu trạng thái đã gửi. Thiết kế consumer chịu được bản sao, chẳng hạn theo unique key của message được ghi cùng side effect trong một transaction khi side effect nằm ở cùng DB. Với API bên ngoài, dùng idempotency key của provider nếu có và theo dõi trạng thái đối soát.

## Saga và bù trừ

Ví dụ workflow đặt hàng giữ tồn kho rồi thu tiền. Khi thanh toán thất bại, giải phóng reservation là hành động bù trừ. Bù trừ là hành vi nghiệp vụ có thể thất bại và cần theo dõi riêng. Có thể điều phối bằng một workflow có trạng thái rõ ràng hoặc để nhiều context phản ứng với sự kiện.

## Hợp đồng message và kiểm thử

Định nghĩa ID, loại, version, thời điểm xảy ra, correlation ID và payload. Nếu cần thứ tự, xác định phạm vi theo aggregate hoặc partition. Test gửi lặp, sai thứ tự, worker dừng giữa chừng, poison message và phục hồi từ dead-letter. Quan sát tuổi message lâu nhất, độ sâu queue và tỷ lệ retry.

[Microsoft · Transactional Outbox](https://learn.microsoft.com/en-us/azure/architecture/best-practices/transactional-outbox-cosmos) · [Microsoft · Saga](https://learn.microsoft.com/en-us/azure/architecture/patterns/saga)
