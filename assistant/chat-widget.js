/* LentoTech visitor service assistant widget.
   Calls POST /api/chat (Cloudflare Pages Function). If the backend is not
   configured yet, it falls back to a human handoff message. */
(function () {
  var mount = document.createElement("div");
  mount.id = "chat-widget";
  mount.innerHTML =
    '<button id="lt-chat-btn" aria-label="Chat with LentoTech assistant" ' +
    'style="position:fixed;right:18px;bottom:18px;z-index:9999;border:0;border-radius:999px;' +
    'padding:12px 18px;background:#0b5cad;color:#fff;font:600 14px system-ui;cursor:pointer;' +
    'box-shadow:0 6px 20px rgba(0,0,0,.25)">Ask LentoTech</button>' +
    '<div id="lt-chat-panel" hidden style="position:fixed;right:18px;bottom:72px;z-index:9999;' +
    'width:min(360px,calc(100vw - 36px));height:min(480px,70vh);display:flex;flex-direction:column;' +
    'background:#fff;color:#111;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.3);overflow:hidden;font:14px system-ui">' +
    '<div style="padding:12px 14px;background:#0b5cad;color:#fff;font-weight:600">LentoTech Assistant</div>' +
    '<div id="lt-chat-log" style="flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px"></div>' +
    '<form id="lt-chat-form" style="display:flex;gap:8px;padding:10px;border-top:1px solid #e5e5e5">' +
    '<input id="lt-chat-input" required maxlength="1000" placeholder="Product, CAS, CDMO question…" ' +
    'style="flex:1;border:1px solid #ccc;border-radius:8px;padding:9px">' +
    '<button style="border:0;border-radius:8px;padding:9px 14px;background:#0b5cad;color:#fff;cursor:pointer">Send</button></form>' +
    '<div style="padding:0 12px 10px;color:#666;font-size:12px">Answers use site information only. ' +
    'For pricing and supply confirmation, contact <a href="mailto:info@lentotech.com">info@lentotech.com</a>.</div></div>';
  document.body.appendChild(mount);

  var btn = mount.querySelector("#lt-chat-btn");
  var panel = mount.querySelector("#lt-chat-panel");
  var log = mount.querySelector("#lt-chat-log");
  var form = mount.querySelector("#lt-chat-form");
  var input = mount.querySelector("#lt-chat-input");
  var history = [];

  function add(role, text) {
    var d = document.createElement("div");
    d.style.cssText = "max-width:85%;padding:8px 11px;border-radius:12px;white-space:pre-wrap;" +
      (role === "user" ? "align-self:flex-end;background:#e8f1fb" : "align-self:flex-start;background:#f2f2f2");
    d.textContent = text;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
  }
  btn.addEventListener("click", function () {
    panel.hidden = !panel.hidden;
    if (!panel.hidden && !history.length) {
      add("assistant", "Hello, I can help with API/intermediate sourcing, CDMO matching and our product catalog. What are you looking for?");
    }
    if (!panel.hidden) input.focus();
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    input.value = "";
    add("user", text);
    history.push({ role: "user", content: text });
    fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history.slice(-10), page: location.pathname })
    }).then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (data) {
        var reply = data.reply || "Our assistant is not fully configured yet. Please email info@lentotech.com with the product name/CAS, quantity and target market, and our team will reply.";
        add("assistant", reply);
        history.push({ role: "assistant", content: reply });
      })
      .catch(function () {
        add("assistant", "Connection problem. Please email info@lentotech.com and our team will help.");
      });
  });
})();
