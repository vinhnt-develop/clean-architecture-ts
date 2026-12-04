# Cẩm nang Clean Architecture và DDD

Cẩm nang trình bày nguyên tắc kiến trúc, pipeline thực thi, quy ước triển khai và cấu trúc tham chiếu cho một backend TypeScript. Template Express và Drizzle cung cấp ví dụ có thể chạy. Các phương án mở rộng ghi điều kiện áp dụng và được trình bày tại chương tương ứng.

[Chạy dự án](../README.md#quick-start) · [API reference](../README.md#api-reference)

## Phần I · Nền tảng và kiến trúc

1. [Nền tảng thiết kế](foundations.md) · Clean Architecture, Ports and Adapters, DDD chiến lược, aggregate và invariant.
2. [Kiến trúc và hướng phụ thuộc](architecture.md) · Sơ đồ tầng, ma trận import, composition và enforcement.
3. [Pipeline và vòng đời](pipeline.md) · Startup, middleware, routing, validation, xử lý lỗi và shutdown.

## Phần II · Mô hình và implementation

4. [Domain-Driven Design và use case](domain.md) · Entity, value object, factory, repository và Shared Kernel.
5. [Application, use case và ports](application.md) · Orchestration, DTO, input/output port, query port và transaction.
6. [Persistence và migration](persistence.md) · Drizzle schema, mapper, quy trình migration, soft delete và repository.
7. [Adapter và khả năng mở rộng](extensions.md) · Identity, storage, queue, outbox, HTTP client, observability và resilience.

## Phần III · Vận hành, kiểm chứng và quyết định

8. [Security và vận hành](security.md) · Biên HTTP, quyền truy cập, dữ liệu, kết nối và readiness.
9. [Kiểm thử và mở rộng](testing.md) · Kiểm thử theo biên, Node.js, Bun và cách thêm endpoint.
10. [Quyết định kiến trúc và quy ước](decisions.md) · Naming, trade-off, dấu hiệu cần đổi thiết kế và cách ghi ADR.

## Phần IV · Chuyên đề thiết kế

11. [DDD chiến lược và biên module](strategic-ddd.md) · Ubiquitous Language, subdomain, bounded context, context map và Anti-Corruption Layer.
12. [Nhất quán dữ liệu và xử lý đồng thời](consistency.md) · Invariant, transaction, locks, optimistic concurrency và CQRS.
13. [Messaging, outbox và workflow phân tán](messaging.md) · Hợp đồng message, retry, idempotency, saga và bù trừ.
14. [Thiết kế hợp đồng API](api-design.md) · Versioning, validation, authorization, pagination và OpenAPI.
15. [Reliability, observability và triển khai](reliability.md) · Deadline, retry, telemetry, health và phục hồi.

## Phụ lục · Danh mục thiết kế

16. [Cấu trúc Architecture V2](structure.md)
    - [Cấu trúc repository](structure.md#cấu-trúc-repository)
    - [Domain](structure.md#domain) · [Application](structure.md#application)
    - [Infrastructure](structure.md#infrastructure) · [Drizzle](structure.md#drizzle) · [Adapters mở rộng](structure.md#adapters-mở-rộng)
    - [Presentation](structure.md#presentation) · [Shared Kernel và Building Blocks](structure.md#shared-kernel-và-building-blocks)
    - [Composition](structure.md#composition) · [Kiểm thử](structure.md#kiểm-thử)
17. [Thuật ngữ và nguồn đọc](references.md)
