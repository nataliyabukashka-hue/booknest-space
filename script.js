/* BookNest — scripts (safe for validation) */

(function () {
  const $ = (sel) => document.querySelector(sel);

  // Footer year
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Theme
  const root = document.documentElement;
  const themeBtn = $("#themeBtn");
  const savedTheme = localStorage.getItem("bn_theme");
  if (savedTheme) root.setAttribute("data-theme", savedTheme);

  function toast(text) {
    const t = $("#toast");
    if (!t) return;
    t.textContent = text;
    t.classList.add("show");
    window.clearTimeout(toast._timer);
    toast._timer = window.setTimeout(() => t.classList.remove("show"), 1600);
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") || "dark";
      const next = current === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      localStorage.setItem("bn_theme", next);
      toast(next === "light" ? "Світла тема увімкнена" : "Темна тема увімкнена");
    });
  }

  // Cart helpers
  const CART_KEY = "bn_cart";
  function readCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch (e) { return []; }
  }
  function writeCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    updateCartCount();
  }
  function updateCartCount() {
    const countEl = $("#cartCount");
    if (!countEl) return;
    countEl.textContent = String(readCart().length);
  }

  function escapeHtml(s) {
    return String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  // Catalog page
  const grid = $("#grid");
  if (grid) {
    const books = [
      { id: "b1", title: "Повернення уваги", author: "Н. Орлова", cat: "nonfiction", mood: "focus", price: 290,
        desc: "Короткі техніки для концентрації без виснаження: ритм, паузи, нотатки." },
      { id: "b2", title: "Місто тиші", author: "О. Левицька", cat: "fiction", mood: "calm", price: 240,
        desc: "Тепла історія про маленькі зміни, які повертають відчуття дому." },
      { id: "b3", title: "Сторінки натхнення", author: "І. Коваленко", cat: "nonfiction", mood: "inspire", price: 310,
        desc: "Про творчі ритуали та практики, які працюють щодня." },
      { id: "b4", title: "Детектив на вихідні", author: "М. Синиця", cat: "fiction", mood: "drive", price: 260,
        desc: "Динамічний сюжет, короткі глави, ідеально для читання “порціями”." },
      { id: "b5", title: "Оповідання на 20 хв", author: "Збірка", cat: "short", mood: "calm", price: 190,
        desc: "Короткі тексти: читаєш швидко, запам’ятовується надовго." },
      { id: "b6", title: "Мислення і звичка", author: "П. Руденко", cat: "nonfiction", mood: "focus", price: 340,
        desc: "Як маленькі дії перетворюються на стиль життя. Без “магії”, тільки практика." }
    ];

    const qEl = $("#q");
    const catEl = $("#cat");
    const moodEl = $("#mood");
    const applyBtn = $("#applyBtn");

    function labelCat(c) {
      if (c === "nonfiction") return "Нон-фікшн";
      if (c === "fiction") return "Художня";
      if (c === "short") return "Короткі тексти";
      return "Категорія";
    }

    function labelMood(m) {
      if (m === "calm") return "Спокій";
      if (m === "focus") return "Фокус";
      if (m === "inspire") return "Натхнення";
      if (m === "drive") return "Драйв";
      return "Настрій";
    }

    function render(list) {
      grid.innerHTML = "";
      list.forEach((b) => {
        const card = document.createElement("article");
        card.className = "item";
        card.innerHTML = `
          <div class="item-top">
            <div class="badges">
              <span class="badge">${labelCat(b.cat)}</span>
              <span class="badge">${labelMood(b.mood)}</span>
            </div>
            <h3 class="item-title">${escapeHtml(b.title)}</h3>
            <p class="item-author">Автор: ${escapeHtml(b.author)}</p>
          </div>
          <div class="item-body">
            <p class="item-desc">${escapeHtml(b.desc)}</p>
            <div class="item-row">
              <span class="price">${b.price} грн</span>
              <button class="btn btn-outline" type="button" data-add="${b.id}">🧺 В кошик</button>
            </div>
          </div>
        `;
        grid.appendChild(card);
      });
    }

    function applyFilters() {
      const q = String(qEl && qEl.value ? qEl.value : "").trim().toLowerCase();
      const cat = catEl ? catEl.value : "all";
      const mood = moodEl ? moodEl.value : "all";

      const filtered = books.filter((b) => {
        const matchQ = !q || (b.title + " " + b.author + " " + b.desc).toLowerCase().includes(q);
        const matchCat = (cat === "all") || (b.cat === cat);
        const matchMood = (mood === "all") || (b.mood === mood);
        return matchQ && matchCat && matchMood;
      });

      render(filtered);
      toast("Знайдено: " + String(filtered.length));
    }

    grid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-add]");
      if (!btn) return;
      const id = btn.getAttribute("data-add");
      const found = books.find((b) => b.id === id);
      if (!found) return;

      const cart = readCart();
      cart.push({ id: found.id, title: found.title, price: found.price });
      writeCart(cart);
      toast("Додано: " + found.title);
    });

    if (applyBtn) applyBtn.addEventListener("click", applyFilters);

    if (qEl) {
      qEl.addEventListener("input", () => {
        window.clearTimeout(applyFilters._timer);
        applyFilters._timer = window.setTimeout(applyFilters, 250);
      });
    }
    if (catEl) catEl.addEventListener("change", applyFilters);
    if (moodEl) moodEl.addEventListener("change", applyFilters);

    const cartBtn = $("#cartBtn");
    const modal = $("#cartModal");
    const cartBody = $("#cartBody");
    const clearBtn = $("#clearCartBtn");

    function openModal() {
      if (!modal) return;
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      renderCart();
    }
    function closeModal() {
      if (!modal) return;
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
    }

    function renderCart() {
      if (!cartBody) return;
      const cart = readCart();

      if (cart.length === 0) {
        cartBody.innerHTML = '<p class="muted">Кошик порожній. Додай щось із каталогу 🙂</p>';
        return;
      }

      const total = cart.reduce((s, x) => s + (Number(x.price) || 0), 0);
      cartBody.innerHTML =
        cart.map((x, i) => `
          <div class="cart-line">
            <div>
              <strong>${i + 1}. ${escapeHtml(x.title)}</strong>
              <p>${x.price} грн</p>
            </div>
            <button class="icon-btn" type="button" data-remove="${i}" aria-label="Видалити">🗑️</button>
          </div>
        `).join("") +
        `
          <div class="cart-line">
            <div>
              <strong>Разом</strong>
              <p>${total} грн</p>
            </div>
            <span class="pill">демо</span>
          </div>
        `;
    }

    if (cartBtn) cartBtn.addEventListener("click", openModal);

    if (modal) {
      modal.addEventListener("click", (e) => {
        const close = e.target.closest("[data-close]");
        if (close) closeModal();

        const rem = e.target.closest("[data-remove]");
        if (rem) {
          const idx = Number(rem.getAttribute("data-remove"));
          const cart = readCart();
          cart.splice(idx, 1);
          writeCart(cart);
          renderCart();
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        writeCart([]);
        renderCart();
        toast("Кошик очищено");
      });
    }

    updateCartCount();
    render(books);
  }

  // Login page
  const form = $("#loginForm");
  if (form) {
    const result = $("#loginResult");
    const logoutBtn = $("#logoutBtn");
    const AUTH_KEY = "bn_auth";

    if (localStorage.getItem(AUTH_KEY) === "1") showResult();

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const email = String(fd.get("email") || "").trim();
      const password = String(fd.get("password") || "");
      const ok = email.indexOf("@") !== -1 && password.length >= 4;

      if (!ok) {
        alert("Перевір: email має містити @, пароль — мінімум 4 символи.");
        return;
      }

      localStorage.setItem(AUTH_KEY, "1");
      showResult();
    });

    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        localStorage.removeItem(AUTH_KEY);
        if (result) result.hidden = true;
        form.hidden = false;
        form.reset();
      });
    }

    function showResult() {
      if (result) result.hidden = false;
      form.hidden = true;
    }
  }
})();
