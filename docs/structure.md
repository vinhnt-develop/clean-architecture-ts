# Danh mục cấu trúc Architecture V2

[Mục lục](README.md)

Các cây trong chương này là **bản thiết kế tham chiếu** được trích từ Architecture V2 của dự án. Chúng liệt kê cả thư mục, file và pattern có thể cần trong một backend lớn hơn. Xem [ma trận hiện trạng](architecture.md) để kiểm tra phần đang chạy. Tên và vị trí ví dụ có thể điều chỉnh theo biên của hệ thống và API công cụ.

## Cấu trúc repository

Các vị trí cho CI, release, tài liệu, công cụ, test, migration và cấu hình. Một số thư mục trong cây phục vụ môi trường nội bộ. Vị trí composition hiện tại xem chương kiến trúc.

```text
clean-architecture-ts/
│
├── .agents/
│
├── .github/
│   ├── workflows/
│   │   ├── ci.yml
│   │   ├── security.yml
│   │   └── release.yml
│   ├── ISSUE_TEMPLATE/
│   └── pull_request_template.md
│
├── docs/
│   ├── architecture/
│   ├── adr/
│   ├── api/
│   ├── database/
│   ├── security/
│   └── deployment/
│
├── drizzle/                       # Drizzle Kit output
│   └── ...                        # Tool-managed artifacts
│
├── scripts/
│   ├── database/
│   ├── development/
│   ├── deployment/
│   └── generators/
│
├── src/
│   ├── domain/
│   ├── application/
│   ├── infrastructure/
│   ├── presentation/
│   ├── shared-kernel/
│   ├── building-blocks/
│   ├── shared/
│   ├── composition/
│   └── main.ts
│
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   ├── contract/
│   ├── architecture/
│   ├── performance/
│   ├── fixtures/
│   ├── factories/
│   ├── helpers/
│   └── fakes/
│
├── .dockerignore
├── .editorconfig
├── .env.example
├── .gitignore
├── .npmrc
├── .node-version
│
├── AGENTS.md
├── ARCHITECTURE.md
├── CONTRIBUTING.md
├── SECURITY.md
├── CHANGELOG.md
├── README.md
├── LICENSE
│
├── biome.json
├── drizzle.config.ts
├── dependency-cruiser.config.cjs
├── tsconfig.json
├── tsconfig.build.json
├── package.json
├── package-lock.json
│
├── Dockerfile
└── compose.yaml
```

## Domain

Aggregates quản lý invariant nhiều đối tượng. Factories hỗ trợ tạo đối tượng phức tạp. Services chứa hành vi nghiệp vụ không tự nhiên thuộc một entity. Policies diễn đạt quyết định, specifications diễn đạt điều kiện có thể kết hợp, events ghi nhận việc đã xảy ra. Errors, enums, constants, types và index tổ chức hợp đồng nội bộ khi khối lượng mã đủ lớn.

```text
domain/
│
├── auth/
│   ├── aggregates/
│   ├── entities/
│   ├── value-objects/
│   ├── repositories/
│   ├── services/
│   ├── factories/
│   ├── events/
│   ├── specifications/
│   ├── policies/
│   ├── errors/
│   ├── enums/
│   ├── constants/
│   ├── types/
│   └── index.ts
│
├── user/
│   ├── aggregates/
│   ├── entities/
│   ├── value-objects/
│   ├── repositories/
│   ├── services/
│   ├── factories/
│   ├── events/
│   ├── specifications/
│   ├── policies/
│   ├── errors/
│   ├── enums/
│   ├── constants/
│   ├── types/
│   └── index.ts
│
└── file/
    └── ...
```

```text
domain/user/
│
├── entities/
│   └── user.entity.ts
│
├── value-objects/
│   ├── user-id.vo.ts
│   ├── email.vo.ts
│   ├── phone-number.vo.ts
│   └── full-name.vo.ts
│
├── repositories/
│   └── user.repository.ts
│
├── services/
│   └── user-eligibility.domain-service.ts
│
├── factories/
│   └── user.factory.ts
│
├── events/
│   ├── user-registered.event.ts
│   ├── user-email-changed.event.ts
│   ├── user-activated.event.ts
│   └── user-deactivated.event.ts
│
├── specifications/
│   ├── active-user.specification.ts
│   └── verified-user.specification.ts
│
├── policies/
│   ├── user-registration.policy.ts
│   └── user-deactivation.policy.ts
│
├── errors/
│   ├── invalid-email.error.ts
│   ├── invalid-phone-number.error.ts
│   ├── invalid-full-name.error.ts
│   └── invalid-user-state.error.ts
│
├── enums/
│   └── user-status.enum.ts
│
├── constants/
│   └── user.constants.ts
│
├── types/
│   └── user.props.ts
│
└── index.ts
```

