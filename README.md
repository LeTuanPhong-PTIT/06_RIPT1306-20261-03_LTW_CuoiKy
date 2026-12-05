# OnlineExam — Hệ thống Thi Trắc Nghiệm Trực Tuyến

Ứng dụng web thi trắc nghiệm trực tuyến Full-Stack hỗ trợ 3 vai trò (**Thí sinh**, **Giảng viên**, **Admin**), đáp ứng đầy đủ các tính năng quản lý ngân hàng câu hỏi, nhập đề từ Excel/CSV, phòng thi tập trung (Focus Mode) chống mất bài khi F5, cảnh báo rời tab, chấm điểm tại server và thống kê phổ điểm.

---

## 1. Liên kết triển khai & Demo

- **Frontend (Vercel):** `https://online-exam-gules.vercel.app/`
- **Backend API (Render):** `https://zero6-ript1306-20261-03-ltw-cuoiky.onrender.com/api/health`

> **Lưu ý:** Backend sử dụng gói Render Free nên có thể mất khoảng 30–50 giây để khởi động lại ở lần truy cập đầu tiên sau 15 phút không có yêu cầu.

---

## 2. Tài khoản Demo (trên bản Deploy)

| Vai trò | Email | Mật khẩu | Ghi chú |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `123456` | Quản lý tài khoản & môn học |
| **Giảng viên** | `[email GV]` | `123456` | Quản lý ngân hàng câu hỏi, đề thi & phổ điểm |
| **Thí sinh** | `[email SV]` | `123456` | Sảnh thi, làm bài & xem lịch sử |

- **Mã đề Riêng tư mẫu (dùng để test nhập mã tại Sảnh thi):** `[mã đề riêng tư]`

---

## 3. Công nghệ sử dụng

- **Frontend (`client/`):** React 18 (Vite), React Router v6, Redux Toolkit, Context API, Axios, Lucide React, SheetJS (`xlsx`).
- **Backend (`server/`):** Node.js, Express, MongoDB (Mongoose), JWT (`jsonwebtoken`), `bcryptjs`, Multer, `xlsx`.
- **Triển khai:** MongoDB Atlas, Render (Backend), Vercel (Frontend).

---

## 4. Hướng dẫn cài đặt và chạy Local

### Yêu cầu môi trường
- Node.js phiên bản `>= 18`
- MongoDB cài đặt trên máy (`mongodb://127.0.0.1:27017`) hoặc chuỗi kết nối **MongoDB Atlas**

### Bước 1: Clone dự án
```bash
git clone https://github.com/LeTuanPhong-PTIT/06_RIPT1306-20261-03_LTW_CuoiKy
cd 06_RIPT1306-20261-03_LTW_CuoiKy
```

### Bước 2: Cài đặt và chạy Backend (`server/`)
```bash
cd server
npm install
copy .env.example .env      # Trên macOS/Linux dùng: cp .env.example .env
```

Mở file `server/.env` vừa tạo và điền thông số môi trường:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/online_exam_db
JWT_SECRET=1234
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```
*(Nếu dùng MongoDB Atlas, thay `MONGO_URI` bằng chuỗi `mongodb+srv://...` của bạn.)*

**Chạy script seed để khởi tạo tài khoản Admin mặc định:**
```bash
npm run seed
```
Script `server/src/seed.js` sẽ kiểm tra và tạo duy nhất 1 tài khoản **Admin** đầu tiên vào MongoDB (không tạo trùng nếu đã tồn tại):
- **Email:** `admin@example.com`
- **Mật khẩu:** `123456`

*(Có thể tùy chỉnh qua biến `SEED_ADMIN_EMAIL` và `SEED_ADMIN_PASSWORD` trong `server/.env` nếu muốn.)*

**Khởi động server Backend:**
```bash
npm run dev
```
Backend sẽ chạy tại `http://localhost:5000` (kiểm tra nhanh tại `http://localhost:5000/api/health`).

### Bước 3: Cài đặt và chạy Frontend (`client/`)
Mở một cửa sổ Terminal mới:
```bash
cd client
npm install
copy .env.example .env      # Trên macOS/Linux dùng: cp .env.example .env
npm run dev
```
File `client/.env` mặc định trỏ tới `VITE_API_URL=http://localhost:5000/api`. Mở trình duyệt tại `http://localhost:5173`.

