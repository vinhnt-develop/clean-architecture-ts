# Application, use case và ports

[Mục lục](README.md)

## Điều phối và dữ liệu qua biên

Use case nhận input, gọi hành vi domain, điều phối persistence và tạo output. Controller chuyển HTTP DTO sang input của use case. Dữ liệu từ SQL row, Express request và OpenAPI schema ở adapter tương ứng. Application service có ích khi nhiều use case thực sự chia sẻ cùng một quá trình điều phối.

Trong template, file use case chứa phần điều phối và các bước phụ trợ của hành động. Use case nhận repository contract hoặc outbound port cần dùng qua constructor. Các interface của Application nằm trong `application/ports/` theo nhóm năng lực. `execute()` là điểm vào của use case và đủ cho adapter hiện tại. Khai báo inbound port riêng khi cần một hợp đồng ổn định cho nhiều adapter hoặc nhiều implementation.

| Vị trí theo thiết kế | Trách nhiệm và điều kiện sử dụng |
| --- | --- |
| `use-cases/`, `dtos/` | Hành động độc lập và input/output có cấu trúc ổn định. Có trong template. |
| `services/`, `event-handlers/` | Điều phối chung hoặc phản ứng với sự kiện đã có nghĩa nghiệp vụ. |
| `mappers/`, `validators/` | Ánh xạ output khi nhiều caller lặp lại hoặc kiểm tra điều kiện riêng của hành động. |
| `errors/`, `types/` | Lỗi và kiểu riêng của module khi chúng có caller rõ ràng. |
| `ports/inbound/` | Hợp đồng hành động khi cần một mặt gọi ổn định qua nhiều adapter. |
| `ports/outbound/` | Interface do consumer sở hữu, chẳng hạn cache và logger đang có. |

## Repository, query port và transaction

Trong template, use case đọc hoặc ghi aggregate qua repository contract trong Domain. Ví dụ, `GetUserByIdUseCase` gọi `IUserRepository.findById` rồi ánh xạ output. Application outbound ports phục vụ các khả năng như cache, logger, storage và transaction. Query port chỉ được cân nhắc khi có read model riêng với hợp đồng cụ thể, chẳng hạn báo cáo tổng hợp nhiều bảng. Khi review, chỉ rõ dữ liệu, hành vi và lý do repository hiện có chưa đáp ứng hợp đồng đó.

### Read model chuyên biệt

Ví dụ, báo cáo hoạt động User có thể kết hợp hồ sơ và lịch sử hoạt động, rồi trả projection có bộ lọc và cursor riêng. Khi có yêu cầu đó, dùng một hợp đồng như `application/ports/outbound/reporting/user-activity-read-model.port.ts`. Adapter Drizzle trả DTO báo cáo theo hợp đồng. Cùng PostgreSQL vẫn có thể phục vụ cả hai đường đọc. Xem [CQRS và read model](consistency.md).

Khi thêm thao tác ghi nhiều bước, use case quyết định các bước cần chung transaction. Adapter tạo repository từ transaction của lần gọi và đưa các repository đó vào callback hoặc scope riêng. Tránh dùng repository gắn với pool bên trong callback, vì truy vấn có thể chạy ngoài transaction. Các contract `TransactionPort` và `UnitOfWorkPort` được giữ làm điểm mở rộng. Trước khi nối adapter, chọn một cơ chế quản lý vòng đời và kiểm thử rollback cùng hai giao dịch đồng thời.

[Danh mục thư mục và port mở rộng](structure.md) · [Persistence](persistence.md)
