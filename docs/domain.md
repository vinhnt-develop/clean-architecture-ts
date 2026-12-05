# Domain-Driven Design và use case

[← Mục lục tài liệu](README.md)

DDD bắt đầu từ ngôn ngữ nghiệp vụ và phạm vi mà mỗi thuật ngữ có nghĩa nhất quán. Một bounded context là biên của mô hình và ngôn ngữ. Trong repo này, module User minh họa các mẫu chiến thuật. Khi hệ thống có thêm nghiệp vụ, biên context cần được xác định cùng người hiểu miền nghiệp vụ. [Eric Evans, Domain Language](https://www.domainlanguage.com/ddd/)

| Thành phần | Vai trò trong ví dụ |
| --- | --- |
| [Entity User](../src/domain/user/entities/user.ts) | Duy trì định danh, tên và dữ liệu audit, có đường tạo mới và khôi phục từ dữ liệu đã lưu. |
| [Value objects](../src/domain/user/value-objects/) | Đóng gói quy tắc và biểu diễn cho email, số điện thoại. |
| [Repository contract](../src/domain/user/repositories/user.repository.ts) | Diễn đạt các thao tác persistence theo User và trả entity cho caller. |
| [Use case](../src/application/user/use-cases/get-user-by-id.usecase.ts) | Gọi repository để tìm User và đưa về dữ liệu đầu ra gồm ID và tên. |
| [HTTP DTO](../src/presentation/express/modules/user/dtos/user.http.dto.ts) | Mô tả tham số và hình dạng JSON ở biên HTTP. Schema được tái sử dụng cho OpenAPI. |

Quy tắc nghiệp vụ thuộc về domain. Quy tắc định dạng request/response thuộc adapter. Use case là nơi điều phối hành động và cộng tác với repository. Khi cần tạo một abstraction mới, bắt đầu từ hành vi và quy tắc xuất hiện trong use case thực tế.

Thuật ngữ *Shared Kernel* trong DDD chiến lược còn chỉ phần mô hình được các context đồng quản lý. Thư mục cùng tên trong template hiện chứa kiểu nền và mã lỗi dùng chung ở cấp mã nguồn.

### Số điện thoại và thông tin xác thực

`PhoneNumber.create` nhận chuỗi số quốc tế có dấu `+` và giữ giới hạn độ dài hiện tại của dự án. Đây là kiểm tra hình dạng. Nếu API sau này nhận số nội địa, adapter cần ngữ cảnh quốc gia và cơ chế chuẩn hóa trước khi tạo value object. `PhoneNumber.rehydrate` giữ biểu diễn lịch sử để đọc các row cũ. Trước khi chuẩn hóa dữ liệu đã lưu, rà các số có thể trở thành trùng nhau sau chuyển đổi.

Domain dùng tên `passwordHash` và giữ hash trong trường private. Drizzle ánh xạ thuộc tính đó vào cột SQL `password` hiện có. API User chỉ xuất ID và tên.

[Xem quy tắc phụ thuộc](architecture.md) · [Xem mapper và repository](persistence.md)


## Khi nào cần thêm thành phần vào domain?

| Thành phần | Điều kiện đưa vào | Ví dụ thiết kế |
| --- | --- | --- |
| Aggregate root | Một thay đổi phải giữ invariant trên nhiều đối tượng trong cùng biên | Session có quy tắc chuyển trạng thái và các dữ liệu thuộc cùng vòng đời. |
| Factory | Khởi tạo cần phối hợp nhiều đối tượng hoặc nhiều bước có invariant | Factory tạo một aggregate và các entity con. Với User đơn giản, phương thức tạo trên entity đủ để biểu đạt. |
| Domain service | Hành vi là nghiệp vụ và cần nhiều entity hoặc value object | Xác định điều kiện tham gia dựa trên nhiều dữ kiện nghiệp vụ. |
| Specification | Điều kiện phải đặt tên, dùng lại hoặc kết hợp | User đang hoạt động kết hợp với điều kiện đã xác minh. |
| Policy | Quyết định nghiệp vụ cần tên, thay đổi độc lập hoặc có nhiều biến thể | Chính sách hết hạn phiên hoặc hạn mức phiên. |
| Domain event | Một sự kiện nghiệp vụ có consumer thực sự | `UserEmailChanged` phục vụ đồng bộ hoặc thông báo sau khi lưu thành công. |

Auth, File và các sự kiện trên là ví dụ thiết kế trong V2. Khi chuyển sang nhiều bounded context, dùng hợp đồng tích hợp rõ ràng và xác định bên sở hữu dữ liệu trước khi quyết định cách chia module.