---

## 5. Luồng thao tác nhanh khi chạy mới trên Local

Do `npm run seed` chỉ khởi tạo tài khoản **Admin** để đảm bảo cơ sở dữ liệu sạch, bạn có thể tạo nhanh đủ 3 vai trò để trải nghiệm toàn bộ hệ thống theo 4 bước sau:

1. **Admin:** Đăng nhập bằng `admin@example.com` / `123456` → vào mục **Tài khoản** để tạo tài khoản **Giảng viên** (mật khẩu mặc định khi tạo là `123456`) → vào mục **Môn học** để tạo môn mới và phân công cho giảng viên đó.
2. **Giảng viên:** Đăng nhập bằng tài khoản Giảng viên vừa tạo → vào **Ngân hàng** chọn môn học để thêm câu hỏi hoặc bấm **Nhập Excel / CSV** → vào **Đề thi** để tạo đề mới (hệ thống tự sinh mã đề cố định).
3. **Thí sinh:** Bấm **Đăng ký tài khoản mới** ngay tại màn hình đăng nhập (hoặc dùng tài khoản Thí sinh do Admin tạo) → vào **Sảnh thi** chọn đề Công khai hoặc nhập mã đề Riêng tư để làm bài.
4. **Thống kê:** Quay lại tài khoản **Giảng viên** → mở chi tiết đề thi → chuyển sang tab **Kết quả** để xem KPI, biểu đồ phổ điểm, bảng điểm phân trang và xuất CSV.

---

## 6. Cấu trúc thư mục

```text
├── client/                  # Giao diện React (Vite)
│   └── src/
│       ├── components/      # UI dùng chung, Layout, Bank, Exam
│       ├── context/         # AuthContext, ThemeContext (Sáng/Tối + 5 màu nhấn)
│       ├── hooks/           # useDebounce, useExamTimer, useTabVisibility, useLocalStorage
│       ├── pages/           # Các trang theo 3 vai trò + Focus Mode + 404
│       ├── services/        # apiClient, userService, bankService, examService
│       ├── store/           # Redux Toolkit (store, examSessionSlice)
│       ├── styles/          # variables.css, global.css, components.css
│       └── utils/           # questionFileParser.js
└── server/                  # RESTful API (Node.js + Express + MongoDB)
    └── src/
        ├── config/          # Kết nối MongoDB (db.js)
        ├── controllers/     # Logic Auth, User, Subject, Question, Exam, Submission
        ├── middleware/      # Xác thực JWT, phân quyền role & xử lý lỗi
        ├── models/          # 5 Mongoose Models (User, Subject, Question, Exam, Submission)
        ├── routes/          # Định tuyến REST API
        ├── utils/           # Sinh mã đề, trộn câu/đáp án, so khớp đáp án
        ├── seed.js          # Khởi tạo tài khoản Admin mặc định
        └── server.js        # Điểm khởi chạy Express Server
```

---

## 7. Phân công thành viên

| Thành viên | Họ và tên | Mã SV | Phân hệ phụ trách | Nhánh |
| :--- | :--- | :--- | :--- | :---: |
| **TV1** | `Lê Tuấn Phong` | `B25DCCC169` | Xác thực JWT, Layout/Theme/5 màu nhấn & Quản trị Admin (Tài khoản, Môn học) | `develop` |
| **TV2** | `Đỗ Đức Kiên` | `B25DCCC121` | Ngân hàng câu hỏi 2 tầng, `useDebounce` & Nhập câu hỏi từ Excel/CSV | `doduckien` |
| **TV3** | `Trần Đăng` | `B25DCCC283` | Quản lý Đề thi (mã cố định, 3 nguồn câu) & Thống kê Phổ điểm (Aggregation) | `dang` |
| **TV4** | `Trần Văn Tuyên` | `B25DCCC241` | Sảnh thi, Phòng thi Focus Mode (Redux, Đồng hồ F5, Rời tab) & Chấm điểm Server | `tv4` |