```text
domain/auth/
│
├── entities/
│   ├── session.entity.ts
│   ├── password-credential.entity.ts
│   └── oauth-identity.entity.ts
│
├── value-objects/
│   ├── session-id.vo.ts
│   ├── password-hash.vo.ts
│   ├── refresh-token-hash.vo.ts
│   └── oauth-provider.vo.ts
│
├── repositories/
│   ├── session.repository.ts
│   ├── password-credential.repository.ts
│   └── oauth-identity.repository.ts
│
├── services/
│   └── session-eligibility.domain-service.ts
│
├── policies/
│   ├── session-expiration.policy.ts
│   ├── session-limit.policy.ts
│   └── password.policy.ts
│
├── events/
│   ├── session-created.event.ts
│   ├── session-revoked.event.ts
│   └── credential-changed.event.ts
│
├── errors/
│   ├── session-expired.error.ts
│   ├── session-revoked.error.ts
│   └── invalid-session-state.error.ts
│
└── index.ts
```

## Application

Use case điều phối, DTO đi qua biên, services chia sẻ quy trình, event handlers phản ứng với sự kiện. Trong template, các port của Application được nhóm theo năng lực dưới `application/ports/`. Use case nhận hợp đồng cần dùng qua constructor. Repository contract của aggregate thuộc Domain. Mappers và validators chỉ xuất hiện khi cần logic riêng ở Application.

```text
application/
│
├── auth/
│   ├── use-cases/
│   ├── dtos/
│   ├── services/
│   ├── event-handlers/
│   ├── mappers/
│   ├── validators/
│   ├── errors/
│   ├── types/
│   └── index.ts
│
├── user/
│   ├── use-cases/
│   ├── dtos/
│   ├── services/
│   ├── event-handlers/
│   ├── mappers/
│   ├── validators/
│   ├── errors/
│   ├── types/
│   └── index.ts
│
└── ports/
    ├── inbound/
    └── outbound/
```

```text
application/auth/
│
├── use-cases/
│   ├── register.use-case.ts
│   ├── login.use-case.ts
│   ├── logout.use-case.ts
│   ├── logout-all.use-case.ts
│   ├── refresh-token.use-case.ts
│   ├── change-password.use-case.ts
│   ├── forgot-password.use-case.ts
│   ├── reset-password.use-case.ts
│   ├── verify-email.use-case.ts
│   └── oauth-login.use-case.ts
│
├── dtos/
│   ├── register.input.ts
│   ├── register.output.ts
│   ├── login.input.ts
│   ├── login.output.ts
│   ├── refresh-token.input.ts
│   ├── refresh-token.output.ts
│   └── session.output.ts
│
├── services/
│   ├── session.application-service.ts
│   └── token-issuance.application-service.ts
│
├── event-handlers/
│   ├── user-registered.handler.ts
│   └── credential-changed.handler.ts
│
├── errors/
│   ├── invalid-credentials.error.ts
│   ├── unauthorized-operation.error.ts
│   └── authentication-failed.error.ts
│
└── index.ts
```

```text
application/user/
│
├── use-cases/
│   ├── get-user-by-id.use-case.ts
│   ├── get-user-by-email.use-case.ts
│   ├── get-user-profile.use-case.ts
│   ├── list-users.use-case.ts
│   ├── update-profile.use-case.ts
│   ├── change-email.use-case.ts
│   └── deactivate-user.use-case.ts
│
├── dtos/
│   ├── get-user.input.ts
│   ├── user.output.ts
│   ├── list-users.input.ts
│   └── update-profile.input.ts
│
├── mappers/
│   └── user-output.mapper.ts
│
├── errors/
│   └── user-not-found.error.ts
│
└── index.ts
```

