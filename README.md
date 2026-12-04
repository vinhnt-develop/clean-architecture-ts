# Clean Architecture & DDD in TypeScript

A runnable backend reference for Clean Architecture and Domain-Driven Design (DDD) with Express 5, PostgreSQL, Drizzle ORM, and OpenAPI. The same JavaScript build runs on Node.js and Bun.

Dự án minh họa pipeline HTTP, quy tắc phụ thuộc giữa các tầng và cách ghép hạ tầng cho một backend TypeScript có thể chạy và kiểm thử.

[Chạy thử](#quick-start) · [Kiến trúc](#architecture) · [Tài liệu](docs/README.md) · [API](#api-reference) · [Kiểm thử](#development-and-testing) · [Migration](#database-migrations)

## Quick start

Cần Node.js 26, từ 26.14.0, npm và PostgreSQL. Cài thêm Bun nếu muốn chạy ứng dụng hoặc bộ test bằng Bun.

```sh
git clone https://github.com/vinhnt-develop/clean-architecture-ts.git
cd clean-architecture-ts
npm ci
```

Tạo `.env` từ [mẫu cấu hình](.env.example). Dùng `cp .env.example .env` trên Bash hoặc `Copy-Item .env.example .env` trên PowerShell. Điền các biến `DB_*` để trỏ tới một database PostgreSQL rỗng dành cho ví dụ. Đặt `APP_API_DOCUMENT=true` nếu muốn dùng Swagger UI.

```sh
npm run db:check
npm run db:migrate
npm start
```

`db:migrate` tự build trước khi áp dụng migration. Trên database đã có dữ liệu, đọc phần [Database migrations](#database-migrations) trước khi chạy.

Mở [health check](http://localhost:3000/health/live) để xác nhận tiến trình đang phục vụ HTTP, rồi mở [readiness check](http://localhost:3000/health/ready) để xem trạng thái kết nối hạ tầng. Nếu đã bật tài liệu API, mở [Swagger UI](http://localhost:3000/api-doc/). Để thử đọc User thành công, gọi endpoint với UUID của một bản ghi chưa bị xóa mềm trong database mẫu.

## Architecture

![Sơ đồ Clean Architecture và hướng phụ thuộc giữa các tầng](docs/assets/layer-dependencies.png)

**Pipeline thực thi** đi từ Express middleware qua router, validation, controller và use case đến adapter hạ tầng. **Phụ thuộc mã nguồn** hướng về tầng sở hữu nghiệp vụ. Composition root ghép các implementation và quản lý điểm khởi động của ứng dụng.

[Xem pipeline và vòng đời server](docs/pipeline.md) · [Xem quy tắc phụ thuộc](docs/architecture.md)

## Documentation

Đọc [mục lục tài liệu](docs/README.md) hoặc mở trực tiếp từng chương.

- [DDD, domain model và use case](docs/domain.md)
- [Persistence với Drizzle và PostgreSQL](docs/persistence.md)
- [Security và vận hành](docs/security.md)
- [Kiểm thử và mở rộng](docs/testing.md)
- [Danh mục cấu trúc Architecture V2](docs/structure.md)

## API reference

| Endpoint | Mục đích |
| --- | --- |
| `GET /health/live` | Kiểm tra tiến trình HTTP. |
| `GET /health/ready` | Kiểm tra kết nối tới hạ tầng đang dùng. |
| `GET /api/v1/public` | Gọi thử một endpoint không cần bản ghi trong database. |
| `GET /api/v1/users/:id` | Đọc User theo UUID, trả `id` và `fullName`. UUID sai trả `400`, User không tồn tại hoặc đã xóa mềm trả `404`. |
| `GET /api-doc/` | Swagger UI khi bật `APP_API_DOCUMENT=true`. |
| `GET /api-doc/openapi.json` | OpenAPI JSON khi bật tài liệu API. |

## Development and testing

Để phát triển với watch mode, chạy `npm run build:watch` ở một terminal và `npm run dev` ở terminal khác. Có thể dùng `npm run debug` để bật Node.js inspector.

| Lệnh | Mục đích |
| --- | --- |
| `npm run typecheck` | Kiểm tra kiểu TypeScript. |
| `npm run lint` | Chạy Biome. |
| `npm test` | Build rồi chạy bộ test bằng Node.js. |
| `npm run build` rồi `bun test` | Kiểm tra cùng bản build bằng Bun. |
| `npm run start:bun` | Chạy bản build hiện tại bằng Bun. |
| `npm run test:db` | Kiểm tra repository và User API với PostgreSQL. Đặt `TEST_DATABASE_URL` trỏ tới database kiểm thử đã áp dụng migration. Dữ liệu do test tạo được rollback. |

## Database migrations

- Với database rỗng hoặc đã theo lịch sử Drizzle của repo, chạy `npm run db:check` rồi `npm run db:migrate`. Migration đọc `DB_*` từ môi trường hoặc `.env`.
- Khi thay đổi schema, chạy `npm run db:generate -- --name=<ten>`. Đọc SQL đã sinh rồi chạy `npm run db:check` trước khi áp dụng migration.
- Với database cũ chưa có lịch sử Drizzle tương ứng, đối chiếu schema và ghi nhận baseline trên bản sao trước khi chạy migration. Khi deploy cần chạy migration từ bản build, giữ thư mục [drizzle](drizzle/) cạnh `dist`.

> [!WARNING]
> Migration [0001_remove_legacy_tables](drizzle/0001_remove_legacy_tables.sql) xóa bảng `public.refresh_tokens` cùng toàn bộ dữ liệu trong bảng. Với database đang hoạt động, chỉ áp dụng sau khi xác nhận Auth cũ đã ngừng sử dụng, có bản sao lưu và đã thử migration trên bản sao.

## Deployment scope

Đây là backend mẫu với module User chỉ đọc qua HTTP. Endpoint User là public. Trước khi triển khai dữ liệu thật, xác định chính sách truy cập, TLS và quyền tối thiểu cho tài khoản PostgreSQL. Cấu hình CORS chỉ định origin cho trình duyệt. Rate limit hỗ trợ bộ nhớ hoặc Redis. Readiness hiện kiểm tra khả năng kết nối, nên bước deploy vẫn cần xác nhận migration đã được áp dụng. Xem [cấu hình môi trường](.env.example) và [schema Joi](src/infrastructure/config/joi/env.config.ts).

## Contributing

Mở issue để trao đổi về ví dụ, tài liệu hoặc thiết kế. Với pull request thay đổi hành vi hoặc cấu trúc, mô tả luồng bị ảnh hưởng và kết quả chạy test. Kiểm tra kiểu, lint và chạy test trước khi gửi.

## References

- [Clean Architecture and the Dependency Rule](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Domain-Driven Hexagon](https://github.com/Sairyss/domain-driven-hexagon)
- [Express documentation](https://expressjs.com/)
- [Drizzle migrations](https://orm.drizzle.team/docs/migrations)
