# Kiểm tra pháp lý: y tế, bản quyền, dữ liệu

_Cập nhật: 2026-10-17_

## Y tế và sức khoẻ

| Điểm                     | Cách app xử lý                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Không phải thiết bị y tế | App không chẩn đoán, không điều trị. Ghi rõ "ước tính, không phải lời khuyên y tế" ở màn Calo, trên thẻ calo từng món và trong chính sách bảo mật                                                                                                                                                                                                                                                              |
| Công thức tính           | Mifflin-St Jeor kèm hệ số vận động chuẩn, giảm 500 / tăng 300 kcal (khoảng 0,5 kg mỗi tuần)                                                                                                                                                                                                                                                                                                                    |
| Giới hạn an toàn         | **Người lớn (từ 18 tuổi):** Mifflin-St Jeor, không gợi ý dưới 1.200 kcal (nữ) hoặc 1.500 kcal (nam), không cho chọn "Giảm cân" khi BMI dưới 18,5. **Trẻ 3–17 tuổi:** dùng công thức nhu cầu năng lượng cho trẻ em của Viện Y khoa Mỹ (IOM), đã tính phần năng lượng để lớn; không có lựa chọn giảm hay tăng cân, không hiện BMI, có nhắc hỏi bố mẹ và bác sĩ. **Dưới 3 tuổi:** không tính, nhắn hỏi bác sĩ nhi |
| Nhóm cần hỏi bác sĩ      | Có nhắc người mang thai, có bệnh lý, rối loạn ăn uống, dưới 18 tuổi                                                                                                                                                                                                                                                                                                                                            |
| Dị ứng                   | Không cam kết an toàn cho người dị ứng. Chỉ "ẩn món có nguyên liệu bạn tránh", luôn kèm câu nhắc kiểm tra nhãn sản phẩm                                                                                                                                                                                                                                                                                        |
| Calo món ăn              | Tính theo bảng dinh dưỡng chuẩn USDA cho từng nguyên liệu, luôn hiện chữ "≈" và "ước tính"                                                                                                                                                                                                                                                                                                                     |
| Mô tả trên store         | Không hứa giảm cân hay chữa bệnh                                                                                                                                                                                                                                                                                                                                                                               |

**Khi khai báo trên Play Console:**

- Ở phần _App content → Health apps_, chọn loại "Nutrition and weight management". Không chọn "medical".
- _Target audience_: chọn **13 tuổi trở lên**. Nếu chọn cả dưới 13 tuổi, app phải theo chính sách Families về quảng cáo.

## An toàn thực phẩm

Mỗi món có thẻ "Nấu an toàn" theo nhiệt độ chín tối thiểu của USDA FSIS (gà 74°C, thịt xay 71°C, thịt miếng và hải sản 63°C kèm 3 phút nghỉ) và 5 chìa khoá thực phẩm an toàn của WHO. Các món có trứng lòng đào, bò tái, giá sống hay dùng cơm nguội đều có cảnh báo ⚠️ riêng cho trẻ nhỏ, người già, bà bầu và người đang ốm. Logic nằm ở `src/features/recipes/safety.ts`; mẹo tự sinh theo nguyên liệu nên món mới (kể cả món người dùng tự thêm) cũng có.

## Bản quyền

| Tài nguyên                 | Tình trạng                                                                                                                                                                                                 |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Công thức                  | Danh sách nguyên liệu không có bản quyền. Các bước nấu do mình tự viết lại sau khi đối chiếu nhiều nguồn, không sao chép nguyên văn. Danh sách nguồn tham khảo nội bộ: `docs/recipe-research.md`           |
| Nhạc và hiệu ứng âm thanh  | Tự tổng hợp 100% bằng `tools/sound/synth.py`, không dùng mẫu âm thanh của ai. Thuộc về mình                                                                                                                |
| Font Nunito                | Giấy phép SIL OFL 1.1, được phép đóng gói vào app thương mại                                                                                                                                               |
| Biểu tượng (lucide)        | Giấy phép ISC                                                                                                                                                                                              |
| Emoji món ăn               | Không đóng gói hình emoji nào vào app; máy người dùng tự vẽ bằng font hệ thống. **Ảnh chụp màn hình cho Google Play nên chụp trên Android** (emoji Noto, giấy phép Apache 2.0), không dùng emoji của Apple |
| Thư viện                   | 64 gói, đều là MIT / Apache-2.0 / ISC, không có GPL. Danh sách hiện trong Cài đặt → Giấy phép mã nguồn mở. Chạy lại `node tools/licenses.mjs` mỗi khi đổi thư viện                                         |
| Thời tiết                  | MET Norway (CC BY 4.0, được dùng thương mại). Có ghi nguồn trong Cài đặt và gửi kèm thông tin định danh app trong mỗi yêu cầu. **Không dùng Open-Meteo bản miễn phí**, vì điều khoản cấm app có quảng cáo  |
| Ảnh món (nếu thêm sau này) | Chỉ dùng ảnh tự chụp, tự vẽ, hoặc ảnh có giấy phép cho phép dùng thương mại (Pexels, Unsplash), kèm lưu bằng chứng giấy phép                                                                               |

## Quảng cáo (chính sách AdMob)

- Quảng cáo xen kẽ chỉ hiện ở điểm nghỉ tự nhiên (nấu xong), cách nhau ít nhất 4 phút, không hiện trong 2 phút đầu. Quảng cáo được tải sẵn khi bắt đầu nấu; nếu lúc nấu xong chưa tải xong thì **bỏ qua**, không bao giờ bật lên muộn ở màn khác.
- Quảng cáo có thưởng chỉ hiện khi người dùng tự bấm xem để có thêm lượt quay.
- Build production báo lỗi nếu thiếu ID AdMob thật hoặc `SUPPORT_EMAIL`, nên không thể lỡ phát hành bản có quảng cáo thử.

## Dữ liệu cá nhân

- Không có tài khoản, không có máy chủ. Mọi dữ liệu (kể cả thông tin cơ thể) chỉ lưu trên máy người dùng.
- Vị trí chỉ là vị trí gần đúng (làm tròn khoảng 10 km), chỉ dùng khi người dùng tự bật gợi ý theo thời tiết.
- Quảng cáo có hỏi đồng ý (UMP) theo GDPR và các bang Mỹ, cùng ATT trên iOS.
- App không xin quyền micro (thư viện âm thanh chỉ dùng để phát).
- Khai báo Data safety: vị trí gần đúng được gửi tới MET Norway để lấy thời tiết (chỉ khi người dùng bật). Dữ liệu quảng cáo do AdMob thu thập (mã quảng cáo, IP). Thông tin cơ thể **không** thu thập, vì chỉ nằm trên máy.
- Trẻ em: app không nhắm tới trẻ dưới 13 tuổi. Bố mẹ có thể nhập thông tin của con để xem năng lượng cần để lớn; dữ liệu chỉ lưu trên máy.

## Việc anh cần làm

1. Điền email liên hệ vào `SUPPORT_EMAIL` (file `.env`) và vào chính sách bảo mật. MET Norway yêu cầu có liên hệ này.
2. Khai báo trên Play Console như mục "Khi khai báo trên Play Console" ở trên, phần _Data safety_ khai theo mục "Dữ liệu cá nhân".
3. Tên "MealSpin" và "Hôm Nay Ăn Gì": nên tự tra nhãn hiệu tại thị trường định bán trước khi đăng.
