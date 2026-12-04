# Clean Architecture và hướng phụ thuộc

[← Mục lục tài liệu](README.md)

Clean Architecture giữ chính sách nghiệp vụ độc lập với cơ chế giao tiếp và lưu trữ. Dependency Rule áp dụng cho **phụ thuộc mã nguồn**. Use case có thể gọi một adapter ở runtime thông qua interface do tầng bên trong sở hữu. [Robert C. Martin, The Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)

![Sơ đồ năm vùng mã nguồn và composition root](assets/layer-dependencies.png)

| Vùng | Trách nhiệm | Có thể import trong repo |
| --- | --- | --- |
| Presentation | HTTP routing, DTO, response, OpenAPI | Application, Shared Kernel và mã cùng vùng |
| Infrastructure | PostgreSQL, Drizzle, Redis, logger, cấu hình | Application, Domain, Shared Kernel và mã cùng vùng |
| Application | Điều phối use case, khai báo các port và DTO | Domain, Shared Kernel và mã cùng vùng |
| Domain | Entity, value object và repository contract theo ngữ nghĩa nghiệp vụ | Shared Kernel và mã cùng vùng |
| Shared Kernel | Kiểu nền và mã lỗi dùng chung | Mã cùng vùng |

[Composition root](../src/presentation/express/composition/container.ts) nằm trong adapter Express và được phép kết nối các vùng. Nó tạo các implementation và inject dependency vào constructor. [Entry point](../src/main.ts) gọi composition để khởi động. Nếu thêm một adapter khác, đặt phần lắp ghép tại biên khởi động của adapter đó.

Alias theo tầng là cách đặt đường dẫn. [Test kiến trúc](../src/architecture.test.mjs) áp dụng cùng quy tắc cho import tương đối lẫn import alias. Khi xem review, hãy tìm tầng sở hữu interface và vị trí tạo instance cụ thể. Hai vị trí này giải thích chiều phụ thuộc ngay cả khi đọc luồng gọi từ trên xuống.

[Xem pipeline thực thi](pipeline.md) · [Đọc về domain model](domain.md)
