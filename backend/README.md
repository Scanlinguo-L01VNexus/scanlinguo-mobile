# Scanlinguo NestJS API (v1.2.0)

Backend riêng cho dự án **Scanlinguo** theo yêu cầu: **Develop and Deploy 2 API collections**, nộp **link Swagger Docs có thể test API trực tiếp**.

## Các nhóm API

**Auth (v1.2.0)**: `POST /api/auth/register`, `POST /api/auth/login` trả về `accessToken` (JWT, hạn 30 ngày); `GET /api/auth/me`. Mật khẩu băm bằng bcrypt, tối thiểu 8 ký tự; email không phân biệt hoa thường. Đăng ký/đăng nhập giới hạn 10 lần/phút mỗi IP (HTTP 429).

**Collection 1: Categories**: `/api/categories` (POST, GET, GET /:id, PATCH /:id, DELETE /:id).

**Collection 2: Vocabulary**: `/api/vocabulary` (POST, GET, GET /:id, PATCH /:id, DELETE /:id). GET hỗ trợ query `categoryId`.

**Ảnh flashcard**: `PUT /api/vocabulary/:id/photo` với `{ "data": "<base64 hoặc data:image/jpeg;base64,...>" }` (JPEG/PNG/WebP, tối đa 500 KB sau khi giải mã, kiểm tra định dạng qua byte đầu file) và `GET /api/vocabulary/:id/photo`. Ảnh lưu ở collection `photos`, tách khỏi từ vựng; mỗi từ có trường `photoUpdatedAt` để app biết khi nào cần tải ảnh mới. Xóa từ thì xóa luôn ảnh.

**Đồng bộ việc xóa**: mỗi lần xóa từ, server ghi id vào collection `deletedWords`. `GET /api/vocabulary/deleted` (tùy chọn `?since=<ISO>`) trả danh sách đó để máy khác của cùng tài khoản xóa thẻ tương ứng, thay vì tưởng server mất dữ liệu và tải thẻ lên lại.

Categories và Vocabulary **cần đăng nhập** (header `Authorization: Bearer <accessToken>`) và chỉ trả, sửa, xóa dữ liệu của chính tài khoản đó. Bản ghi của tài khoản khác trả về 404.

**Monitoring** (ẩn danh, không cần đăng nhập): `POST /api/events` (app gửi lô sự kiện sử dụng, tên sự kiện nằm trong danh sách cho phép) và `GET /api/metrics?since=YYYY-MM-DD` (tỷ lệ hoàn thành tác vụ, tỷ lệ nhận diện thành công, thời gian tạo flashcard, số thiết bị quay lại, lỗi…).

Swagger: **`/docs`**. Kiểm tra server: `/api` (trường `storage` cho biết đang dùng `mongodb` hay `json-file`).

## Lưu trữ dữ liệu

| Khi nào | Lưu ở đâu |
|---|---|
| Có biến `MONGODB_URI` (production) | MongoDB (khuyến nghị MongoDB Atlas, gói M0 miễn phí). Collections: `users`, `categories`, `vocabulary`, `photos`, `deletedWords`, `events` |
| Không có `MONGODB_URI` (chạy thử trên máy, e2e test) | File JSON `DATA_DIR/store.json` (mặc định `./data`) |

> Trên Render gói free, ổ đĩa bị xóa mỗi lần server khởi động lại hoặc deploy. Nếu không đặt `MONGODB_URI`, mọi tài khoản và từ vựng sẽ mất. Production phải dùng MongoDB.

## Biến môi trường

| Biến | Bắt buộc | Ý nghĩa |
|---|---|---|
| `JWT_SECRET` | Có, khi `NODE_ENV=production` (server không khởi động nếu thiếu) | Khóa ký JWT. `render.yaml` để Render tự sinh |
| `MONGODB_URI` | Có, cho production | Chuỗi kết nối MongoDB Atlas |
| `MONGODB_DB` | Không | Tên database, mặc định `scanlinguo` |
| `JWT_EXPIRES_IN` | Không | Hạn token, mặc định `30d` |
| `DATA_DIR` | Không | Thư mục file JSON khi không dùng MongoDB |

Xem mẫu trong `.env.example`.

## Kiểm thử

```bash
npm test          # 23 e2e test (Jest + Supertest) với kho JSON tạm
npm run test:cov  # kèm báo cáo coverage (thư mục coverage/)
```

