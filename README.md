# Project giao nhiệm vụ cho team FPT 
- Kỳ ni apt sẽ giao nhiệm vụ cho anh em làm support việc học. Anh em chỉ cần push đáp án lên. AI sẽ tự check và gửi mail response cho anh em nhé

### Members

| STT | Họ và tên              | Email                          |
|-----|------------------------|--------------------------------|
| 1   | **Nguyễn Khắc Anh**    | khacanh19803535@gmail.com      |
| 2   | **Tống Thị Như Quỳnh** | quynhfe99@gmail.com            |
| 3   | **Hoàng Gia Bảo**      | ...                            |
| 4   | **Nguyễn Văn Nam**     | de180028nguyenvannam@gmail.com |

### Usage
Để chạy server của từng thành viên, sử dụng các lệnh sau:

1. Chạy server của apt (Port 3001)
```sh
npm run apt
```

2. Chạy server của hgb (Port 3002)
```sh
npm run hgb
```

3. Chạy server của nvn (Port 3003)
```sh
npm run nvn
```

4. Chạy server của ttnq (Port 3004)
```sh
npm run ttnq
```

**Lưu ý:**
- Server sử dụng nodemon nên sẽ tự động reload khi code thay đổi
- Mỗi server chạy trên port riêng để tránh xung đột
- Code bài tập của mỗi người nằm trong file `index.js` của folder tương ứng

### Cấu hình Environment Variables

Tạo file `.env` trong root directory (copy từ `.env.example`):

```bash
cp .env.example .env
```

Sau đó chỉnh sửa file `.env` với các API keys của bạn:

```env
GEMINI_API_KEY=your_gemini_api_key_here
TELEGRAM_BOT_TOKEN=your_telegram_bot_token_here
TELEGRAM_CHAT_ID=your_telegram_chat_id_here
```

**Lưu ý:** File `.env` đã được ignore trong `.gitignore` để bảo mật API keys.

### Kiểm tra bài tập

Để kiểm tra bài tập của từng thành viên:

1. Kiểm tra tất cả members:
```sh
npm run check
```

2. Kiểm tra chỉ một member cụ thể:
```sh
npm run check:apt    # Chỉ check apt
npm run check:hgb    # Chỉ check hgb
npm run check:nvn    # Chỉ check nvn
npm run check:ttnq   # Chỉ check ttnq
```

3. Hoặc sử dụng environment variable:
```sh
CHECK_MEMBER=apt npm run check      # Chỉ check apt
CHECK_MEMBER=apt,hgb npm run check  # Check apt và hgb
```


### Offer
- Mỗi người sử dụng 1 nhánh riêng cho mình để push 
- Không push lên folder của người khác
- Code bằng Js không dùng Ts
- Đã có node_modules ở ngoài rồi nên không cần npm init ở trong các folder nữa
- Tạo folder từng bài trong `/sol` rồi cap màn hình kết quả của từng task vào(hãy xem ví dụ trong `/apt/sol`)

--------------------------
### Documents

- NodeJs: https://www.w3schools.com/nodejs/default.asp
- Mongodb: https://www.w3schools.com/mongodb/index.php

---
- Bàn giao lead cho **TỐNG THỊ NHƯ QUỲNH**
- Contact hợp tác với team: `anhnk3233@gmail.com`