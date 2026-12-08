/**
 * Lưu xác nhận tham dự + lời chúc vào Google Sheet.
 * Tạo Google Sheet mới -> Tiện ích mở rộng -> Apps Script -> dán file này ->
 * Triển khai -> Ứng dụng web (Thực thi: Tôi, Ai có quyền truy cập: Mọi người)
 * -> copy link /exec vào `endpoint` trong js/config.js.
 */
function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName("data") || ss.insertSheet("data");
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Chặn khách chèn công thức vào bảng tính
function clean_(value, max) {
  const s = String(value || "").slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (!d.name || (d.type !== "wish" && d.type !== "rsvp")) return json_({ ok: false });
  sheet_().appendRow([new Date(), d.type, clean_(d.name, 60), clean_(d.message, 500), clean_(d.attend, 3)]);
  return json_({ ok: true });
}

// Chỉ trả về lời chúc; danh sách tham dự không công khai
function doGet() {
  const wishes = sheet_().getDataRange().getValues()
    .filter((r) => r[1] === "wish")
    .slice(-100)
    .reverse()
    .map((r) => ({ name: String(r[2]), message: String(r[3]) }));
  return json_({ wishes: wishes });
}
