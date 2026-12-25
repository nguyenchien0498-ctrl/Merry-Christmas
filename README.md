# Winter Wishes — Thiệp Noel 3D

Một trang thiệp Giáng Sinh tương tác, thiết kế tối màu sang trọng với ánh vàng dịu, cây thông 3D, tuyết rơi, hạt sáng và hiệu ứng chuyển động theo chuột/điện thoại.

## Chạy thử
- Tải toàn bộ thư mục về máy.
- Mở `index.html` bằng trình duyệt hoặc dùng VS Code Live Server.
- Cần kết nối Internet để tải Three.js và font chữ từ CDN/Google Fonts.

## Đưa lên GitHub Pages
1. Tạo repository mới trên GitHub.
2. Upload `index.html`, `style.css`, `app.js`.
3. Vào **Settings → Pages**.
4. Ở **Build and deployment**, chọn **Deploy from a branch**.
5. Chọn branch `main`, folder `/ (root)`, rồi Save.
6. Đợi GitHub tạo đường dẫn trang web.

## Tùy chỉnh lời chúc
Mở `index.html`, tìm đoạn có `id="wishMessage"` rồi thay nội dung trong đó.

## Ghi chú
- Âm thanh chỉ phát sau khi người xem bấm nút, tránh tự động phát gây khó chịu.
- Hiệu ứng 3D dùng WebGL/Three.js; trên thiết bị yếu có thể giảm số hạt tuyết trong `app.js`.
- Dự án ưu tiên hiệu ứng mượt, màu dịu và bố cục responsive thay vì tăng số dòng code không cần thiết.