```text
application/ports/
│
├── inbound/
│   └── use-case.port.ts
│
└── outbound/
    │
    ├── cache/
    │   └── cache.port.ts
    │
    ├── config/
    │   └── config.port.ts
    │
    ├── logger/
    │   └── logger.port.ts
    │
    ├── security/
    │   ├── password-hasher.port.ts
    │   ├── token-signer.port.ts
    │   ├── token-verifier.port.ts
    │   ├── token-digest.port.ts
    │   ├── encryption.port.ts
    │   └── random-generator.port.ts
    │
    ├── identity/
    │   ├── id-generator.port.ts
    │   └── oauth-provider.port.ts
    │
    ├── transaction/
    │   └── unit-of-work.port.ts
    │
    ├── time/
    │   └── clock.port.ts
    │
    ├── storage/
    │   └── object-storage.port.ts
    │
    ├── notification/
    │   ├── email-sender.port.ts
    │   └── push-notification.port.ts
    │
    ├── messaging/
    │   ├── event-publisher.port.ts
    │   ├── message-publisher.port.ts
    │   └── outbox.port.ts
    │
    ├── queue/
    │   └── task-queue.port.ts
    │
    ├── http/
    │   └── http-client.port.ts
    │
    └── observability/
        ├── metrics.port.ts
        └── tracing.port.ts
```

## Infrastructure

Adapter tổ chức theo năng lực rồi theo công nghệ. Chọn provider theo use case và yêu cầu môi trường.

```text
infrastructure/
│
├── database/
│   └── drizzle/
│
├── cache/
│   └── redis/
│
├── config/
│   └── environment/
│
├── logger/
│   └── pino/
│
├── security/
│   ├── bcrypt/
│   ├── argon2/
│   ├── jwt/
│   └── crypto/
│
├── identity/
│   ├── uuid/
│   └── oauth/
│
├── time/
│   └── system-clock.ts
│
├── storage/
│   ├── local/
│   ├── s3/
│   └── gcs/
│
├── notification/
│   ├── email/
│   └── push/
│
├── messaging/
│   ├── in-memory/
│   ├── pubsub/
│   └── outbox/
│
├── queue/
│   ├── bullmq/
│   └── cloud-tasks/
│
├── http/
│   └── fetch/
│
├── observability/
│   └── opentelemetry/
│
└── resilience/
    ├── retry/
    ├── timeout/
    └── circuit-breaker/
```

## Drizzle

Schema, relations, mapper, repository và query là các vai trò khác nhau. Drizzle Kit quản lý định dạng artifact và metadata theo phiên bản. Kiểm tra với cấu hình repo trước khi thay đổi đường dẫn.

```text
clean-architecture-ts/
│
├── drizzle.config.ts
│
├── drizzle/
│   └── ...                         # Drizzle Kit generated
│
└── src/
    └── infrastructure/
        └── database/
            └── drizzle/
                │
                ├── schema/
                │   ├── user/
                │   │   └── users.ts
                │   │
                │   ├── auth/
                │   │   ├── sessions.ts
                │   │   ├── password-credentials.ts
                │   │   └── oauth-identities.ts
                │   │
                │   ├── common/
                │   │   └── audit-columns.ts
                │   │
                │   ├── enums.ts
                │   └── index.ts
                │
                ├── relations/
                │   ├── user.relations.ts
                │   ├── auth.relations.ts
                │   └── index.ts
                │
                ├── mappers/
                │   ├── user.mapper.ts
                │   └── session.mapper.ts
                │
                ├── repositories/
                │   ├── user.repository.ts
                │   └── session.repository.ts
                │
                ├── queries/
                │   └── user.query.ts
                │
                ├── transactions/
                │   ├── unit-of-work.ts
                │   └── transaction-context.ts
                │
                ├── errors/
                │   └── postgres-error.mapper.ts
                │
                ├── database.ts
                ├── database.types.ts
                ├── connection-options.ts
                ├── database-health-check.ts
                ├── migrate.ts
                └── index.ts
```

```text
src/infrastructure/database/drizzle/
├── schema/
├── relations/
├── repositories/
├── mappers/
├── transactions/
└── database.ts
```

```text
drizzle/
└── Generated migration history
```

```text
drizzle/
├── 0000_init.sql
├── 0001_users.sql
└── meta/
    ├── _journal.json
    ├── 0000_snapshot.json
    └── 0001_snapshot.json
```

```text
drizzle/
├── timestamp_init/
│   ├── migration.sql
│   └── snapshot.json
└── timestamp_users/
    ├── migration.sql
    └── snapshot.json
```

## Adapters mở rộng

Các cây sau minh họa lựa chọn theo nhu cầu. Chi tiết về contract, lifecycle và điều kiện thêm provider nằm trong chương adapter.

```text
infrastructure/cache/redis/
├── redis.client.ts
├── redis.config.ts
├── redis-cache.adapter.ts
├── redis-key-builder.ts
├── redis-health-check.ts
└── index.ts
```