Chạy cùng bộ test với MongoDB thật (mỗi test dùng một database tạm, xóa sau khi xong):

```bash
docker run -d --name scanlinguo-mongo -p 27017:27017 mongo:7
TEST_MONGODB_URI=mongodb://localhost:27017 npm test
```

CI (`.github/workflows/backend-ci.yml`) chạy cả hai chế độ.

## Chạy trên máy

Cài **Node.js 20+** rồi chạy:

```bash
npm install
npm run start:dev
```

Mở http://localhost:3000/docs. Không đặt `MONGODB_URI` thì dữ liệu lưu ở `data/store.json`.

## Cách kiểm thử bằng Swagger

1. Chạy `POST /api/auth/register` với JSON:
   ```json
   { "email": "ban@example.com", "password": "matkhau123", "name": "Tên của bạn" }
   ```
   (đã có tài khoản thì dùng `POST /api/auth/login`).
2. Sao chép `accessToken` trong response, bấm nút **Authorize** ở đầu trang, dán token rồi bấm **Authorize**.
3. Chạy `POST /api/categories`:
   ```json
   { "name": "Household objects", "description": "Đồ vật trong gia đình" }
   ```
4. Sao chép `id` UUID trong response, chạy `POST /api/vocabulary` với `categoryId` vừa tạo:
   ```json
   { "word": "chair", "meaning": "cái ghế", "example": "This is a chair.", "categoryId": "UUID_VUA_TAO" }
   ```
5. Dùng `GET /api/categories` và `GET /api/vocabulary` để xem dữ liệu. Thử `PATCH`, `DELETE` nếu muốn.

> Không có token: 401. Email đã đăng ký: 409. Xóa category đang có vocabulary: 409. Nhập sai dữ liệu: 400. Id không tìm thấy (hoặc thuộc tài khoản khác): 404.

## Deploy lên Render + MongoDB Atlas

**Bước 1: tạo database MongoDB Atlas (miễn phí)**

1. Đăng ký tại https://www.mongodb.com/cloud/atlas, tạo cluster gói **M0 (Free)**.
2. **Database Access** → Add New Database User: đặt username/password (dùng mật khẩu chỉ gồm chữ và số để khỏi phải mã hóa ký tự đặc biệt trong URI).
3. **Network Access** → Add IP Address → `0.0.0.0/0` (Render free không có IP cố định).
4. **Connect → Drivers** → sao chép chuỗi dạng `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority`, thay `<password>`.

**Bước 2: Render**

1. https://dashboard.render.com/ → **New → Blueprint**, chọn repository (dùng `render.yaml` ở thư mục gốc). Hoặc **New → Web Service** với Root Directory `backend`, Build command `npm install --include=dev && npm run build`, Start command `npm run start:prod`.
2. Trong **Environment** của service:
   - `MONGODB_URI` = chuỗi kết nối ở bước 1.
   - `JWT_SECRET`: Blueprint tự sinh. Nếu tạo Web Service thủ công, tự đặt một chuỗi ngẫu nhiên dài (ví dụ kết quả của `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`).
   - `NODE_ENV` = `production`.
3. Deploy xong, mở `https://TEN-SERVICE.onrender.com/api`: phải thấy `"storage":"mongodb"`. Mở `/docs` và thử theo các bước ở trên.

> Không đổi `JWT_SECRET` sau khi đã có người dùng: mọi phiên đăng nhập cũ sẽ hết hiệu lực (app tự đăng xuất, dữ liệu trên máy vẫn còn).

## Cấu trúc

```
src/
  main.ts                    # Swagger (Bearer auth) + ValidationPipe + CORS
  app.module.ts              # Module tổng + health API + giới hạn tần suất
  database/                  # DataStore: MongoDataStore (MONGODB_URI) hoặc JsonDataStore
  auth/                      # Đăng ký, đăng nhập, JWT guard, @CurrentUser
  categories/                # Controller, Service, DTO, Module
  vocabulary/                # Controller, Service, DTO, Module
  events/                    # Sự kiện ẩn danh + metrics
```

## Nộp bài

Nộp **link Swagger đã deploy**, định dạng `https://.../docs`. Link `localhost` và link repository GitHub không thay thế được URL Swagger công khai.
