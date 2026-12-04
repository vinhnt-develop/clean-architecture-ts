# Persistence và migration

[← Mục lục tài liệu](README.md)

[Drizzle repository](../src/infrastructure/database/drizzle/repositories/user.repository.ts) hiện thực contract của Domain. [Mapper](../src/infrastructure/database/drizzle/mappers/user.mapper.ts) chuyển row sang entity. Dữ liệu đang lưu vi phạm invariant được xử lý như lỗi persistence và đi qua nhánh lỗi server.

Các truy vấn đọc loại User đã xóa mềm. Repository tách thao tác insert và update. Update kiểm tra bản ghi còn hoạt động và báo lỗi nếu không tìm thấy. Cấu trúc SQL nằm trong [schema](../src/infrastructure/database/drizzle/schema/), SQL đã phát hành nằm trong [drizzle](../drizzle/).

1. Sửa schema và sinh migration bằng `npm run db:generate -- --name=<ten>`.
2. Đọc SQL và ảnh hưởng tới dữ liệu, rồi chạy `npm run db:check`.
3. Thử trên database kiểm thử hoặc bản sao trước khi áp dụng bằng `npm run db:migrate`.

Migration `0001` xóa bảng token của Auth cũ. Điều kiện áp dụng và trình tự cho database có sẵn được mô tả ở [Database migrations](../README.md#database-migrations). [Drizzle migrations](https://orm.drizzle.team/docs/migrations)


## Quyền sở hữu trong adapter

Schema mô tả bảng, cột và constraint. Foreign key thực thi toàn vẹn tham chiếu tại database; cấu hình relations phục vụ cách truy vấn của ORM. Audit columns nên dùng chung quy ước, nhưng chỉ rút helper khi nhiều bảng có cùng ngữ nghĩa. Index xuất phát từ truy vấn, độ chọn lọc và kết quả đo.

Query adapter hữu ích cho projection đọc nhiều bảng hoặc phân trang. Repository ưu tiên thao tác theo thực thể và invariant. Khi thêm lệnh ghi nhiều bước, truyền transaction vào mọi repository liên quan. Kiểm thử rollback khi bước cuối thất bại và hành vi khi hai thao tác cập nhật cùng dữ liệu.

## Các tình huống migration

- Database mới chạy baseline và các migration tiếp theo theo thứ tự.
- Database legacy cần đối chiếu schema, dữ liệu, constraint và lịch sử migration trước khi ghi nhận baseline.
- Thay đổi ảnh hưởng nhiều phiên bản ứng dụng có thể cần trình tự mở rộng schema, chuyển traffic hoặc backfill, rồi mới thu hẹp sau khi phiên bản cũ đã ngừng ghi.
- Custom SQL phù hợp với thao tác dữ liệu hoặc tính năng PostgreSQL cần kiểm soát trực tiếp. Review lock, thời gian chạy và điều kiện rollback trên bản sao có quy mô phù hợp.