```text
infrastructure/security/
│
├── bcrypt/
│   └── bcrypt-password-hasher.ts
│
├── argon2/
│   └── argon2-password-hasher.ts
│
├── jwt/
│   ├── jwt-token-signer.ts
│   ├── jwt-token-verifier.ts
│   ├── jwt.config.ts
│   └── jwt-claims.mapper.ts
│
└── crypto/
    ├── encryption.adapter.ts
    ├── secure-random-generator.ts
    └── token-digest.adapter.ts
```

```text
infrastructure/config/
│
├── environment/
│   ├── environment.loader.ts
│   ├── environment.schema.ts
│   └── environment.types.ts
│
├── app.config.ts
├── database.config.ts
├── redis.config.ts
├── auth.config.ts
├── logging.config.ts
├── config.adapter.ts
└── index.ts
```

```text
infrastructure/logger/pino/
├── pino.logger.ts
├── pino.config.ts
├── pino.transport.ts
├── pino-redaction.ts
└── index.ts
```

```text
infrastructure/identity/
│
├── uuid/
│   └── uuid-generator.adapter.ts
│
└── oauth/
    ├── google-oauth.adapter.ts
    ├── apple-oauth.adapter.ts
    └── oauth.config.ts
```

```text
infrastructure/storage/
│
├── local/
│   └── local-storage.adapter.ts
│
├── gcs/
│   ├── gcs.client.ts
│   ├── gcs-storage.adapter.ts
│   └── gcs.config.ts
│
└── s3/
    ├── s3.client.ts
    ├── s3-storage.adapter.ts
    └── s3.config.ts
```

```text
infrastructure/notification/
│
├── email/
│   ├── nodemailer/
│   │   ├── nodemailer.client.ts
│   │   └── smtp-email.adapter.ts
│   └── resend/
│       └── resend-email.adapter.ts
│
└── push/
    └── firebase/
        └── firebase-push.adapter.ts
```

```text
infrastructure/
│
├── messaging/
│   ├── in-memory/
│   │   └── in-memory-event-publisher.ts
│   ├── pubsub/
│   │   └── pubsub-message-publisher.ts
│   └── outbox/
│       └── outbox-publisher.ts
│
└── queue/
    ├── bullmq/
    │   └── bullmq-task-queue.ts
    └── cloud-tasks/
        └── cloud-tasks.adapter.ts
```

```text
infrastructure/observability/
└── opentelemetry/
    ├── telemetry.ts
    ├── tracing.ts
    ├── metrics.ts
    └── exporters.ts
```

## Presentation

Bố cục cho HTTP, CLI, worker và gRPC. Trong repo hiện tại, app và platform cấu hình pipeline, composition chứa server, docs chứa OpenAPI operation và route gắn metadata vào handler.

```text
presentation/
│
├── express/
│   │
│   ├── app.ts
│   ├── server.ts
│   │
│   ├── config/
│   │   ├── cors.config.ts
│   │   ├── security.config.ts
│   │   └── http.config.ts
│   │
│   ├── common/
│   │   ├── routing/
│   │   ├── middlewares/
│   │   ├── responses/
│   │   ├── errors/
│   │   ├── validators/
│   │   ├── types/
│   │   └── constants/
│   │
│   ├── openapi/
│   │   ├── registry.ts
│   │   ├── generator.ts
│   │   ├── security-schemes.ts
│   │   ├── common-schemas.ts
│   │   └── swagger-ui.ts
│   │
│   ├── modules/
│   │   ├── auth/
│   │   ├── user/
│   │   ├── file/
│   │   └── health/
│   │
│   └── routes/
│       ├── v1.routes.ts
│       └── index.ts
│
├── cli/
├── workers/
└── grpc/
```

```text
presentation/express/common/
│
├── routing/
│   ├── define-route.ts
│   ├── register-routes.ts
│   └── route.types.ts
│
├── middlewares/
│   ├── authentication.middleware.ts
│   ├── authorization.middleware.ts
│   ├── validation.middleware.ts
│   ├── error-handler.middleware.ts
│   ├── not-found.middleware.ts
│   ├── request-id.middleware.ts
│   ├── request-logger.middleware.ts
│   ├── rate-limit.middleware.ts
│   ├── request-timeout.middleware.ts
│   └── idempotency.middleware.ts
│
├── responses/
│   ├── success.response.ts
│   ├── error.response.ts
│   ├── paginated.response.ts
│   └── response.schema.ts
│
├── errors/
│   ├── http.error.ts
│   ├── http-error.mapper.ts
│   └── error-status.map.ts
│
├── validators/
│   ├── pagination.schema.ts
│   └── common.schema.ts
│
├── types/
│   ├── authenticated-request.ts
│   └── request-context.ts
│
└── constants/
    ├── http.constants.ts
    └── header.constants.ts
```

