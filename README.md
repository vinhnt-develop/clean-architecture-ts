# 🏗️ Clean Architecture & DDD Project

## 📋 Mô tả dự án

Dự án implement **Clean Architecture** kết hợp với **Domain-Driven Design (DDD)** patterns, sử dụng **Express 5** framework và **TypeScript**. Kiến trúc được thiết kế để dễ bảo trì, mở rộng và phù hợp cho các dự án enterprise.

## 🛠️ Công nghệ sử dụng

- **Framework**: Express 5
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM với node-postgres
- **Validation**: Zod cho HTTP DTO, Joi cho biến môi trường
- **Testing**: Node.js test runner
- **Documentation**: Swagger

## 📁 Cấu trúc thư mục

```
src/
├── domain/                    # 🧠 Domain Layer
│   └── user/                  # User sample module
│       ├── entities/          # User entity
│       ├── repositories/      # User repository interface
│       └── value-objects/     # Email, PhoneNumber VOs
├── application/               # 🎯 Application Layer
│   ├── user/                 # Use cases và DTOs
│   └── ports/outbound/       # Cache và logger
├── infrastructure/           # 🏗️ Infrastructure Layer
│   ├── cache/                # Redis implementation
│   ├── config/               # Joi config validation
│   ├── database/drizzle/     # Schema, repositories và migrations
│   ├── logger/               # Pino logger
├── presentation/             # 🌐 Presentation Layer
│   └── express/              # HTTP adapter
│       ├── app.ts            # Nhận platform và route registry qua DI
│       ├── platform.ts       # Cấu hình HTTP, middleware và fallback
│       ├── composition/      # Container, lifecycle và danh sách mount
│       ├── routes/           # Ghép các module vào /api
│       ├── modules/user/     # UserModule, routes, controller, docs và HTTP DTO
│       ├── middleware/       # Context, validation, 404 và error handler
│       ├── docs/             # Tổng hợp OpenAPI và Swagger UI
│       └── test/             # Kiểm thử HTTP
├── shared-kernel/            # BaseEntity, ErrorCode và BaseException
└── main.ts                   # Entry point và vòng đời tiến trình
```

## 🚀 Cài đặt và chạy dự án

### 1. Yêu cầu hệ thống

- Node.js 26 LTS, từ 26.14.0
- Bun 1.4.5 nếu dùng Bun làm runtime
- npm >= 8.0.0
- PostgreSQL >= 13.0

### 2. Clone repository

```bash
git clone <repository-url>
cd clean-architecture-ts
```

### 3. Cài đặt dependencies

```bash
npm ci
```

### 4. Cấu hình môi trường

```bash
cp .env.example .env
```

Cập nhật các biến môi trường trong file `.env`:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_DATABASE=clean_architecture_db

# Application
APP_PORT=3000
APP_HOST=localhost
APP_API_DOCUMENT=false
APP_CORS_ORIGINS=
NODE_ENV=development
```

### 5. Setup database

Với **database rỗng hoặc đã được quản lý bằng lịch sử Drizzle của repo**, chạy `npm run db:check` rồi `npm run db:migrate`. Baseline đã có sẵn trong repo. Lệnh đọc cấu hình `DB_*` từ môi trường hoặc `.env`. Với database cũ đã có bảng và chưa có lịch sử Drizzle tương ứng, đối chiếu schema và ghi nhận baseline trên bản sao trước khi chạy migration.

Khi sửa schema, chạy `npm run db:generate -- --name=<ten>` để sinh SQL và `npm run db:check` để kiểm tra lịch sử migration. Đọc SQL trước khi áp dụng. Khi deploy kèm bản build, giữ thư mục `drizzle/` cạnh `dist/` để chạy migration.

Để kiểm thử repository và API với PostgreSQL, đặt `TEST_DATABASE_URL` trỏ tới PostgreSQL test có schema rồi chạy `npm run test:db`. Các thao tác kiểm thử được rollback.

**Migration `0001_remove_legacy_tables` xóa bảng `public.refresh_tokens` cùng toàn bộ dữ liệu trong bảng.** Chỉ áp dụng khi đã xác nhận hệ thống đích không còn dùng Auth cũ và dữ liệu đó được phép xóa. Với DB đang hoạt động, sao lưu, thử trên bản sao và thống nhất kế hoạch chuyển đổi trước. Cột `users.password` vẫn có trong schema để khôi phục entity và không được trả qua HTTP.

### 6. Chạy dự án

```bash
# Biên dịch TypeScript thành JavaScript ESM
npm run build

# Chạy cùng bản build bằng Node.js hoặc Bun
npm start
npm run start:bun

# Development. Chạy hai lệnh ở hai terminal riêng.
npm run build:watch
npm run dev

# Debug với Node.js. Chạy cùng build:watch.
npm run debug
```

Cấu hình TypeScript 7.0.2 đặt tại `tsconfig.json`, có chú thích và liên kết chính thức theo từng tùy chọn. Các import giữa tầng dùng `@/application`, `@/domain`, `@/infrastructure`, `@/presentation` hoặc `@/shared-kernel`, kèm đường dẫn tệp có đuôi `.js`. Các file gần nhau dùng đường dẫn tương đối.

`npm run build` dùng `tsc` để sinh JavaScript ESM rồi dùng `tsc-alias` để chuyển alias thành đường dẫn tương đối trong `dist`. Node.js và Bun chạy cùng tệp `dist/main.js` với driver PostgreSQL `pg`. Để chạy test với Bun, dùng `npm run build` rồi `bun test`.

[TypeScript TSConfig Reference](https://www.typescriptlang.org/tsconfig/) · [Bun Node.js compatibility](https://bun.sh/docs/runtime/nodejs-compat)

### 7. Chạy tests

```bash
# Build và chạy kiểm thử HTTP trên Node.js
npm run test

# Kiểm thử cùng bản build trên Bun
bun test src/presentation/express/test/app.test.mjs

# Chạy cùng build:watch để rebuild khi sửa TypeScript
npm run test:watch
```

## 📚 API Documentation

Đặt `APP_API_DOCUMENT=true` để bật Swagger UI ở `/api-doc/` và OpenAPI JSON ở `/api-doc/openapi.json`. Đặt `APP_CORS_ORIGINS` thành danh sách origin phân cách bằng dấu phẩy nếu frontend chạy khác origin.

```
http://localhost:3000/api-doc
```

## 🎯 Các tính năng chính

### ✅ User Management

- `GET /api/v1/users/:id` trả ID và tên hiển thị của User mẫu
- Email validation
- Phone number validation

### ✅ Clean Architecture

- Domain-driven design
- Dependency inversion
- Interface segregation
- Single responsibility

## 📦 Scripts có sẵn

```bash
# Development
npm run dev           # Chạy development server với watch mode
npm run debug         # Chạy với debug mode

# Production
npm run build         # Build production
npm start          # Chạy production server

# Testing
npm run test               # Chạy unit tests
npm run test:watch         # Chạy tests trong watch mode

# Code Quality
npm run lint               # Kiểm tra lint với Biome
npm run format             # Format code với Prettier
```

## 🤝 Contributing

1. Fork repository
2. Tạo feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push branch: `git push origin feature/amazing-feature`
5. Tạo Pull Request

---

**Happy Coding! 🚀**
