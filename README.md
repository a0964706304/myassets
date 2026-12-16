# MyAssets PWA

Ứng dụng web cài lên màn hình chính iPhone, quản lý tài sản cá nhân VND/JPY, không cần máy Mac để sử dụng.

## Có gì trong bản này
- Thêm, sửa, xóa khoản tài sản.
- Nhóm Ngân hàng, Đầu tư, Hưu trí.
- Tiền gốc VND hoặc JPY.
- Tổng tài sản quy đổi về VND.
- Cập nhật tỷ giá JPY/VND: giữ nguyên số dư JPY, tính lại tổng tài sản và lưu lịch sử tỷ giá.
- Lưu localStorage trên trình duyệt, service worker cache giao diện để dùng offline sau lần tải đầu.
- Xuất bản sao lưu JSON.

## Cách đưa lên iPhone (không cần Mac)
PWA cần được mở từ một địa chỉ HTTPS để iPhone cho phép cài và chạy service worker. Bạn có thể dùng GitHub Pages miễn phí:

1. Tạo/đăng nhập tài khoản GitHub trên iPhone.
2. Tạo repository mới, ví dụ `myassets`.
3. Tải lên toàn bộ nội dung thư mục này (giữ nguyên thư mục `icons`).
4. Trong repository, vào Settings → Pages.
5. Ở Build and deployment, chọn Deploy from a branch; Branch `main`, folder `/ (root)`, rồi Save.
6. Chờ GitHub Pages xuất bản trang. Địa chỉ thường có dạng `https://TEN-TAI-KHOAN.github.io/myassets/`.
7. Mở địa chỉ đó bằng Safari trên iPhone → nút Share → Add to Home Screen → bật Open as Web App nếu thấy → Add.
8. Mở MyAssets từ biểu tượng mới. Mở online lần đầu để tải cache, sau đó có thể dùng offline.

## Lưu ý dữ liệu
- Dữ liệu lưu trong localStorage của Safari/PWA trên chính thiết bị và trình duyệt đó; không tự đồng bộ giữa thiết bị.
- Không xóa dữ liệu website hoặc gỡ ứng dụng web nếu chưa xuất bản sao lưu JSON.
- Xuất JSON bằng nút ở cuối trang. Bản này chưa có chức năng nhập/khôi phục JSON trực tiếp.
- Tỷ giá mặc định ban đầu là 170 VND/JPY; hãy cập nhật theo tỷ giá bạn muốn dùng.
- Ứng dụng không tự truy cập ngân hàng và không tự lấy tỷ giá từ Internet.
