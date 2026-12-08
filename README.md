# Thiệp cưới online

Trang tĩnh (HTML/CSS/JS thuần), chạy trên GitHub Pages. Không cần build.

## Thay thông tin của bạn

1. Sửa [js/config.js](js/config.js): tên, bố mẹ, ngày giờ, địa chỉ, số tài khoản.
2. Bỏ ảnh thật vào `assets/photos/` rồi đổi đường dẫn `photo`, `album`, `qr` trong config.
3. Muốn dùng nhạc riêng: thêm file mp3 và điền `music`.
4. Commit và push, GitHub Pages tự cập nhật sau khoảng 1 phút.

Nhạc nền đang phát từ `cdn.chungdoi.com`; nếu link đó ngừng hoạt động, thêm file mp3 của bạn và sửa `music`.

Lưu ý: repo và trang là **công khai**, ai có link đều xem được ảnh, địa chỉ và số tài khoản.

## Trang quản lý khách mời

Địa chỉ: `/quan-ly/`. Thêm khách, copy link hoặc lời mời, xem ai đã được gửi và ai đã trả lời.
Vào bằng link ở tab **quan ly** trong bảng tính (đừng gửi link đó cho ai).

Khách phải xác nhận tham dự mới mở được thiệp. Nút **Xem thiệp** trong trang quản lý bỏ qua bước này, chỉ trên máy đã đăng nhập quản lý.

## Sửa Apps Script

Sau khi dán mã mới: **Triển khai → Quản lý bản triển khai → sửa → Phiên bản mới**, để giữ nguyên link `/exec`.

## Lưu xác nhận tham dự và lời chúc

GitHub Pages không lưu được dữ liệu. Làm theo hướng dẫn đầu file
[apps-script/Code.gs](apps-script/Code.gs) rồi điền `endpoint` trong config.
Khi chưa cấu hình, dữ liệu chỉ nằm trên máy người xem.

## Chạy thử trên máy

```
python -m http.server 8080
```
