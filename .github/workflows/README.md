# 🔍 Auto Check Exercises - GitHub Actions

Hệ thống tự động kiểm tra bài tập khi push code hoặc tạo Pull Request.

## 🎯 Chức năng

- ✅ Tự động quét tất cả bài tập trong `_exe/`
- ✅ Tự động phát hiện code của các member (apt, hgb, nvn, ttnq)
- ✅ Đọc yêu cầu từ README.md trong mỗi bài tập
- ✅ Kiểm tra code tĩnh (static check)
- ✅ Test thực tế bằng cách start server và test endpoints (dynamic test)
- ✅ Báo cáo kết quả Pass ❌ / Fail ✅ rõ ràng

## 📋 Cách hoạt động

### 1. Trigger
- Khi push code lên branch `main` hoặc `master`
- Khi tạo Pull Request vào `main` hoặc `master`
- Chỉ chạy khi có thay đổi trong: `_exe/`, `apt/`, `hgb/`, `nvn/`, `ttnq/`, hoặc `scripts/`

### 2. Check Process
1. Quét folder `_exe/` để tìm các bài tập
2. Với mỗi bài tập:
   - Đọc `README.md` để parse yêu cầu (endpoints, methods, response types)
   - Với mỗi member:
     - Đọc code files (bao gồm cả imports)
     - Check tĩnh: xem code có implement đúng endpoints không
     - Test động: start server và test endpoints thực tế
     - Báo cáo kết quả

### 3. Results
- Kết quả được lưu trong `test-results.json`
- Với Pull Request, comment tự động được tạo/cập nhật với kết quả
- Job sẽ fail nếu có bài test thất bại

## 🚀 Sử dụng

### Chạy check local
```bash
npm run check
```

### Format kết quả
```
✅ apt - 11_1_initial: PASSED
   ✓ GET /home
   ✓ POST /login
   ✓ Test GET /home [200]
   ✓ Test POST /login [200]

❌ hgb - 11_1_initial: FAILED
   ✓ GET /home
   ✗ POST /login
   ✓ Test GET /home [200]
   ✗ Test POST /login [404]
```

## 🆕 Tính năng mới

### 1. ✅ Test Case Tự Động
- Tự động parse README.md để tạo test cases chi tiết
- Test cases bao gồm: expected status code, content type, response type
- Hỗ trợ nhiều test cases cho cùng một endpoint (POST với các payload khác nhau)

### 2. 🤖 AI Chấm Bài (Miễn phí)
- Sử dụng Google Gemini AI để chấm bài và nhận xét
- Đánh giá: điểm số (0-100), điểm mạnh, điểm yếu, gợi ý cải thiện
- **Hoàn toàn miễn phí** - không cần thẻ tín dụng
- Cần cấu hình `GEMINI_API_KEY` (xem `ENV_SETUP.md`)

### 3. 📱 Telegram Bot Integration
- Tự động gửi kết quả kiểm tra qua Telegram
- Bao gồm kết quả test và AI evaluation
- Cần cấu hình `TELEGRAM_BOT_TOKEN` và `TELEGRAM_CHAT_ID` (xem `ENV_SETUP.md`)

## 📝 Lưu ý

- Script bỏ qua folder `sol/` (chỉ chứa ảnh)
- Code chính được check là `index.js` và các file được import
- Server được start trên port riêng cho mỗi member (apt: 3001, hgb: 3002, nvn: 3003, ttnq: 3004)
- Nếu server không start được, script vẫn báo kết quả static check
- AI và Telegram là optional - nếu không cấu hình, script vẫn chạy bình thường

## 🔧 Cấu hình

Xem file `ENV_SETUP.md` để biết cách cấu hình AI và Telegram bot.

