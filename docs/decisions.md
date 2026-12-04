# Quyết định kiến trúc và quy ước

[Mục lục](README.md)

| Quyết định hiện tại | Hệ quả và tín hiệu xem xét lại |
| --- | --- |
| Module tổ chức theo tầng, namespace User trong từng tầng | Dễ thấy chiều import. Cân nhắc gom theo bounded context khi số module tăng và mỗi context có mô hình riêng. |
| Pure DI ở Express composition | Có thể thay adapter ở test. Tách wiring theo module khi container khó đọc hoặc thêm entry point thứ hai. |
| Drizzle theo hướng SQL-first | Dùng trực tiếp schema, query builder và migration artifact. Thêm query adapter cho projection có nhu cầu riêng. |
| Zod DTO dùng cùng HTTP và OpenAPI | Một schema mô tả hợp đồng tại biên; cập nhật test khi thay đổi parameter hoặc response. |
| ESM NodeNext, một bản build | Test cùng artifact trên Node và Bun. Alias theo năm vùng cần qua bước rewrite khi build. |

Dùng tên file theo trách nhiệm như `*.usecase.ts`, `*.repository.ts`, `*.controller.ts` và `*.operation.ts`. Giữ schema SQL và tên cột theo quy ước nhất quán. Đặt tên hành động theo từ vựng nghiệp vụ để người đọc lần từ route tới use case.

Một ADR nên có tiêu đề, trạng thái, bối cảnh, phương án đã cân nhắc, quyết định, hệ quả và bằng chứng kiểm chứng. Ghi thời điểm thay thế ADR để giữ lý do lịch sử. Dẫn chứng bằng source, test, thông số hoặc yêu cầu vận hành cụ thể.

[Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions) · [Dependency Rule](architecture.md)
