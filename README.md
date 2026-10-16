# MealSpin – What to eat today (Hôm Nay Ăn Gì)

App giúp trả lời câu hỏi "hôm nay ăn gì": vòng quay chọn món theo bữa và theo nền ẩm thực,
tìm món từ nguyên liệu trong tủ lạnh, chế độ nấu từng bước có hẹn giờ, danh sách đi chợ.
Không cần tài khoản, không cần server. Kiếm tiền bằng quảng cáo AdMob.

Dựng từ [expo-base](https://github.com/khanh181296/expo-base) (remote `base` để kéo cập nhật: `git fetch base && git merge base/main`).

## Tính năng

| Màn            | Mô tả                                                                                                                                                                   |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hôm nay        | Vòng quay 8 món theo bữa (tự chọn theo giờ), lọc theo nước, món chay, dưới 30 phút. 5 lượt miễn phí/ngày, xem quảng cáo thưởng +5 lượt. Tránh món đã nấu 3 ngày gần đây |
| Khám phá       | Tìm kiếm theo tên (mọi ngôn ngữ), lọc nước và bữa                                                                                                                       |
| Chi tiết món   | Chỉnh số người ăn (định lượng tự tính), đánh dấu đồ đã có, thêm phần thiếu vào danh sách đi chợ                                                                         |
| Chế độ nấu     | Từng bước chữ to, hẹn giờ theo bước, giữ màn hình sáng, lưu lịch sử khi xong                                                                                            |
| Tủ lạnh có gì? | Chọn nguyên liệu, xếp hạng món nấu được ngay / thiếu ít nhất (bỏ qua gia vị cơ bản)                                                                                     |
| Đã lưu         | Món yêu thích và đã nấu gần đây                                                                                                                                         |
| Thực đơn       | Tự lên thực đơn sáng/trưa/tối 7 ngày không trùng món, đổi từng món, thêm nguyên liệu cả tuần vào danh sách đi chợ                                                       |
| Cài đặt        | Gói Plus, chế độ ăn (dị ứng/kiêng, halal), gia đình, thời tiết, đơn vị Mỹ, sáng/tối, 6 ngôn ngữ, nhắc giờ ăn, quyền riêng tư quảng cáo                                  |

Thêm:

- **Chế độ ăn & gia đình:** thẻ dị ứng/kiêng tự suy ra từ nguyên liệu (tính cả nước mắm, nước tương). Màn Hôm nay chọn "ai ăn" để gộp điều kiện.
- **Chế độ lười** (≤15 phút, ≤5 nguyên liệu chính), **món theo dịp** (Tết âm lịch, Ramadan, Valentine, Giáng sinh), **thời tiết** (Open-Meteo, vị trí làm tròn ~10 km).
- **Tủ lạnh:** nhấn giữ để đánh dấu ⏰ cần dùng sớm, món dùng tới nó lên đầu.
- **Nấu:** đọc to từng bước (expo-speech), huy hiệu và chuỗi ngày nấu. **Chia sẻ** ảnh thẻ món. **Món của tôi** (tự thêm, sửa, xoá).
- **Calo ước tính** mỗi phần từ bảng dinh dưỡng xấp xỉ (`data/nutrition.ts`), luôn ghi "≈".
- **Widget Android** "Gợi ý hôm nay" (`src/features/widget`, đăng ký trong `index.ts`).
- **MealSpin Plus:** tắt quảng cáo, quay không giới hạn. Có giao diện và quyền lợi; nối thanh toán khi có sản phẩm trên Play Console (`src/features/premium/store.ts`).

- **Ngôn ngữ:** tiếng Anh (mặc định), Việt, Tây Ban Nha, Hàn, Nhật, Trung giản thể. Giao diện và tên món đủ 6 thứ tiếng;
  mô tả và cách làm có tiếng Anh + tiếng Việt, ngôn ngữ khác tạm hiện tiếng Anh (có ghi chú). Test bắt buộc 6 file dịch đủ khoá.
- **Dữ liệu món:** `src/features/recipes/data/recipes/<cuisine>.ts` (36 món). Mỗi món là phiên bản riêng, định lượng đối chiếu nhiều nguồn,
  câu chữ tự viết. Ghi chú nguồn đã tham khảo (nội bộ, không hiện trong app): `docs/recipe-research.md`.
  Thêm món: thêm vào file của nền ẩm thực, nguyên liệu mới thêm vào `data/ingredients.ts` (6 ngôn ngữ). Test kiểm tra id và nguyên liệu.
- **Quảng cáo:** `src/lib/ads` (UMP consent → ATT → SDK). Mặc định mã test của Google; bản dev luôn dùng mã test.
  Điền `ADMOB_*` trong `.env.production` khi có tài khoản AdMob.
- **Ảnh món:** emoji trên nền pastel theo nước (không dùng ảnh có bản quyền). Icon app sinh từ SVG (vòng quay mặt cười).

## Trước khi lên store

- [ ] Tạo app trên AdMob, điền `ADMOB_ANDROID_APP_ID` và 3 mã quảng cáo Android vào `.env.production`
- [ ] `eas init` cho project này (đang chưa gắn EAS), rồi `pnpm build:production`
- [ ] Trang chính sách quyền riêng tư (bắt buộc khi có quảng cáo)
- [ ] Ảnh chụp màn hình store, mô tả ngắn/dài theo từng ngôn ngữ
- [ ] Google Play: tài khoản cá nhân mới cần thử nghiệm kín 12 người trong 14 ngày

## Từ expo-base

## Bắt đầu

Yêu cầu: Node 22, pnpm 10, **Xcode 26.4+** (iOS), Android Studio với SDK 36 (Android).

```bash
corepack enable pnpm
pnpm install
pnpm ios        # hoặc: pnpm android
```

Cần development build (không chạy trên Expo Go vì có native module như MMKV).
Khi đã cài app lên máy, chỉ cần `pnpm start`.

Xem nhanh giao diện không cần build native: `pnpm start` rồi bấm `w` để mở bản web.

**App mới từ base này:** `pnpm rename --name "Tên App" --bundle-id com.cty.app`, rồi làm theo
[Trước khi dùng cho dự án thật](#trước-khi-dùng-cho-dự-án-thật). Tổng quan nhanh: [docs/BASE-STATUS.md](docs/BASE-STATUS.md).

Xem nhanh giao diện không cần build native: `pnpm start` rồi bấm `w` để mở bản web.

Mặc định `.env.development` bật `USE_MOCK_API=true`, nên app chạy được ngay không cần backend.
Đăng nhập bằng email bất kỳ và mật khẩu từ 8 ký tự trở lên.
Access token mock hết hạn sau 60 giây, dùng để thử luồng refresh token.
Đăng ký bằng `taken@example.com` để thử lỗi email đã tồn tại.

## Màn hình và tính năng có sẵn

| Route / tính năng                                             | Mô tả                                                                                              |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `/sign-in`, `/sign-up`, `/forgot-password`                    | Auth, nút đổi ngôn ngữ EN \| VI (`AuthScreen`)                                                     |
| `/`                                                           | Home                                                                                               |
| `/notes`                                                      | **Feature mẫu**: cuộn vô hạn, kéo tải lại, tạo/sửa, xoá optimistic. Copy khuôn này cho feature mới |
| `/settings`                                                   | Sáng/tối, ngôn ngữ, bật thông báo, đăng xuất, version                                              |
| App gate                                                      | `GET /app/config` → bắt buộc cập nhật (`minVersion`) hoặc bảo trì                                  |
| OTA                                                           | Kiểm tra EAS Update khi mở app và khi quay lại app, hỏi khởi động lại                              |
| Push                                                          | Xin quyền, gửi token lên `POST /devices`, bấm thông báo có `data.url` thì mở route đó              |
| Analytics                                                     | `analytics.track({ name: ... })` có type; cắm provider bằng `setAnalyticsProvider`                 |
| Đăng ký bằng `taken@example.com` để thử lỗi email đã tồn tại. |

## Màn hình có sẵn

| Route                      | Mô tả                                                     |
| -------------------------- | --------------------------------------------------------- |
| `/sign-in`                 | Đăng nhập, link tới đăng ký và quên mật khẩu              |
| `/sign-up`                 | Đăng ký, kiểm tra mật khẩu nhập lại                       |
| `/forgot-password`         | Gửi link đặt lại mật khẩu, màn "Kiểm tra email"           |
| `/` (tab Home)             | Lời chào theo tên người dùng                              |
| `/settings` (tab Settings) | Giao diện sáng/tối/hệ thống, ngôn ngữ, đăng xuất, version |

Các màn chưa đăng nhập có nút đổi ngôn ngữ **EN \| VI** ở góc trên (`AuthScreen`).
Chưa đăng nhập thì không vào được các tab; đã đăng nhập thì không quay lại màn auth (`Stack.Protected`).

## Môi trường

Chọn môi trường bằng `APP_ENV` (`development` | `staging` | `production`). `env.js` sẽ:

1. Đọc `.env.<APP_ENV>` và kiểm tra bằng zod. Biến sai thì build fail ngay.
2. Đưa phần biến client vào `extra.env`. App đọc qua `import { Env } from '@/lib/env'`.
3. Thêm hậu tố cho bundle ID, tên app và scheme (`.dev`, `.staging`), nên cài được cả 3 bản trên cùng một máy.

Thêm biến mới: khai báo trong schema ở `env.js`, rồi thêm vào các file `.env.*` và `.env.example`.
Không đưa secret vào biến client, vì chúng nằm trong bundle JS.

```bash
pnpm start:staging
pnpm build:staging      # eas build --profile staging
```

## Cấu trúc

```
src/
  app/                 Route của Expo Router, chỉ để ghép màn hình
    _layout.tsx        Khởi tạo, providers, auth guard
    (app)/             Các tab, chỉ vào được khi đã đăng nhập
    sign-in.tsx, sign-up.tsx, forgot-password.tsx
  features/<name>/     Code theo nghiệp vụ: api, hooks, store, schemas, components
    index.ts           Public API: bên ngoài chỉ import từ đây
  components/
    ui/                Button, Text, Input, FormInput, Select, Switch, Checkbox, DatePicker,
                       OtpInput, Sheet, Skeleton, EmptyState, ErrorState, ...
    feedback/          toast, dialog.confirm, loading, banner mất mạng
  lib/                 Hạ tầng không phụ thuộc feature
    api/               client, errors, query-client, mock-adapter
    storage/           kv (MMKV), secureStorage, keys
    theme/             palette, dark mode, navigation theme
    i18n/
    monitoring.ts      Sentry: init, user, captureError
  providers/
  translations/        en.json, vi.json
```

### Quy ước

- **Phụ thuộc một chiều:** `app → features → components / lib`. `lib` không import `features`.
  Ví dụ auth gắn vào API client qua `setAuthHandlers`. ESLint chặn import sâu vào trong feature.
- **Server state dùng React Query, client state dùng Zustand.** Không copy dữ liệu từ API sang store.
- **Lỗi API luôn là `ApiError`** (`kind`, `status`, `serverMessage`).
  Hiển thị cho người dùng bằng `getErrorMessage(error, t)`.
- **Token chỉ nằm trong SecureStore.** MMKV không mã hoá, chỉ dùng cho dữ liệu không nhạy cảm.
- **Màu:** sửa đồng thời `src/global.css` và `src/lib/theme/palette.ts`. Test sẽ báo lỗi nếu 2 file lệch nhau.
- Import qua alias `@/…`. Lỗi validate trong schema zod là i18n key.
- **Web:** file `*.web.ts(x)` thay bản native khi chạy web (ví dụ `secure.web.ts`, `date-picker.web.tsx`).
- **Mock:** endpoint mới thì thêm vào `src/lib/api/mock-adapter.ts` cùng contract với API thật.
- **E2E:** phần tử cần test có `testID`; luồng Maestro nằm trong `.maestro/`.
- **Web:** file `*.web.ts` thay thế bản native khi chạy web (ví dụ `secure.web.ts`).

### Thêm feature mới

```
src/features/orders/
  api.ts          gọi `api` từ '@/lib/api'
  hooks.ts        useQuery / useMutation + query keys
  components/
  index.ts        export những gì bên ngoài được dùng
```

Sau đó thêm route trong `src/app/`.

### Gọi feedback toàn cục

```ts
import { dialog, loading, toast } from '@/components/feedback'

toast.success('Đã lưu')
if (await dialog.confirm({ title: 'Xoá?', destructive: true })) remove()
await loading.wrap(upload())
```

## Theo dõi lỗi (Sentry)

- Bật khi `SENTRY_DSN` có giá trị **và** không phải bản development (dev không bao giờ gửi lỗi).
- Tự ghi crash, lỗi màn hình (ErrorBoundary), hiệu năng điều hướng, gắn `environment` và `release` theo version.
- Chỉ gửi `user.id`, không gửi email (`sendDefaultPii: false`).
- Gửi lỗi tay: `captureError(error, { context })` từ `@/lib/monitoring`.
- Upload source map đang **tắt** (`SENTRY_DISABLE_AUTO_UPLOAD` trong `eas.json`) vì chưa có Sentry project. Khi đã có `SENTRY_ORG`, `SENTRY_PROJECT` và `SENTRY_AUTH_TOKEN`, xoá dòng đó ở profile staging/production.
- Source map được upload khi build EAS nếu có `SENTRY_AUTH_TOKEN` (đặt bằng `eas env:create`, không ghi vào file `.env`).

## Firebase (tuỳ chọn)

Base cài sẵn `@react-native-firebase/app` và `analytics`, **chỉ bật khi có file cấu hình**; không có thì build như bình thường.

1. Tạo app iOS và Android trong [Firebase console](https://console.firebase.google.com/) với đúng bundle ID của từng môi trường (`.dev`, `.staging`).
2. Tải `google-services.json` và `GoogleService-Info.plist`, đặt vào `firebase/<env>/` (đã git-ignore).
3. Khai báo đường dẫn trong `.env.<env>`:
   ```
   GOOGLE_SERVICES_JSON=./firebase/staging/google-services.json
   GOOGLE_SERVICE_INFO_PLIST=./firebase/staging/GoogleService-Info.plist
   ```
   Trên EAS dùng **file environment variable** cùng tên (`eas env:create --type file`).
4. Có đủ 2 file thì `FIREBASE_ENABLED=true`, config plugin được bật, iOS dùng `useFrameworks: dynamic` (yêu cầu của RN Firebase), và `analytics.track` gửi sang Firebase Analytics (trừ bản development).

Android push qua FCM cũng cần `google-services.json`. Crashlytics không cài vì đã dùng Sentry.

## Đăng nhập Google / Apple

Cùng luồng với app invo: **Google/Apple native → Firebase Auth → Firebase ID token → `POST /auth/sso { idToken, provider }`**, backend xác thực token và trả `{ user, tokens }` như đăng nhập email.

- Khi `USE_MOCK_API=true` và chưa cấu hình, nút vẫn hiện và đăng nhập giả lập (để làm UI).
- Cấu hình thật (cần Firebase ở mục trên):
  1. Firebase console → Authentication → bật **Google** và **Apple**.
  2. `GOOGLE_WEB_CLIENT_ID` (OAuth client loại Web) và `GOOGLE_IOS_CLIENT_ID` (loại iOS) trong `.env.<env>`. URL scheme iOS được tự tạo từ iOS client ID.
  3. Apple: bật _Sign in with Apple_ cho bundle ID trên Apple Developer, rồi `APPLE_SIGN_IN=true`.
  4. Android: thêm SHA-1 của keystore (xem `eas credentials`) vào app Android trong Firebase, tải lại `google-services.json`.
- Nút Apple chỉ hiện trên iOS (yêu cầu của App Store khi app có đăng nhập Google).
- Thêm provider khác (Facebook...): thêm vào `src/features/auth/social/`.

## Scripts

| Lệnh                                                    | Mô tả                                                        |
| ------------------------------------------------------- | ------------------------------------------------------------ |
| `pnpm check`                                            | typecheck, lint, format và test (giống CI)                   |
| `pnpm typecheck` / `lint` / `format` / `test`           | Chạy riêng từng bước                                         |
| `pnpm test:coverage`                                    | Test kèm ngưỡng coverage (CI dùng lệnh này)                  |
| `pnpm build:e2e` → `pnpm e2e`                           | Build bản E2E (mock API, không dev client) rồi chạy Maestro  |
| `pnpm e2e:dev`                                          | Maestro trên development build (Metro port 8082)             |
| `pnpm rename`                                           | Đổi tên app, slug, scheme, bundle ID                         |
| `pnpm doctor`                                           | expo-doctor                                                  |
| `pnpm prebuild`                                         | Sinh lại `ios/` và `android/` (không commit hai thư mục này) |
| `pnpm build:dev` / `build:staging` / `build:production` | EAS Build                                                    |

Quy trình đóng góp: [CONTRIBUTING.md](CONTRIBUTING.md). Lý do các lựa chọn kỹ thuật: [docs/adr](docs/adr).
Renovate tự mở PR nâng thư viện mỗi thứ Hai (trừ package do Expo quản lý).

Commit theo Conventional Commits (`feat: …`, `fix: …`), được commitlint kiểm tra.

## Trước khi dùng cho dự án thật

- [ ] `pnpm rename --name "Tên App" --bundle-id com.cty.app`
- [ ] Chạy `eas init` và điền `EAS_PROJECT_ID`, `EXPO_ACCOUNT_OWNER` (bắt buộc cho OTA và push)
- [ ] Backend cung cấp `GET /app/config` và `POST/DELETE /devices` (hoặc bỏ app gate, push)
- [ ] Đổi `appId` trong `.maestro/*.yaml`; bật Renovate cho repo
- [ ] Đổi icon và splash trong `assets/`
- [ ] Sửa `features/auth/api.ts` cho khớp API thật, rồi tắt `USE_MOCK_API`
- [ ] Đổi token màu trong `global.css` và `palette.ts`
- [ ] (Tuỳ chọn) Thêm file Firebase cho từng môi trường, xem mục Firebase
- [ ] Điền `SENTRY_DSN` cho staging và production, `SENTRY_ORG` và `SENTRY_PROJECT`, rồi tạo EAS secret `SENTRY_AUTH_TOKEN` để upload source map