```text
presentation/express/modules/auth/
│
├── controllers/
│   └── auth.controller.ts
│
├── dtos/
│   ├── login.request.ts
│   ├── login.response.ts
│   ├── register.request.ts
│   ├── register.response.ts
│   ├── refresh-token.request.ts
│   └── refresh-token.response.ts
│
├── middlewares/
│   └── auth-rate-limit.middleware.ts
│
├── mappers/
│   └── auth-http.mapper.ts
│
├── auth.routes.ts
└── index.ts
```

```text
presentation/express/modules/user/
│
├── controllers/
│   └── user.controller.ts
│
├── dtos/
│   ├── get-user.request.ts
│   ├── user.response.ts
│   ├── update-profile.request.ts
│   └── list-users.response.ts
│
├── mappers/
│   └── user-http.mapper.ts
│
├── user.routes.ts
└── index.ts
```

## Shared Kernel và Building Blocks

Shared kernel chứa khái niệm chung đã có nghĩa rõ. Building blocks là primitive tái sử dụng cho mô hình; shared utilities chứa hàm kỹ thuật thuần. Template chỉ có shared-kernel, nên các cây còn lại là phương án khi reuse có thật.

```text
shared-kernel/
│
├── value-objects/
│   ├── money.vo.ts
│   └── currency.vo.ts
│
├── types/
│   └── shared-domain.types.ts
│
└── index.ts
```

```text
building-blocks/
│
├── domain/
│   ├── entity.ts
│   ├── aggregate-root.ts
│   ├── value-object.ts
│   ├── domain-event.ts
│   ├── domain-error.ts
│   ├── specification.ts
│   └── identity.ts
│
├── application/
│   ├── use-case.ts
│   ├── application-error.ts
│   ├── event-handler.ts
│   └── result.ts
│
└── index.ts
```

```text
shared/
│
├── utils/
│   ├── string.util.ts
│   ├── date-time.util.ts
│   ├── array.util.ts
│   └── object.util.ts
│
├── types/
│   ├── nullable.type.ts
│   └── optional.type.ts
│
├── application/
│   └── pagination/
│       ├── pagination.input.ts
│       └── paginated-result.ts
│
└── index.ts
```

## Composition

App nhỏ dùng composition trong adapter Express. Khi có nhiều entry point, có thể tách phần wiring chung theo module hoặc theo hạ tầng và để từng entry point sở hữu lifecycle.

```text
composition/
│
├── infrastructure/
│   ├── config.composition.ts
│   ├── database.composition.ts
│   ├── cache.composition.ts
│   ├── security.composition.ts
│   └── logger.composition.ts
│
├── modules/
│   ├── auth.composition.ts
│   ├── user.composition.ts
│   └── file.composition.ts
│
├── application.composition.ts
├── presentation.composition.ts
├── lifecycle.ts
└── index.ts
```

## Kiểm thử

Unit test cô lập quy tắc; integration kiểm tra công nghệ thật; contract kiểm tra hành vi nhất quán giữa implementation; e2e kiểm tra tiến trình hoàn chỉnh; performance đo các kịch bản có ngân sách cụ thể. Fixture chứa dữ liệu mẫu, factory sinh dữ liệu và fake thay adapter theo hợp đồng.

```text
tests/
│
├── unit/
│   ├── domain/
│   │   ├── auth/
│   │   └── user/
│   ├── application/
│   │   ├── auth/
│   │   └── user/
│   └── building-blocks/
│
├── integration/
│   ├── database/
│   │   └── drizzle/
│   │       ├── user.repository.test.ts
│   │       ├── session.repository.test.ts
│   │       ├── transaction.test.ts
│   │       └── migration.test.ts
│   ├── cache/
│   ├── security/
│   └── http/
│
├── e2e/
│   ├── auth.e2e.test.ts
│   └── user.e2e.test.ts
│
├── contract/
│   ├── user-repository.contract.test.ts
│   ├── session-repository.contract.test.ts
│   └── openapi.contract.test.ts
│
├── architecture/
│   └── dependencies.test.ts
│
├── performance/
│   ├── database/
│   ├── http/
│   └── scenarios/
│
├── fixtures/
├── factories/
├── helpers/
└── fakes/
    ├── fake-clock.ts
    ├── fake-id-generator.ts
    ├── fake-password-hasher.ts
    ├── in-memory-user.repository.ts
    └── in-memory-session.repository.ts
```
