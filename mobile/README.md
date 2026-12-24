# Scanlinguo – Ứng dụng Android

Ứng dụng học từ vựng tiếng Anh qua nhận diện vật thể: **chụp đồ vật → nhận diện → xem từ, phiên âm, nghĩa, ví dụ → lưu flashcard có ảnh → ôn tập**.

- **Framework:** React Native 0.81 + Expo SDK 54 (TypeScript, New Architecture)
- **Nhận diện:** Google ML Kit Image Labeling chạy **trên máy, offline**, qua native module Kotlin tự viết (`modules/object-labeler`), ánh xạ sang từ điển 53 đồ vật (`src/data/dictionary.ts`)
- **Lưu trữ:** AsyncStorage + ảnh trong thư mục tài liệu của app (offline-first), đồng bộ lên Scanlinguo API khi có mạng
- **Giám sát:** sự kiện sử dụng ẩn danh gửi theo lô tới `POST /api/events` (xem `GET /api/metrics`); Sentry tùy chọn (điền `extra.sentryDsn`)

## Cấu trúc

```
App.tsx                      # khởi tạo Sentry, analytics, navigation
modules/object-labeler/      # Expo native module (Kotlin) gọi ML Kit
src/
  data/dictionary.ts         # từ điển đồ vật hỗ trợ (từ, IPA, nghĩa, ví dụ, nhãn ML Kit)
  lib/matching.ts            # ánh xạ nhãn ML Kit -> từ điển (đã có unit test)
  lib/stats.ts, review.ts    # chuỗi ngày học, tỷ lệ ghi nhớ, hàng đợi ôn tập (đã có unit test)
  lib/storage.ts, sync.ts    # lưu cục bộ, đồng bộ backend
  lib/analytics.ts, api.ts   # hàng đợi sự kiện, client REST có timeout
  state/CardsContext.tsx     # state toàn cục của flashcard
  screens/                   # 11 màn hình theo Figma
  navigation/                # stack + bottom tabs (nút Quét ở giữa)
```

## Chạy thử nhanh (không cần Android Studio)

```bash
npm install
npx expo start          # quét QR bằng Expo Go
```

Expo Go **không có** native module ML Kit, nên app tự chuyển sang chế độ “chọn từ trong từ điển” sau khi chụp. Để có nhận diện thật, cài APK bản build.

## Build APK

**Cách 1 – GitHub Actions (khuyến nghị):** push lên `main` → tab *Actions* → workflow **Android APK** → tải artifact `scanlinguo-apk`. Gắn tag để phát hành:

```bash
git tag v1.0.0 && git push origin v1.0.0   # tạo GitHub Release kèm file APK
```

**Cách 2 – máy cá nhân** (cần JDK 17 + Android SDK):

```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
# APK: android/app/build/outputs/apk/release/app-release.apk
```

APK được ký bằng debug keystore của Expo (đủ để cài trực tiếp, chưa phù hợp để đưa lên Google Play). minSdk 24, targetSdk 36: cài được trên Android 7 trở lên, bao gồm Android 13 (API 33).

## Cấu hình (`app.json > expo.extra`)

| Khóa | Ý nghĩa |
|---|---|
| `apiUrl` | URL backend trên Render (mặc định `https://scanlinguo-api.onrender.com`, **kiểm tra lại đúng URL service của nhóm**) |
| `feedbackUrl` | Link nút “Gửi góp ý” (Google Form hoặc GitHub Issues) |
| `sentryDsn` | DSN Sentry, để trống để tắt |

## Kiểm thử

```bash
npm run typecheck
npm test            # 16 unit test: khớp nhãn, từ điển, chuỗi ngày, tỷ lệ ghi nhớ, hàng đợi ôn tập
```

## Các trường hợp đặc thù mobile đã xử lý

- **Quyền camera bị từ chối:** giải thích lý do, nút xin lại / mở Cài đặt, hoặc chọn ảnh từ thư viện.
- **Không nhận diện được / vật thể ngoài từ điển / độ tin cậy thấp:** hiển thị gợi ý chụp lại, cho chọn từ khác hoặc tự nhập nghĩa; không tự lưu kết quả không chắc chắn.
- **Mất mạng / server ngủ:** thẻ lưu trên máy trước, đồng bộ sau; sự kiện analytics xếp hàng và gửi lại.
- **Vòng đời app:** sự kiện được gửi khi app vào nền; dữ liệu ghi xuống bộ nhớ ngay sau mỗi thao tác.
- **Trạng thái UI:** loading (nhận diện, đồng bộ), empty (thư viện trống, không có kết quả), success, error (ErrorBoundary + Sentry).
