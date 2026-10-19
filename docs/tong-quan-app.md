# Hôm Nay Ăn Gì (MealSpin) — Tổng quan app

> Vừa trả lời "hôm nay ăn gì", vừa giúp ăn để ngon, sống để khoẻ.

Android là chính, iOS chạy được. Ngôn ngữ chính là tiếng Anh, chọn được tiếng Việt, Tây Ban Nha, Hàn, Nhật, Trung. Thu tiền bằng quảng cáo AdMob, sau này thêm gói Plus bỏ quảng cáo.

## Món ăn

- 98 món thuộc 6 nền ẩm thực: Việt, Trung, Hàn, Nhật, Thái, Âu–Mỹ; nền nào cũng có ít nhất 4 món sáng và 3 món chay.
- Công thức tham khảo và đối chiếu từ nhiều trang nấu ăn uy tín rồi viết lại thành công thức của app, trong app không ghi nguồn.
- Phần mô tả và các bước nấu đã dịch đủ 6 ngôn ngữ.
- Có khoảng 150 nguyên liệu, mỗi nguyên liệu đều có tên đủ 6 ngôn ngữ.

## Tính năng

| Màn                 | Có gì                                                                                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Hôm nay**         | Vòng quay theo bữa (sáng/trưa/tối) và theo quốc gia, lọc món nhanh/chay/lười, chọn người cùng ăn, gợi ý theo thời tiết. Mỗi ngày quay miễn phí 5 lượt, xem quảng cáo được thêm lượt. |
| **Chi tiết món**    | Tăng giảm số người ăn, đổi đơn vị (g/ml hoặc oz/cup), thẻ calo có thanh so với bữa của mình, chia sẻ ảnh món, thêm nguyên liệu vào danh sách đi chợ.                                 |
| **Chế độ nấu**      | Từng bước chữ to, hẹn giờ cho mỗi bước, đọc to hướng dẫn, màn hình không tự tắt, nấu xong được huy hiệu.                                                                             |
| **Tủ lạnh**         | Chọn nguyên liệu đang có, đánh dấu đồ sắp hết hạn, app gợi ý món nấu được và còn thiếu gì.                                                                                           |
| **Calo của tôi** 🆕 | Nhập tuổi, giới tính, chiều cao, cân nặng, mức vận động, mục tiêu. App cho ra calo mỗi ngày, chia theo bữa, lượng đạm/tinh bột/chất béo, BMI, lượng nước nên uống và mẹo ăn uống.    |
| **Thực đơn tuần**   | Tự lên thực đơn 7 ngày × 3 bữa, đổi từng món, xem tổng calo mỗi ngày so với mục tiêu, thêm cả tuần vào danh sách đi chợ.                                                             |
| **Khám phá**        | Tìm món, lọc theo nền ẩm thực. Có thể tự thêm món của mình.                                                                                                                          |
| **Đã lưu**          | Món yêu thích, lịch sử đã nấu, chuỗi ngày nấu liên tiếp, huy hiệu.                                                                                                                   |
| **Dịp đặc biệt**    | Gợi ý món cho Tết, Ramadan, Valentine, Giáng sinh.                                                                                                                                   |
| **Cài đặt**         | Chế độ ăn (kiêng heo, bò, hải sản, đậu phộng, gluten…), thành viên gia đình, nhắc giờ ăn, sáng/tối, ngôn ngữ, đơn vị, quyền riêng tư quảng cáo.                                      |
| **Widget Android**  | Màn hình chính hiện gợi ý món mỗi ngày.                                                                                                                                              |

## Kỹ thuật

- Expo SDK 57, React Native 0.86, TypeScript, NativeWind, Zustand và MMKV (chạy offline hoàn toàn, không cần server).
- Có 119 test tự động, cùng lint và typecheck, tất cả đều qua.
- AdMob đã có hộp hỏi đồng ý quảng cáo (GDPR) và hỏi quyền theo dõi trên iOS (ATT).

## Cần anh làm trước khi lên store

1. Tạo tài khoản Google Play Console (phí 25 USD, đóng một lần).
2. Tạo app AdMob rồi gửi em các ID quảng cáo thật.
3. Cho em email liên hệ để điền vào chính sách bảo mật.
4. Nếu muốn bán gói Plus thì tạo sản phẩm trong Play Console.
