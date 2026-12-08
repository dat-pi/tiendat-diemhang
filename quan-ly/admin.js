(() => {
  const C = window.WEDDING;
  const $ = (s, el = document) => el.querySelector(s);
  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };
  const SITE = new URL("../", location.href).href.split(/[?#]/)[0];
  const KEY = "thiep-admin-key";

  // Link quản lý có dạng #key=...: nhớ mã rồi xoá khỏi thanh địa chỉ
  const fromLink = new URLSearchParams(location.hash.slice(1)).get("key");
  if (fromLink) {
    localStorage.setItem(KEY, fromLink);
    history.replaceState(null, "", location.pathname);
  }

  let guests = [], responses = [], seq = 0;

  let toastTimer;
  const toast = (msg) => {
    $("#toast").textContent = msg;
    $("#toast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 3000);
  };

  const showLogin = () => {
    $("#login").hidden = false;
    $("#app").hidden = true;
  };

  // Mọi thao tác đều trả về danh sách mới nhất
  const call = async (action, extra = {}) => {
    const key = localStorage.getItem(KEY);
    if (!key) return showLogin();
    const mine = ++seq;
    try {
      const res = await fetch(C.endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({ type: "admin", key, action, ...extra }),
      });
      const data = await res.json();
      if (data.error === "key") {
        localStorage.removeItem(KEY);
        toast("Mã quản lý không đúng");
        return showLogin();
      }
      if (!data.ok) throw new Error("not ok");
      if (mine !== seq) return true; // đã có thao tác mới hơn
      ({ guests, responses } = data);
      $("#login").hidden = true;
      $("#app").hidden = false;
      render();
      return true;
    } catch {
      toast("Không kết nối được, bạn thử lại nhé");
      return false;
    }
  };

  const same = (a, b) => a.trim().toLocaleLowerCase("vi") === b.trim().toLocaleLowerCase("vi");
  const belongs = (r, g) => (r.guest ? r.guest === g.id : same(r.name, g.name));
  // Câu trả lời mới nhất của khách
  const answer = (g) => responses.filter((r) => r.type === "rsvp" && belongs(r, g)).pop()?.attend || "wait";

  const link = (g) => `${SITE}?to=${encodeURIComponent(g.name)}&g=${g.id}`;
  const copy = async (text, ok) => {
    try {
      await navigator.clipboard.writeText(text);
      toast(ok);
      return true;
    } catch {
      prompt("Trình duyệt không cho copy tự động, bạn copy ở đây:", text);
      return true;
    }
  };

  const setSent = (g, sent) => {
    g.sent = sent;
    render();
    call("sent", { id: g.id, sent });
  };

  const LABEL = { yes: "Sẽ đến", no: "Không đến", wait: "Chưa trả lời" };
  const button = (text, onclick, className = "") => el("button", { type: "button", textContent: text, onclick, className });

  // Ghi chú chỉ hiện ở trang quản lý, dùng để phân biệt khách trùng tên
  const editNote = (g) => {
    const note = prompt(`Ghi chú cho "${g.name}" (khách không thấy):`, g.note || "");
    if (note === null) return;
    g.note = note.trim().slice(0, 200);
    render();
    call("note", { id: g.id, note: g.note });
  };

  const row = (g) => {
    const a = answer(g);
    const twin = guests.some((x) => x.id !== g.id && same(x.name, g.name));
    const share = async (text, ok) => { if (await copy(text, ok)) setSent(g, true); };
    return el("li", {},
      el("div", { className: "who" },
        el("b", { textContent: g.name }),
        ...(twin ? [el("span", { className: "tag twin", textContent: "Trùng tên" })] : []),
        el("span", { className: `tag ${g.sent ? "sent" : ""}`, textContent: g.sent ? "Đã gửi" : "Chưa gửi" }),
        el("span", { className: `tag ${a}`, textContent: LABEL[a] || LABEL.wait })),
      ...(g.note ? [el("p", { className: "note", textContent: `Ghi chú: ${g.note}` })] : []),
      el("div", { className: "acts" },
        button("Copy link", () => share(link(g), "Đã copy link"), "main"),
        button("Copy lời mời", () => share(C.inviteMessage.replace("{name}", g.name).replace("{link}", link(g)), "Đã copy lời mời")),
        button(g.sent ? "Bỏ đánh dấu gửi" : "Đánh dấu đã gửi", () => setSent(g, !g.sent)),
        button(g.note ? "Sửa ghi chú" : "Ghi chú", () => editNote(g)),
        button("Xoá", () => {
          if (!confirm(`Xoá "${g.name}" khỏi danh sách?`)) return;
          guests = guests.filter((x) => x !== g);
          render();
          call("remove", { id: g.id });
        }, "del")));
  };

  const render = () => {
    const count = (fn) => guests.filter(fn).length;
    $("#stats").replaceChildren(...[
      ["Khách mời", guests.length],
      ["Đã gửi", count((g) => g.sent)],
      ["Sẽ đến", count((g) => answer(g) === "yes")],
      ["Không đến", count((g) => answer(g) === "no")],
      ["Chưa trả lời", count((g) => answer(g) === "wait")],
    ].map(([label, n]) => el("div", {}, el("b", { textContent: n }), label)));

    const q = $("#search").value.trim().toLocaleLowerCase("vi");
    const f = $("#filter").value;
    const shown = guests.filter((g) =>
      `${g.name} ${g.note || ""}`.toLocaleLowerCase("vi").includes(q) &&
      (f === "all" || (f === "sent" && g.sent) || (f === "unsent" && !g.sent) || answer(g) === f));
    $("#guests").replaceChildren(...(shown.length
      ? shown.map(row).reverse()
      : [el("li", { className: "empty", textContent: guests.length ? "Không có khách nào khớp" : "Chưa có khách nào, thêm ở ô phía trên" })]));

    // Người trả lời qua link chung, không nằm trong danh sách (lấy câu trả lời mới nhất mỗi tên)
    const others = new Map();
    responses
      .filter((r) => r.type === "rsvp" && !guests.some((g) => belongs(r, g)))
      .forEach((r) => others.set(r.name.toLocaleLowerCase("vi"), r));
    $("#others summary").textContent = `Trả lời ngoài danh sách (${others.size})`;
    $("#others ul").replaceChildren(...[...others.values()].map((r) =>
      el("li", { textContent: `${r.name}: ${LABEL[r.attend] || LABEL.wait}` })));

    const wishes = responses.filter((r) => r.type === "wish").reverse();
    $("#wishes summary").textContent = `Lời chúc (${wishes.length})`;
    $("#wishes ul").replaceChildren(...wishes.map((w) => el("li", {}, el("b", { textContent: w.name }), `: ${w.message}`)));
  };

  $("#login").onsubmit = (e) => {
    e.preventDefault();
    localStorage.setItem(KEY, e.target.key.value.trim());
    e.target.reset();
    call("list");
  };

  $("#addForm").onsubmit = async (e) => {
    e.preventDefault();
    const names = $("#names").value.split("\n").map((n) => n.trim()).filter(Boolean);
    if (!names.length) return;
    const btn = $("button", e.target);
    btn.disabled = true;
    if (await call("add", { names })) {
      $("#names").value = "";
      toast(`Đã thêm ${names.length} khách`);
    }
    btn.disabled = false;
  };

  $("#search").oninput = render;
  $("#filter").onchange = render;
  $("#reload").onclick = async () => { if (await call("list")) toast("Đã cập nhật"); };
  $("#preview").href = `${SITE}?xem=1`;

  call("list");
})();
