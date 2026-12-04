# Thiết kế hợp đồng API

[Mục lục](README.md)

## Semantics và tiến hóa

Thiết kế API từ hành động và tài nguyên. Xác định input, mã trạng thái, response, quyền truy cập và tác động khi client retry. Chốt biểu diễn lỗi có mã ổn định và request ID nếu có dùng để tra log. Khi thay đổi breaking, xác định cách version, chuyển client và thời điểm ngừng hỗ trợ.

## Validation và authorization

| Biên | Ví dụ kiểm tra |
| --- | --- |
| HTTP | UUID, kích thước body, kiểu dữ liệu, giới hạn phân trang. |
| Application | Caller có quyền trên resource cụ thể, idempotency của hành động. |
| Domain | Trạng thái hiện tại cho phép chuyển đổi, dữ liệu giữ đúng invariant. |
| Database | Unique key, foreign key, check constraint và tính nguyên tử. |

Với endpoint đọc bản ghi riêng tư, test chính chủ, user khác tenant và caller không đăng nhập. Một UUID khó đoán vẫn là định danh, còn quyền trên resource phải kiểm tra tại biên phù hợp. Khi thêm endpoint ghi hỗ trợ retry, lưu idempotency key theo caller và thao tác, ràng buộc payload và định nghĩa thời hạn giữ kết quả.

## Danh sách và hợp đồng tài liệu

Offset pagination đơn giản cho tập nhỏ. Cursor pagination thích hợp khi dữ liệu lớn hoặc thay đổi liên tục, cần thứ tự ổn định và khóa phân biệt khi sort key trùng nhau. Schema HTTP nên mô tả kiểu và giới hạn; OpenAPI ghi cả nhánh lỗi và bảo mật. Kiểm chứng bằng test HTTP và kiểm tra hợp đồng khi có consumer bên ngoài.

[OpenAPI Specification](https://spec.openapis.org/oas/latest.html) · [OWASP · API Top 10](https://devguide.owasp.org/en/07-training-education/07-api-top-ten/)
