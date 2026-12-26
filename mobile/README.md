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

## Chạy dự án trên máy

Các lệnh dưới đây dùng cho **PowerShell trên Windows**. Trên macOS/Linux: thay `npm.cmd`, `npx.cmd` bằng `npm`, `npx` và đặt biến môi trường theo dạng `API_URL=http://localhost:3000 npx expo start --web --clear`.

### 1. Chuẩn bị

- [Node.js](https://nodejs.org) 22 LTS và [Git](https://git-scm.com)
- Chuỗi kết nối MongoDB Atlas

```powershell
git clone https://github.com/Scanlinguo-L01VNexus/scanlinguo-mobile.git
cd scanlinguo-mobile
```

### 2. Chạy backend

Mở terminal thứ nhất ở thư mục gốc của dự án:

```powershell
cd backend
npm.cmd install
```

Sau đó chọn **một** trong hai cách:

**Cách A – Dùng MongoDB. ** Lần đầu, tạo file `.env` từ file mẫu:

```powershell
Copy-Item .env.example .env
```

Mở `backend/.env`, bỏ dấu `#` ở đầu dòng `MONGODB_URI` và điền chuỗi kết nối (Atlas → **Connect** → **Drivers**). Trong Atlas → **Network Access**, cho phép IP của máy đang dùng. Sau đó chạy:

```powershell
npm.cmd run start:mongo
```

**Cách B – Chạy thử nhanh, không cần MongoDB.** Dữ liệu lưu ở `backend/data/store.json` trên máy; lệnh này không đọc file `.env`:

```powershell
npm.cmd run start:dev
```

Kiểm tra: Swagger ở http://localhost:3000/docs. Giữ terminal này mở trong lúc dùng app.

### 3. Chạy bản web

Mở terminal thứ hai ở thư mục gốc của dự án:

```powershell
cd mobile
npm.cmd install
$env:API_URL="http://localhost:3000"
npx.cmd expo start --web --clear
```

Mở http://localhost:8081 và cho phép dùng camera khi trình duyệt hỏi. Lần quét đầu tiên cần Internet để tải model nhận diện (khoảng 14 MB).

### 4. Chạy app trên điện thoại Android

**Cách A – Expo Go 

```powershell
$env:API_URL="http://localhost:3000"
npx.cmd expo start --clear
```

Quét mã QR bằng Expo Go. App tự đổi `localhost` thành địa chỉ của máy tính. Nếu điện thoại không kết nối được, cho phép Node.js qua Windows Firewall (cổng 8081 và 3000). 

**Cách B – File APK (có nhận diện vật thể bằng ML Kit).** Xem mục [Tải ứng dụng](#tải-ứng-dụng). APK dùng backend trên Render, không cần chạy backend trên máy. Cách tự build APK: xem [`mobile/README.md`](mobile/README.md#build-apk).

### Chọn backend cho app và web

| Muốn dùng | Cách làm |
|---|---|
| Backend trên máy | Đặt `$env:API_URL="http://localhost:3000"` trước khi chạy `expo start` |
| Backend trên Render | Chạy `Remove-Item Env:API_URL` nếu đã đặt biến này, rồi chạy `expo start` (dùng `apiUrl` trong `mobile/app.json`) |

## Phát hành phiên bản mới

```bash
# cập nhật "version" và "android.versionCode" trong mobile/app.json
git tag v1.0.0
git push origin v1.0.0      # GitHub Actions build APK và tạo Release
```
