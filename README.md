# ZodiPet

Con giáp của bạn sống trên màn hình Windows và macOS, bản Tết Đinh Mùi 2027. Chọn một trong 12 con
ở lần mở đầu tiên, đổi lại bằng mục "Đổi con giáp". Tauri 2 (Rust) + Canvas.

## Chạy

    npm install
    npm run tauri dev

## Đóng gói

    # macOS, chip Apple và Intel
    CI=true npm run tauri build -- --target universal-apple-darwin --bundles app,dmg

    # Windows, đóng gói từ máy Mac (cần: brew install mingw-w64 makensis)
    LC_ALL=en_US.UTF-8 npm run tauri build -- --target x86_64-pc-windows-gnu --bundles nsis

`.github/workflows/build.yml` đóng gói cả hai hệ trên GitHub Actions (chạy tay).

Tệp cài để gửi người dùng nằm trong `release/`.

## Cấu trúc

- `src/goat.js`: con vật, gồm hình vẽ 12 con, cảm xúc, hoạt động, câu nói, bảng chọn.
- `src/animals.js`: tên, tiếng kêu, món ăn, câu nói riêng của từng con giáp.
- `src/tricks.js`: trò riêng của 12 con và các trò chung thả diều, che ô, ước sao băng.
- `src/homes.js`: nhà riêng của 12 con.
- `src/main.ts`: nối con vật với phần gốc.
- `src-tauri/src/main.rs`: cửa sổ trong suốt, menu khay, phím tắt, vòng đọc chuột.
- `src-tauri/src/macos.rs`, `windows.rs`: phần riêng của từng hệ.
- `prototype/index.html`: bản thử trên trình duyệt.

App tự bật "Khởi động cùng máy" ở lần chạy đầu tiên của bản đóng gói, sau đó giữ theo lựa chọn
của người dùng trong menu khay. Bản dev không tự bật.

App chỉ đọc vị trí và nút chuột, cùng vị trí của cửa sổ đang ở trên cùng. Không đọc tiêu đề
hay nội dung cửa sổ, không gửi gì ra mạng.

## Bản quyền

© 2026 Aogie Program. Giữ mọi quyền. Được tải và dùng miễn phí cho cá nhân; không được sao chép,
sửa, đăng lại hay bán khi chưa có sự đồng ý bằng văn bản. Xem `LICENSE`.
