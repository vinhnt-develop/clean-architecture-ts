# Application, use case và ports

[Mục lục](README.md)

## Điều phối và dữ liệu qua biên

Use case nhận input, gọi hành vi domain, điều phối persistence và tạo output. Controller chuyển HTTP DTO sang input của use case. Dữ liệu từ SQL row, Express request và OpenAPI schema ở adapter tương ứng. Application service có ích khi nhiều use case thực sự chia sẻ cùng một quá trình điều phối.

| Vị trí theo thiết kế | Trách nhiệm và điều kiện sử dụng |
| --- | --- |
| `use-cases/`, `dtos/` | Hành động độc lập và input/output có cấu trúc ổn định. Có trong template. |
| `services/`, `event-handlers/` | Điều phối chung hoặc phản ứng với sự kiện đã có nghĩa nghiệp vụ. |
| `mappers/`, `validators/` | Ánh xạ output khi nhiều caller lặp lại hoặc kiểm tra điều kiện riêng của hành động. |
| `errors/`, `types/` | Lỗi và kiểu riêng của module khi chúng có caller rõ ràng. |
| `ports/inbound/` | Hợp đồng hành động khi cần một mặt gọi ổn định qua nhiều adapter. |
| `ports/outbound/` | Interface do consumer sở hữu, chẳng hạn cache và logger đang có. |

## Repository, query port và transaction

Repository trong Domain trả mô hình nghiệp vụ khi use case cần entity. Query port trong Application phù hợp với read model chuyên biệt như báo cáo, phân trang hoặc projection nhiều bảng. Mẫu User hiện dùng cùng một repository contract cho đường đọc. Khi thêm transaction nhiều bước, use case sở hữu phạm vi nhất quán. Adapter phát hành repository gắn với transaction; nếu nhiều use case cần cùng cơ chế thì mới cân nhắc Unit of Work.

[Danh mục thư mục và port mở rộng](structure.md) · [Persistence](persistence.md)
