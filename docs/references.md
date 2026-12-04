# Thuật ngữ và nguồn đọc

[Mục lục](README.md)

| Thuật ngữ | Cách dùng trong cẩm nang |
| --- | --- |
| Dependency Rule | Tầng ngoài phụ thuộc chính sách ở tầng trong ở cấp mã nguồn. |
| Port / adapter | Hợp đồng do phía sử dụng định nghĩa và implementation nối một công nghệ cụ thể. |
| Composition root | Điểm lắp ghép các instance cho một entry point. |
| Aggregate / invariant | Biên nhất quán và quy tắc phải được duy trì khi đổi trạng thái. |
| Read model | Projection phục vụ nhu cầu đọc cụ thể. |
| Outbox | Ghi thông tin cần phát cùng transaction với thay đổi nghiệp vụ, rồi phát ở bước riêng. |
| Idempotency | Nhiều lần thực thi cùng yêu cầu logic cho cùng hiệu ứng quan sát được. |
| Liveness / readiness | Tiến trình đang chạy và có thể nhận traffic theo tiêu chí kiểm tra của ứng dụng. |

- [Robert C. Martin · The Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Eric Evans · Domain-Driven Design](https://www.domainlanguage.com/ddd/)
- [Alistair Cockburn · Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/)
- [Express · Middleware pipeline](https://expressjs.com/en/guide/using-middleware.html)
- [Drizzle · Migration workflows](https://orm.drizzle.team/docs/migrations)
- [TypeScript · Module resolution](https://www.typescriptlang.org/docs/handbook/modules/reference.html)
- [Bun · Module resolution](https://bun.com/docs/runtime/module-resolution)
