/* ==========================================================================
   SỬA THÔNG TIN THIỆP Ở FILE NÀY. Không cần đụng vào file khác.
   ========================================================================== */
window.WEDDING = {
  groom: { short: "Tiến Đạt", full: "Nguyễn Tiến Đạt", rank: "Út Nam", photo: "assets/photos/groom.jpg", preview: "assets/photos/groom-full.jpg" },
  bride: { short: "Diễm Hằng", full: "Nguyễn Diễm Hằng", rank: "Út Nữ", photo: "assets/photos/bride.jpg", preview: "assets/photos/bride-full.jpg" },

  groomFamily: { father: "Ông Nguyễn Tiến Sỹ", mother: "Bà Đinh Thị Thảo", address: "Xóm 4 - Thôn Lương - Đại Đồng - Bắc Ninh" },
  brideFamily: { father: "Ông Nguyễn Đăng Xuất", mother: "Bà Phương Thị Liên", address: "Bình Ngô - Mão Điền - Bắc Ninh" },

  announce: "Trân trọng báo tin\nlễ đính hôn của con chúng tôi",

  // Ngày giờ viết dạng NĂM-THÁNG-NGÀYTgiờ:phút+07:00. Ngày âm lịch tự điền tay.
  party: {
    time: "2026-12-11T17:30:00+07:00",
    lunar: "Tức ngày 3 tháng 11 năm Bính Ngọ",
    title: "Thông tin tiệc cưới tại\ntư gia nhà trai",
  },
  ceremony: {
    time: "2026-12-12T08:00:00+07:00",
    lunar: "Tức ngày 4 tháng 11 năm Bính Ngọ",
    title: "Lễ thành hôn được cử hành tại tư gia nhà trai",
    lead: "Lễ đính hôn sẽ diễn ra vào lúc:",
    calendarTitle: "Lễ đính hôn Nguyễn Tiến Đạt & Nguyễn Diễm Hằng",
  },

  venue: {
    title: "Tiệc cưới sẽ tổ chức tại gia đình nhà trai",
    address: "Xóm 4 - Thôn Lương - Đại Đồng - Bắc Ninh",
    mapEmbed: "https://maps.google.com/maps?q=C%C3%B4ng+ty+Bao+B%C3%AC+%C4%90%E1%BA%A1i+Ngh%C4%A9a&ll=21.084412,106.0074645&hl=vi&z=16&output=embed",
    directions:
      "https://www.google.com/maps/dir/?api=1&destination=C%C3%B4ng%20ty%20Bao%20B%C3%AC%20%C4%90%E1%BA%A1i%20Ngh%C4%A9a&destination_place_id=ChIJPaeKqHinNTER-IPTO8m-mU4",
  },

  // Ảnh album theo đúng thứ tự hiển thị
  album: Array.from({ length: 28 }, (_, i) => `assets/photos/album-${String(i + 1).padStart(2, "0")}.jpg`),

  gifts: [
    { role: "Chú Rể", name: "NGUYEN TIEN DAT", bank: "MBBank", account: "0866933201", qr: "assets/photos/qr.png" },
  ],

  // Bài nhạc phát từ máy chủ chungdoi.com. Muốn chủ động hơn: thêm file "assets/music.mp3" rồi đổi đường dẫn.
  // Nếu không tải được, thiệp tự phát giai điệu hộp nhạc.
  music: "https://cdn.chungdoi.com/music/le-duong.mp3",

  // Link Web App của Google Apps Script để lưu xác nhận tham dự + lời chúc (xem README).
  // Để trống: dữ liệu chỉ lưu trên máy người xem.
  endpoint: "https://script.google.com/macros/s/AKfycby9pmWq0VNAjbvlS7_KoIXctH7HrX6cOWMzma0F4jjcD-LcI_qxIpGePzO0SdJLXywOQg/exec",

  // Lời mời copy từ trang quản lý. {name} và {link} được thay tự động
  inviteMessage: "Trân trọng kính mời {name} đến chung vui cùng Tiến Đạt & Diễm Hằng. Thiệp mời: {link}",

  thanks: "Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!",
};
