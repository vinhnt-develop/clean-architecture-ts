# Kiểm thử và mở rộng

[← Mục lục tài liệu](README.md)

| Biên | Điều cần kiểm tra | Lệnh |
| --- | --- | --- |
| Kiến trúc | Hướng import, kể cả alias và biên composition | `npm test` |
| Domain | Entity và value object giữ invariant | `npm test` |
| HTTP | Validation, response, OpenAPI, rate limit và nhánh lỗi với dependency giả | `npm test` |
| PostgreSQL | Query thật, soft delete, data integrity và đường đi đến HTTP | `npm run test:db` |
| Runtime | Cùng JavaScript đã build chạy trên Bun | `npm run build` rồi `bun test` |

Khi thêm endpoint, bắt đầu từ hành vi cần đạt và hợp đồng HTTP. Đặt schema ở DTO, mô tả operation trong docs của module, rồi gắn vào router. Controller nhận use case qua constructor. Nếu cần dependency mới, định nghĩa contract ở nơi sở hữu hành vi và nối implementation tại composition root. Thêm kiểm thử cho nhánh thành công và những lỗi có thể thay đổi hợp đồng API.

[Xem toàn bộ lệnh phát triển](../README.md#development-and-testing)


## Thiết kế fixture và mức kiểm thử

Dùng fake repository để kiểm tra điều phối use case. Dùng PostgreSQL thật để kiểm tra uniqueness, constraint, soft delete, transaction và lỗi driver. Contract test có thể dùng chung bộ hành vi cho nhiều repository implementation. E2E đi qua tiến trình khởi động và hạ tầng như môi trường triển khai. Các bài đo tải cần nêu dữ liệu, tỷ lệ đọc/ghi, thời gian warm-up và ngưỡng latency.

Khi bộ test lớn lên, đặt dữ liệu tĩnh trong `fixtures/`, builder dữ liệu trong `factories/`, dependency thay thế trong `fakes/` và phần khởi tạo dùng chung trong `helpers/`. Tách theo nhu cầu, xem [cây kiểm thử V2](structure.md#kiểm-thử).
