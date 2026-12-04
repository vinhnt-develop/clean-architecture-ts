# DDD chiến lược và biên module

[Mục lục](README.md)

## Khám phá miền nghiệp vụ

Bắt đầu bằng một kịch bản, chẳng hạn khách đặt hàng, giữ tồn kho và thanh toán. Ghi hành động, người chịu trách nhiệm, sự kiện đã xảy ra, trường hợp từ chối và nguồn dữ liệu có thẩm quyền. Cùng chuyên gia nghiệp vụ thống nhất từ vựng và phản ví dụ. Chẳng hạn “đơn đã xác nhận” phải chỉ rõ thanh toán đã thành công hay kho đã giữ đủ hàng.

Phân biệt **core domain** tạo giá trị khác biệt, **supporting subdomain** phục vụ nghiệp vụ riêng và **generic subdomain** có giải pháp dùng chung. Phân loại theo tổ chức cụ thể. Với nhà bán lẻ, chiến lược phân bổ hàng có thể là core. Với hệ thống khác, phần đó có thể đi qua nhà cung cấp.

## Bounded context và context map

Sales sở hữu giá bán tại thời điểm đặt. Inventory sở hữu số lượng khả dụng. Cùng một SKU được tham chiếu ở hai context nhưng mỗi bên có quy tắc và quyền cập nhật riêng. Xác định hợp đồng, chiều upstream/downstream và cách xử lý khi upstream đổi.

| Quan hệ | Khi hữu ích | Chi phí |
| --- | --- | --- |
| Published Language / Open Host Service | Nhiều consumer cần hợp đồng tích hợp công khai | Quản lý tương thích và vòng đời version. |
| Anti-Corruption Layer | Mô hình của vendor hoặc legacy cần dịch sang ngôn ngữ nội bộ | Phải duy trì mapping, lỗi và test hợp đồng. |
| Shared Kernel | Hai nhóm thực sự đồng sở hữu một phần mô hình ổn định | Phải phối hợp thay đổi và release. |
| Conformist | Consumer chấp nhận mô hình upstream | Lệ thuộc ngôn ngữ và lịch thay đổi của upstream. |

## Từ mô hình đến module

Bắt đầu trong một tiến trình nếu có thể giữ ownership bằng source boundary và API module. Đánh giá tách triển khai khi cần tự chủ release, scale, bảo mật hoặc cô lập lỗi. Việc tách tiến trình thêm chi phí mạng, tương thích hợp đồng và nhất quán dữ liệu.

**Bài tập.** Vẽ context map cho Sales, Inventory và Payment. Với mỗi mũi tên, ghi bên sở hữu dữ liệu, API hoặc sự kiện dùng để trao đổi và cách consumer xử lý khi downstream chưa sẵn sàng.

[Eric Evans · Domain-Driven Design](https://www.domainlanguage.com/ddd/) · [Domain model và use case](domain.md)
