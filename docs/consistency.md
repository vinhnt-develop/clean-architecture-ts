# Nhất quán dữ liệu và xử lý đồng thời

[Mục lục](README.md)

## Invariant và transaction boundary

Ví dụ thiết kế giữ tồn kho yêu cầu số lượng giữ không vượt lượng khả dụng. Hai request có thể đọc cùng một giá trị trước khi ghi. Kiểm tra trong entity giúp biểu đạt quy tắc, còn transaction và DB constraint đảm bảo dữ liệu trước cạnh tranh. Trong PostgreSQL, có thể cập nhật có điều kiện và dùng số row cập nhật để xác định thành công.

```sql
UPDATE stock
SET available = available - $2
WHERE sku = $1 AND available >= $2
RETURNING available;
```

Ví dụ giả định lượng giữ dương đã được xác thực. Nếu nghiệp vụ còn ghi bản ghi reservation, hai lệnh phải nằm trong cùng transaction. Nếu dòng trả về rỗng, use case quyết định trả lỗi thiếu hàng hay không tìm thấy tùy hợp đồng.

## Chọn cơ chế đồng thời

| Cơ chế | Khi cân nhắc | Cách kiểm chứng |
| --- | --- | --- |
| Unique, foreign key, check | DB biểu đạt được invariant | Chạy hai giao dịch cạnh tranh và xác nhận lỗi đúng loại. |
| Conditional update / optimistic version | Tranh chấp ít, có thể từ chối bản cập nhật cũ | Mô phỏng hai writer dùng cùng version. |
| Row lock | Phải đọc một trạng thái rồi quyết định nhiều bước | Test thứ tự lấy lock và timeout; tránh giữ lock qua I/O ngoài DB. |
| Serializable | Cần kết quả tương đương một thứ tự thực thi tuần tự | Test serialization failure và retry toàn transaction có giới hạn. |

## Read model và CQRS

Tách model đọc khi truy vấn có nhu cầu riêng như dashboard hoặc tổng hợp nhiều bảng. Có thể bắt đầu bằng projection SQL và port đọc, dùng chung database. Chỉ thêm projection bất đồng bộ khi đo được lợi ích và người dùng chấp nhận độ trễ. Ghi rõ cách rebuild, thứ tự event, checkpoint và biểu hiện khi dữ liệu đọc cũ.

[PostgreSQL · Transaction isolation](https://www.postgresql.org/docs/current/transaction-iso.html) · [PostgreSQL · Explicit locking](https://www.postgresql.org/docs/current/explicit-locking.html)
