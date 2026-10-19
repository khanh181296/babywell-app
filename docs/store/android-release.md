# Đưa <Tên app> lên Google Play (Android)

Làm theo thứ tự. Phần **[anh]** là việc anh làm trên Play Console, phần **[em]** là việc em làm trong code.

## 0. Việc cần có trước

| Việc                                                                                                                        | Ai       | Trạng thái                                                  |
| --------------------------------------------------------------------------------------------------------------------------- | -------- | ----------------------------------------------------------- |
| Tài khoản Play Console cá nhân, đã trả 25 USD                                                                               | anh      | ✅ xong                                                     |
| Xác minh danh tính (CCCD), thiết bị Android, số điện thoại                                                                  | anh      | ⏳ đang chờ                                                 |
| Tài khoản **AdMob**: tạo app Android "<Tên app>" và 2 đơn vị quảng cáo (Interstitial, Rewarded), gửi em App ID và 2 Unit ID | anh      | ⬜                                                          |
| **Email liên hệ** công khai                                                                                                 | anh      | ⬜                                                          |
| **Link chính sách bảo mật** công khai                                                                                       | anh + em | ⬜ em đưa lên GitHub Pages khi có repo `mealspin`/`yumwell` |
| Bản build phát hành (`.aab`) có ID AdMob thật                                                                               | em       | ⬜ chờ ID AdMob + email                                     |

## 1. Tạo app **[anh]**

Play Console → **Tạo ứng dụng**:

- Tên ứng dụng: `<Tên app>`
- Ngôn ngữ mặc định: **English (United States) – en-US**
- Ứng dụng hay trò chơi: **Ứng dụng**
- Miễn phí hay có phí: **Miễn phí** (gói Plus là mua trong app, vẫn chọn Miễn phí)
- Tích 2 ô cam kết rồi bấm **Tạo ứng dụng**

## 2. Nội dung ứng dụng (App content) **[anh]**

Vào **Chính sách → Nội dung ứng dụng**, điền từng mục:

**Chính sách quyền riêng tư:** dán link chính sách bảo mật công khai.

**Quyền truy cập ứng dụng:** chọn **Tất cả chức năng đều dùng được mà không cần quyền truy cập đặc biệt**, vì app không có đăng nhập.

**Quảng cáo:** **Có**, ứng dụng có chứa quảng cáo.

**Xếp hạng nội dung (bảng câu hỏi IARC):**

- Email: email liên hệ
- Danh mục: **Tất cả các loại ứng dụng khác**
- Bạo lực, tình dục, ngôn từ, chất cấm, cờ bạc: **Không** hết
- Rượu: **Không**. App chỉ ghi rượu nấu ăn hoặc mirin là nguyên liệu, không khuyến khích uống rượu.
- Người dùng có tương tác hoặc trao đổi nội dung với nhau không: **Không** (chia sẻ thẻ món chỉ dùng tính năng chia sẻ của điện thoại)
- Chia sẻ vị trí với người dùng khác: **Không**
- Mua hàng kỹ thuật số: **Có** (gói Plus, khi đã bật)

**Đối tượng mục tiêu:**

- Nhóm tuổi: **13–15, 16–17, 18 trở lên**. Không chọn dưới 13: tính năng tính calo cho trẻ là để bố mẹ dùng.
- Ứng dụng có hấp dẫn trẻ em không: **Không**. Đây là app nấu ăn cho người lớn và gia đình.

**Ứng dụng tin tức:** Không.

**Ứng dụng sức khoẻ (Health apps):** chọn **Nutrition and weight management** (dinh dưỡng và cân nặng). App chỉ đưa gợi ý chung, không phải thiết bị y tế.

**Ứng dụng tài chính, chính phủ:** Không.

**ID quảng cáo:** **Có** dùng mã nhận dạng quảng cáo, mục đích **Quảng cáo hoặc tiếp thị**. Bản build đã khai quyền `AD_ID` qua AdMob.

**An toàn dữ liệu (Data safety):**

| Câu hỏi                                            | Trả lời                                                 |
| -------------------------------------------------- | ------------------------------------------------------- |
| Có thu thập hoặc chia sẻ dữ liệu người dùng không? | **Có**                                                  |
| Dữ liệu có được mã hoá khi truyền không?           | **Có** (HTTPS)                                          |
| Người dùng có thể yêu cầu xoá dữ liệu không?       | **Có**: nút "Xoá toàn bộ dữ liệu của tôi" trong Cài đặt |

Các loại dữ liệu:

| Loại dữ liệu                                                   | Thu thập                              | Chia sẻ                  | Bắt buộc?                                         | Mục đích                                           |
| -------------------------------------------------------------- | ------------------------------------- | ------------------------ | ------------------------------------------------- | -------------------------------------------------- |
| **Vị trí → Vị trí gần đúng**                                   | Có, xử lý tạm thời rồi bỏ             | Không                    | Không bắt buộc (chỉ khi bật gợi ý theo thời tiết) | Chức năng ứng dụng                                 |
| **Mã thiết bị hoặc mã khác → ID quảng cáo**                    | Có (AdMob)                            | **Có**, với Google AdMob | Bắt buộc ở bản miễn phí                           | Quảng cáo hoặc tiếp thị, phân tích, chống gian lận |
| **Hoạt động trong ứng dụng → Tương tác**                       | Có (AdMob ghi nhận khi xem quảng cáo) | Có, với AdMob            | Bắt buộc ở bản miễn phí                           | Quảng cáo, phân tích                               |
| **Thông tin và hiệu năng ứng dụng → Nhật ký sự cố, chẩn đoán** | Có (AdMob SDK)                        | Không                    | Bắt buộc                                          | Phân tích                                          |

**Không** khai các mục sau vì chúng **chỉ nằm trên máy**, không gửi đi đâu: chiều cao, cân nặng, tuổi, giới tính (calo), món yêu thích, danh sách đi chợ, tủ lạnh, thành viên gia đình.

> Nếu sau này bật **Firebase Analytics** hoặc **Sentry** (đang tắt), khai thêm "Hoạt động trong ứng dụng" và "Nhật ký sự cố" cho chúng, và sửa chính sách bảo mật. Báo em trước khi bật.

**Xác minh nhà phát triển Android:** đăng ký tên gói `com.khanhduc.<slug>`.

## 3. Trang cửa hàng **[anh, em đã soạn sẵn]**

**Hiện diện trên cửa hàng → Trang thông tin chính**, dán nội dung từ [google-play-listing.md](google-play-listing.md):

- Tên, mô tả ngắn, mô tả đầy đủ: bản en-US là mặc định. Thêm bản dịch vi, es-ES, ko-KR, ja-JP, zh-TW bằng nút **Quản lý bản dịch**.
- **Biểu tượng ứng dụng** 512×512 và **ảnh nổi bật** 1024×500: em xuất ra khi anh cần.
- **Ảnh chụp màn hình điện thoại**: ít nhất 2, nên có 4–8. Em chụp từ app khi đã có ảnh món.
- Danh mục: **Đồ ăn và đồ uống (Food & Drink)**
- Email liên hệ: email của anh

## 4. Test kín: 12 người trong 14 ngày **[anh + em]**

1. **[em]** Build bản phát hành `.aab` và gửi anh file. Lệnh: `eas build --profile production --platform android`.
2. **[anh]** **Kiểm thử → Kiểm thử kín → Tạo kênh**, đặt tên "Closed testing".
3. **[anh]** Tab **Người kiểm thử** → tạo danh sách email, dán **ít nhất 12 Gmail** (nên có khoảng 15 để dư).
4. **[anh]** Tab **Bản phát hành** → **Tạo bản phát hành mới** → tải file `.aab` lên → ghi chú phát hành → **Lưu → Xem xét → Bắt đầu triển khai**.
5. **[anh]** Copy **link tham gia** gửi cho người test. Mỗi người mở link bằng đúng Gmail đã thêm, bấm **Trở thành người kiểm thử**, rồi cài app từ Play Store.
6. Giữ ít nhất **12 người còn cài app trong 14 ngày liên tục**. **[em]** sẽ đẩy 1–2 bản cập nhật trong thời gian này.

## 5. Xin phát hành chính thức **[anh]**

Sau 14 ngày, trang **Tổng quan** hiện nút **Đăng ký quyền truy cập bản phát hành chính thức**. Google hỏi vài câu, em soạn sẵn ý trả lời:

- **Bạn tìm người kiểm thử như thế nào?** Bạn bè, người thân và đồng nghiệp dùng điện thoại Android.
- **Phản hồi nhận được và thay đổi đã làm?** Ghi 2–3 điều đã sửa trong 14 ngày (em sẽ ghi lại).
- **Ứng dụng dành cho ai, có giá trị gì?** Người bận rộn và gia đình muốn quyết định nhanh hôm nay ăn gì, nấu theo từng bước, ăn uống cân đối.
- **Đã sẵn sàng phát hành chưa?** Đã sẵn sàng.

Google duyệt mất vài ngày. Sau đó vào **Phát hành chính thức** → chọn **tất cả quốc gia** → tải bản `.aab` mới nhất → gửi duyệt.

**Liên minh châu Âu (DSA):** khai **là thương nhân** nếu app có thu tiền (quảng cáo, gói Plus). Địa chỉ và số điện thoại sẽ hiện công khai ở EU.
