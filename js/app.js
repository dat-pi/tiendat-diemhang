(() => {
  const C = window.WEDDING;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };
  const get = (path) => path.split(".").reduce((o, k) => o?.[k], C) ?? "";

  // Giờ trong config là giờ Việt Nam: tách thẳng từ chuỗi để máy ở múi giờ nào cũng hiện đúng
  const parts = (iso) => {
    const [, y, m, d, hh, mm] = iso.match(/(\d+)-(\d+)-(\d+)T(\d+):(\d+)/);
    const weekday = new Date(Date.UTC(+y, m - 1, +d)).getUTCDay();
    return { y: +y, m: +m, d: +d, time: `${hh}:${mm}`, weekday };
  };
  const WEEKDAYS = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
  const main = parts(C.ceremony.time);

  /* ---------- Đổ nội dung ---------- */
  $$("[data-t]").forEach((n) => (n.textContent = get(n.dataset.t)));
  $$("[data-src]").forEach((n) => (n.src = get(n.dataset.src)));
  document.title = `${C.groom.short} & ${C.bride.short} | Thiệp cưới`;
  $("#coverDate").textContent = `${main.d} tháng ${main.m}, ${main.y}`;

  // Link riêng cho từng khách: ?to=Anh Nam&g=mã khách
  const params = new URLSearchParams(location.search);
  const guest = params.get("to")?.trim().slice(0, 60);
  const guestId = params.get("g")?.slice(0, 12) || "";
  const ANSWERED = `thiep-rsvp:${guestId || guest || ""}`;
  const PENDING = "thiep-pending";
  if (guest) {
    $("#guest").textContent = guest;
    $("#guest").hidden = false;
    $("#rsvpName").value = guest;
  }

  $$("[data-date]").forEach((box) => {
    const info = C[box.dataset.date];
    const p = parts(info.time);
    box.append(
      el("div", { className: "when" }, el("span", { textContent: box.dataset.date === "party" ? `Vào lúc ${p.time}` : p.time }), el("span", { textContent: WEEKDAYS[p.weekday] })),
      el("div", { className: "big" },
        el("span", { className: "day", textContent: p.d }),
        el("span", { className: "my" }, `Tháng ${p.m}`, el("br"), String(p.y))),
      el("p", { className: "lunar", textContent: `(${info.lunar})` })
    );
  });

  /* ---------- Lịch tháng ---------- */
  (() => {
    const first = (new Date(Date.UTC(main.y, main.m - 1, 1)).getUTCDay() + 6) % 7; // thứ hai đứng đầu
    const days = new Date(Date.UTC(main.y, main.m, 0)).getUTCDate();
    const grid = el("div", { className: "grid" });
    ["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach((t) => grid.append(el("span", { className: "dow", textContent: t })));
    for (let i = 0; i < first; i++) grid.append(el("span"));
    for (let d = 1; d <= days; d++) grid.append(el("span", { textContent: d, className: d === main.d ? "mark" : "" }));
    $("#calendar").append(el("h4", { textContent: `Tháng ${main.m} / ${main.y}` }), grid);
  })();

  const stamp = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const start = new Date(C.ceremony.time);
  $("#addCal").href = "https://www.google.com/calendar/render?" + new URLSearchParams({
    action: "TEMPLATE",
    text: C.ceremony.calendarTitle,
    dates: `${stamp(start)}/${stamp(new Date(+start + 2 * 36e5))}`,
    location: C.venue.address,
  });

  /* ---------- Đếm ngược ---------- */
  const tick = () => {
    let s = Math.floor((new Date(C.ceremony.time) - Date.now()) / 1000);
    if (s <= 0) return ($("#countdown").textContent = "Ngày vui đã đến ♥");
    const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
    $("#countdown").textContent = `${d} ngày ${h} giờ ${m} phút ${s % 60} giây`;
  };
  tick();
  setInterval(tick, 1000);

  /* ---------- Bản đồ ---------- */
  $("#map").src = C.venue.mapEmbed;
  $("#direction").href = C.venue.directions;

  /* ---------- Album ---------- */
  const total = C.album.length;
  const wrap = (i) => (i + total) % total;
  const lightbox = $("#lightbox");
  let current = 0, timer, startX = null, swiped = false;

  const slides = C.album.map((src, i) => el("img", { alt: `Ảnh cưới ${i + 1}`, draggable: false }));
  $("#flow").append(...slides);

  const show = (i) => {
    current = wrap(i);
    slides.forEach((img, k) => {
      let off = k - current;
      if (off > total / 2) off -= total;
      if (off < -total / 2) off += total;
      const a = Math.abs(off);
      if (a <= 3 && !img.getAttribute("src")) img.src = C.album[k];
      const shift = off * $("#flow").clientWidth * 0.62;
      img.style.transform = `translateX(-50%) translateX(${shift}px) translateZ(${-220 * a}px) rotateY(${-Math.sign(off) * 45}deg)`;
      img.style.opacity = a > 2 ? 0 : 1 - a * 0.25;
      img.style.zIndex = 10 - a;
      img.style.pointerEvents = a > 1 ? "none" : "";
    });
    $("#counter").textContent = `${current + 1} / ${total}`;
  };
  const autoplay = () => {
    clearInterval(timer);
    timer = setInterval(() => !lightbox.open && show(current + 1), 3500);
  };
  const step = (n) => { show(current + n); autoplay(); };

  // Trình xem ảnh toàn màn hình, dùng cho album và ảnh cô dâu chú rể
  let viewing = C.album, viewIndex = 0;
  const view = (i, list = viewing) => {
    viewing = list;
    viewIndex = (i + list.length) % list.length;
    $("img", lightbox).src = list[viewIndex];
    $("p", lightbox).textContent = `${viewIndex + 1} / ${list.length}`;
    if (!lightbox.open) lightbox.showModal();
    if (list === C.album) show(viewIndex);
  };

  const swipe = (node, move) => {
    node.addEventListener("pointerdown", (e) => { startX = e.clientX; swiped = false; });
    node.addEventListener("pointerup", (e) => {
      if (startX !== null && Math.abs(e.clientX - startX) > 40) { swiped = true; move(e.clientX < startX ? 1 : -1); }
      startX = null;
    });
  };
  swipe($("#flow"), step);
  swipe($("img", lightbox), (n) => view(viewIndex + n));
  $("img", lightbox).draggable = false;
  const portraits = [C.groom.preview || C.groom.photo, C.bride.preview || C.bride.photo];
  $$("[data-portrait]").forEach((frame) => {
    const open = () => view(+frame.dataset.portrait, portraits);
    frame.addEventListener("click", open);
    frame.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
    });
  });
  slides.forEach((img, i) => img.addEventListener("click", () => {
    if (swiped) return;
    if (i !== current) return step(i - current);
    view(i, C.album);
  }));
  $(".prev", lightbox).onclick = () => view(viewIndex - 1);
  $(".next", lightbox).onclick = () => view(viewIndex + 1);
  lightbox.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") view(viewIndex - 1);
    if (e.key === "ArrowRight") view(viewIndex + 1);
  });
  show(0);
  autoplay();
  new ResizeObserver(() => show(current)).observe($("#flow"));

  /* ---------- Hộp thoại ---------- */
  $$("[data-open]").forEach((b) => (b.onclick = () => $(`#${b.dataset.open}`).showModal()));
  $$("dialog").forEach((d) => {
    d.addEventListener("click", (e) => {
      if (e.target === d || e.target.closest("[data-close]")) d.close();
    });
  });

  let toastTimer;
  const toast = (msg) => {
    const t = $("#toast");
    // Đưa toast vào dialog đang mở để không bị che
    ($("dialog[open]") || document.body).append(t);
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3200);
  };

  /* ---------- Hộp quà ---------- */
  C.gifts.forEach((g) => {
    const copy = el("button", { type: "button", textContent: "Sao chép STK" });
    copy.onclick = () => navigator.clipboard.writeText(g.account).then(
      () => toast("Đã sao chép số tài khoản"),
      () => toast("Không sao chép được, bạn giữ vào số để chép nhé"));
    $("#giftList").append(el("div", { className: "account" },
      el("h4", { textContent: `${g.role} - ${g.name}` }),
      el("img", { src: g.qr, alt: `Mã QR ${g.role}` }),
      el("p", { textContent: g.bank }),
      el("p", { className: "no", textContent: g.account }),
      el("p", {}, el("b", { textContent: g.name })),
      el("div", { className: "actions" },
        el("a", { href: g.qr, download: `qr-${g.account}.${g.qr.split(".").pop()}`, textContent: "⤓ Lưu QR" }),
        copy)));
  });

  /* ---------- Lưu dữ liệu: Google Apps Script hoặc localStorage ---------- */
  const KEY = "thiep-cuoi";
  const local = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
  };
  const save = async (data) => {
    if (!C.endpoint) {
      localStorage.setItem(KEY, JSON.stringify([...local(), data]));
      return;
    }
    // text/plain để trình duyệt không gửi preflight (Apps Script không hỗ trợ)
    const res = await fetch(C.endpoint, { method: "POST", keepalive: true, headers: { "Content-Type": "text/plain" }, body: JSON.stringify(data) });
    if (!res.ok || !(await res.json()).ok) throw new Error("save failed");
  };
  const DEMO = " (bản xem thử: chỉ lưu trên máy này)";

  /* ---------- Lưu bút ---------- */
  const list = $("#wishes");
  const wishItem = (w) => el("li", {}, el("b", { textContent: w.name }), String(w.message));
  const render = (wishes) => {
    list.replaceChildren(...(wishes.length
      ? wishes.map(wishItem)
      : [el("li", { className: "empty", textContent: "Chưa có lời chúc nào. Hãy là người đầu tiên!" })]));
  };
  if (C.endpoint) {
    render([]);
    fetch(C.endpoint).then((r) => r.json()).then((d) => render(d.wishes)).catch(() => toast("Chưa tải được lời chúc"));
  } else {
    render(local().filter((x) => x.type === "wish").reverse());
  }

  const onSubmit = (form, handler) => form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("[type=submit]", form);
    const data = Object.fromEntries(new FormData(form));
    data.name = data.name.trim();
    if ("message" in data) data.message = data.message.trim();
    if (!data.name || data.message === "") return toast("Bạn điền đầy đủ giúp nhé");
    btn.disabled = true;
    try { await handler(data); }
    catch { toast("Gửi chưa được, bạn thử lại nhé"); }
    finally { btn.disabled = false; }
  });

  onSubmit($("#wishForm"), async (data) => {
    await save({ type: "wish", ...data, guest: guestId });
    $(".empty", list)?.remove();
    list.prepend(wishItem(data));
    $("#wishForm").reset();
    toast("Cảm ơn lời chúc của bạn ♥" + (C.endpoint ? "" : DEMO));
  });

  // Câu trả lời được xếp hàng và gửi ngầm; mất mạng thì gửi lại ở lần mở sau
  const stored = (k) => {
    try { return JSON.parse(localStorage.getItem(k)); } catch { return null; }
  };
  const remember = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; }
  };
  let flushing = false;
  const flush = async () => {
    if (flushing) return;
    flushing = true;
    try {
      let queue = stored(PENDING) || [];
      while (queue.length) {
        await save(queue[0]);
        queue = (stored(PENDING) || []).slice(1);
        remember(PENDING, queue);
      }
    } catch { /* thử lại sau */ }
    flushing = false;
  };
  flush();

  onSubmit($("#rsvpForm"), async (data) => {
    const entry = { type: "rsvp", ...data, guest: guestId };
    remember(ANSWERED, data.attend);
    $("#rsvpModal").close();
    openCard(); // gọi ngay trong cú bấm để trình duyệt cho phát nhạc
    toast((data.attend === "yes" ? "Hẹn gặp bạn tại tiệc cưới ♥" : "Cảm ơn bạn đã phản hồi ♥") + (C.endpoint ? "" : DEMO));
    if (remember(PENDING, [...(stored(PENDING) || []), entry])) flush();
    else save(entry).catch(() => toast("Gửi xác nhận chưa được, bạn thử lại nhé"));
  });

  const SUGGESTIONS = [
    "Chúc hai bạn trăm năm hạnh phúc, sớm sinh quý tử!",
    "Chúc mừng ngày vui! Mong hai bạn mãi yêu thương và đồng hành cùng nhau.",
    "Chúc cô dâu chú rể đầu bạc răng long, nhà cửa luôn đầy ắp tiếng cười.",
    "Hạnh phúc nhé! Chúc tổ ấm mới luôn bình yên và ngọt ngào.",
  ];
  let suggestion = 0;
  $("#magic").onclick = () => ($("#wishForm textarea").value = SUGGESTIONS[suggestion++ % SUGGESTIONS.length]);

  /* ---------- Nhạc nền ---------- */
  const musicBtn = $("#musicBtn");
  const musicBox = (() => {
    // Hộp nhạc tự tạo theo vòng hoà âm Canon in D (Pachelbel)
    const CHORDS = [
      [146.8, 587.3, 740, 880], [110, 554.4, 659.3, 880], [123.5, 493.9, 587.3, 740], [92.5, 440, 554.4, 740],
      [98, 392, 493.9, 587.3], [146.8, 370, 440, 587.3], [98, 392, 493.9, 587.3], [110, 440, 554.4, 659.3],
    ];
    let ctx, loop, n = 0, next = 0;
    const note = (freq, at, vol) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(vol, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.4);
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + 1.5);
    };
    const schedule = () => {
      while (next < ctx.currentTime + 0.5) {
        const chord = CHORDS[Math.floor(n / 4) % CHORDS.length], beat = n % 4;
        if (beat === 0) note(chord[0], next, 0.07);
        note(chord[[1, 2, 3, 2][beat]], next, 0.05);
        next += 0.42;
        n++;
      }
    };
    return {
      async play() {
        ctx ||= new AudioContext();
        await ctx.resume();
        next = ctx.currentTime + 0.05;
        clearInterval(loop);
        loop = setInterval(schedule, 150);
      },
      pause() { clearInterval(loop); ctx?.suspend(); },
    };
  })();
  const music = (() => {
    if (!C.music) return musicBox;
    const audio = new Audio(C.music);
    audio.loop = true;
    return {
      play: () => audio.play().catch((e) => (e.name === "NotSupportedError" ? musicBox.play() : Promise.reject(e))),
      pause: () => { audio.pause(); musicBox.pause(); },
    };
  })();
  let playing = false;
  const setMusic = async (on) => {
    try { on ? await music.play() : music.pause(); playing = on; }
    catch { playing = false; }
    musicBtn.classList.toggle("playing", playing);
  };
  musicBtn.onclick = () => setMusic(!playing);
  document.addEventListener("visibilitychange", () => playing && (document.hidden ? music.pause() : music.play()));

  /* ---------- Tự cuộn ---------- */
  // Khách chạm, lăn chuột hoặc đang xem ảnh / điền form thì dừng; rảnh vài giây lại cuộn tiếp
  const autoScroll = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const SPEED = 45, IDLE = 4000; // px mỗi giây, thời gian chờ sau khi khách thao tác
    let resumeAt = performance.now() + 1500, touching = false, last = performance.now(), carry = 0;
    const hold = () => (resumeAt = performance.now() + IDLE);
    ["wheel", "pointerdown", "keydown", "touchmove"].forEach((t) => addEventListener(t, hold, { passive: true }));
    addEventListener("touchstart", () => { touching = true; hold(); }, { passive: true });
    ["touchend", "touchcancel"].forEach((t) => addEventListener(t, () => { touching = false; hold(); }, { passive: true }));

    const frame = (now) => {
      const dt = Math.min(now - last, 50);
      last = now;
      const busy = touching || now < resumeAt || $("dialog[open]") || document.activeElement?.matches("input, textarea");
      if (!busy) {
        carry += (dt * SPEED) / 1000;
        if (carry >= 1) {
          scrollBy({ top: Math.floor(carry), behavior: "instant" });
          carry %= 1;
        }
        // Tới cuối thiệp thì thôi
        if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) return;
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  /* ---------- Mở thiệp ---------- */
  const petals = $("#petals");
  for (let i = 0; i < 14; i++) {
    const s = el("span", { textContent: "✿" });
    s.style.cssText = `left:${Math.random() * 100}%;font-size:${10 + Math.random() * 14}px;` +
      `animation-duration:${8 + Math.random() * 9}s;animation-delay:${-Math.random() * 12}s`;
    petals.append(s);
  }

  // Phải trả lời xác nhận tham dự thì mới mở được thiệp (đã trả lời rồi thì mở luôn)
  $("#openBtn").onclick = () => {
    const owner = params.has("xem") && localStorage.getItem("thiep-admin-key");
    if (owner || stored(ANSWERED)) return openCard();
    $("#rsvpModal .confirm").textContent = "Gửi và mở thiệp";
    $("#rsvpModal").showModal();
  };

  let opened = false;
  function openCard() {
    if (opened) return;
    opened = true;
    $("#rsvpModal .confirm").textContent = "Gửi xác nhận";
    $("#cover").classList.add("gone");
    document.body.classList.remove("locked");
    scrollTo(0, 0);
    musicBtn.hidden = false;
    setMusic(true);
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    $$(".reveal").forEach((n) => io.observe(n));
    autoScroll();
  }
})();
