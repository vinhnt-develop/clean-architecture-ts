# Nền tảng thiết kế

[Mục lục](README.md)

## Clean Architecture, Ports and Adapters và DDD

Clean Architecture đặt quy tắc phụ thuộc quanh chính sách nghiệp vụ. Ports and Adapters mô tả cách phần lõi trao đổi với thế giới qua hợp đồng. DDD giúp xây mô hình từ ngôn ngữ và quy tắc của miền nghiệp vụ. Có thể áp dụng cả ba cho một modular monolith.

Một **subdomain** là phần của bài toán kinh doanh. Một **bounded context** là ranh giới nơi mô hình và ngôn ngữ có nghĩa nhất quán. Khi hai context hiểu cùng từ theo hai cách, dùng context map để ghi quan hệ, trách nhiệm và chỗ dịch dữ liệu. Một module theo thư mục có thể là điểm bắt đầu để khảo sát biên, còn ranh giới context cần được xác nhận bằng nghiệp vụ.

## Invariant và tính nhất quán

Entity có định danh xuyên qua thay đổi. Value object biểu diễn một giá trị và so sánh theo giá trị. Aggregate là nhóm đối tượng đổi nhất quán thông qua aggregate root. Chọn biên aggregate quanh invariant cần giữ trong cùng transaction. Khi quy tắc trải qua nhiều aggregate, cân nhắc điều phối bằng use case hoặc sự kiện với độ trễ chấp nhận được.

Ví dụ giả định: nếu đổi email yêu cầu xác nhận, entity có thể lưu trạng thái chờ, use case điều phối gửi thông báo, adapter lo gửi mail. Chính sách về thời hạn xác nhận thuộc mô hình hoặc use case tùy yêu cầu, còn thao tác lấy thời gian có thể đi qua clock port khi cần kiểm thử quyết định theo thời gian.

[DDD và domain model](domain.md) · [Nguồn đọc](references.md)
