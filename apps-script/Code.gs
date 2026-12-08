/**
 * Lưu xác nhận tham dự, lời chúc và danh sách khách mời vào Google Sheet.
 * Tạo Google Sheet mới -> Tiện ích mở rộng -> Apps Script -> dán file này ->
 * Triển khai -> Ứng dụng web (Thực thi: Tôi, Ai có quyền truy cập: Bất kỳ ai)
 * -> copy link /exec vào `endpoint` trong js/config.js.
 *
 * Link vào trang quản lý được tạo tự động ở tab "quan ly" của bảng tính.
 */
const SITE = "https://dat-pi.github.io/tiendat-diemhang/";

function sheet_(name, header) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    if (header) sh.appendRow(header);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Chặn khách chèn công thức vào bảng tính
function clean_(value, max) {
  const s = String(value || "").slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

// Mã quản lý tạo ngẫu nhiên, chỉ người mở được bảng tính mới thấy
function adminKey_() {
  const props = PropertiesService.getScriptProperties();
  let key = props.getProperty("ADMIN_KEY");
  if (!key) {
    key = Utilities.getUuid().replace(/-/g, "");
    props.setProperty("ADMIN_KEY", key);
    sheet_("quan ly").getRange(1, 1, 3, 2).setValues([
      ["Link quản lý khách mời", SITE + "quan-ly/#key=" + key],
      ["Mã quản lý", key],
      ["Lưu ý", "Không gửi link và mã này cho khách"],
    ]);
  }
  return key;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.type === "admin") return json_(admin_(d));
    if (!d.name || (d.type !== "wish" && d.type !== "rsvp")) return json_({ ok: false });
    sheet_("data").appendRow([new Date(), d.type, clean_(d.name, 60), clean_(d.message, 500), clean_(d.attend, 3), clean_(d.guest, 12)]);
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function admin_(d) {
  if (d.key !== adminKey_()) return { ok: false, error: "key" };
  const sh = sheet_("guests", ["id", "name", "sent", "sentAt", "created", "note"]);

  if (d.action === "add") {
    const rows = (d.names || [])
      .map((n) => String(n).trim())
      .filter(Boolean)
      .slice(0, 300)
      .map((n) => ["g" + Utilities.getUuid().slice(0, 8), clean_(n, 60), false, "", new Date()]);
    if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, 5).setValues(rows);
  } else if (d.action === "sent" || d.action === "remove" || d.action === "note") {
    const row = sh.getDataRange().getValues().map((r) => r[0]).indexOf(d.id) + 1;
    if (row > 1) {
      if (d.action === "remove") sh.deleteRow(row);
      else if (d.action === "note") sh.getRange(row, 6, 1, 1).setValues([[clean_(d.note, 200)]]);
      else sh.getRange(row, 3, 1, 2).setValues([[!!d.sent, d.sent ? new Date() : ""]]);
    }
  }

  const guests = sh.getDataRange().getValues().slice(1)
    .filter((r) => r[0])
    .map((r) => ({ id: String(r[0]), name: String(r[1]), sent: r[2] === true, note: String(r[5] || "") }));
  const responses = sheet_("data").getDataRange().getValues()
    .filter((r) => r[1] === "rsvp" || r[1] === "wish")
    .map((r) => ({
      type: r[1], name: String(r[2]), message: String(r[3] || ""), attend: String(r[4] || ""), guest: String(r[5] || ""),
    }));
  return { ok: true, guests: guests, responses: responses };
}

// Công khai: chỉ trả về lời chúc, không có danh sách khách
function doGet() {
  const wishes = sheet_("data").getDataRange().getValues()
    .filter((r) => r[1] === "wish")
    .slice(-100)
    .reverse()
    .map((r) => ({ name: String(r[2]), message: String(r[3]) }));
  return json_({ wishes: wishes });
}
