# Scanlinguo – Ứng dụng học từ vựng tiếng Anh qua nhận diện vật thể thực tế

**Team:** Scanlinguo-L01VNexus  
**Members:** 5

## Team Members

| STT | Họ và tên | MSSV
|---|---|---|
| 1 | Trần Kiến Quốc | 2312878
| 2 | Lê Hoàng Thảo Nhi | 2312498
| 3 | Nguyễn Ngọc Hoàng Anh | 2310110
| 4 | Đoàn Thị Hương Lan | 2311806
| 5 | Dương Thị Tuyết Trang | 2433225


## Thành phần

| Thư mục | Nội dung |
|---|---|
| [`mobile/`](mobile/README.md) | Ứng dụng Android (React Native + Expo SDK 54, ML Kit nhận diện trên máy) |
| [`backend/`](backend/README.md) | Scanlinguo API (NestJS): Auth (JWT), Categories, Vocabulary, Events/Metrics, MongoDB, Swagger `/docs` |
| `.github/workflows/` | CI backend (build + e2e test + coverage), build APK Android và phát hành Release |
| [`AI_ASSISTANCE.md`](AI_ASSISTANCE.md) | Khai báo mức độ sử dụng AI |

## Tải ứng dụng

Tải file APK mới nhất ở mục **Releases** của repository, mở file trên điện thoại Android và cho phép “Cài ứng dụng không rõ nguồn gốc” khi được hỏi.

## Phát hành phiên bản mới

```bash
# cập nhật "version" và "android.versionCode" trong mobile/app.json
git tag v1.0.0
git push origin v1.0.0      # GitHub Actions build APK và tạo Release
```
