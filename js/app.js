(function () {
  var CART_KEY = "halyard-cart";
  var ORDER_KEY = "halyard-order";
  var CATEGORY_LABELS = {
    hoodies: "Hoodies",
    jackets: "Jackets",
    hats: "Hats",
    sweatpants: "Pants"
  };
  var TONES = [
    ["#2e353e", "#262c33", "#1c2127"],
    ["#5d6874", "#46505b", "#333b44"],
    ["#3e4753", "#323944", "#262c34"],
    ["#8090a0", "#61707e", "#414b56"]
  ];
  var STITCH = "#8e9aa6";
  var reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  var paintToken = 0;

  function prefersReduce() {
    return reduceQuery.matches;
  }

  function canTilt() {
    return !prefersReduce() && hoverQuery.matches;
  }

  function money(amount) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(amount);
  }

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function categoryLabel(id) {
    return CATEGORY_LABELS[id] || "Shop";
  }

  function findProduct(id) {
    for (var i = 0; i < HALYARD_PRODUCTS.length; i += 1) {
      if (HALYARD_PRODUCTS[i].id === id) return HALYARD_PRODUCTS[i];
    }
    return null;
  }

  function frame(inner, label) {
    var a11y = label
      ? ' role="img" aria-label="' + esc(label) + '"'
      : ' aria-hidden="true" focusable="false"';
    return '<svg viewBox="0 0 240 300"' + a11y + ' xmlns="http://www.w3.org/2000/svg"><rect width="240" height="300" fill="#101216"/>' + inner + "</svg>";
  }

  function garmentSVG(kind, tone, label) {
    var colors = TONES[(tone || 0) % TONES.length];
    var main = colors[0];
    var mid = colors[1];
    var dark = colors[2];
    var inner = "";

    if (kind === "jacket") {
      inner =
        '<path fill="' + mid + '" d="M64 118 30 168l20 50 34-36v-32z"/>' +
        '<path fill="' + mid + '" d="M176 118l34 50-20 50-34-36v-32z"/>' +
        '<path fill="' + main + '" d="M76 96h88l14 148H62z"/>' +
        '<path fill="' + dark + '" d="M96 96l24 28 24-28v18l-24 22-24-22z"/>' +
        '<path stroke="' + STITCH + '" stroke-width="2" d="M120 124v116"/>' +
        '<path fill="none" stroke="' + STITCH + '" stroke-width="2" d="M90 168h22v28H90zM128 168h22v28h-22z"/>' +
        '<path fill="' + dark + '" d="M62 230h116v14H62z"/>';
    } else if (kind === "cap") {
      inner =
        '<ellipse cx="120" cy="176" rx="78" ry="16" fill="' + dark + '"/>' +
        '<path fill="' + main + '" d="M62 156c2-52 114-52 116 0 2 18-20 30-58 30s-60-12-58-30z"/>' +
        '<path stroke="' + STITCH + '" stroke-width="2" fill="none" d="M120 112v66M84 126c12 18 20 26 36 30M156 126c-12 18-20 26-36 30"/>' +
        '<path fill="' + mid + '" d="M40 160c30 22 130 22 162 0 2 16-34 38-81 38S38 176 40 160z"/>' +
        '<circle cx="120" cy="138" r="3" fill="' + STITCH + '"/>';
    } else if (kind === "beanie") {
      inner =
        '<path fill="' + main + '" d="M72 176c0-58 20-92 48-92s48 34 48 92v22H72z"/>' +
        '<path fill="' + dark + '" d="M64 186h112v30H64z"/>' +
        '<path stroke="' + STITCH + '" stroke-width="2" d="M80 158h80M80 172h80M88 142h64"/>' +
        '<path fill="' + mid + '" d="M108 78c4-18 20-18 24 0-6-8-18-8-24 0z"/>';
    } else if (kind === "pants" || kind === "cargo") {
      var pocket = kind === "cargo"
        ? '<path fill="none" stroke="' + STITCH + '" stroke-width="2" d="M142 162h32v34h-32z"/>'
        : '<path stroke="' + STITCH + '" stroke-width="2" d="M92 148h20"/>';
      inner =
        '<path fill="' + dark + '" d="M74 78h92v24H74z"/>' +
        '<path fill="' + main + '" d="M78 100h36l-8 132H68z"/>' +
        '<path fill="' + mid + '" d="M126 100h36l10 132h-40z"/>' +
        '<path stroke="' + STITCH + '" stroke-width="2" d="M120 102v22"/>' +
        '<path fill="' + dark + '" d="M68 220h40v14H68zM132 220h40v14h-40z"/>' +
        pocket;
    } else {
      inner =
        '<path fill="' + mid + '" d="M72 146 34 196l24 22 28-46z"/>' +
        '<path fill="' + mid + '" d="M168 146l38 50-24 22-28-46z"/>' +
        '<path fill="' + main + '" d="M74 132h92l10 112H64z"/>' +
        '<path fill="' + dark + '" d="M86 138c0-40 68-40 68 0-8-18-60-18-68 0z"/>' +
        '<path fill="none" stroke="' + STITCH + '" stroke-width="2" d="M100 186h40v30h-40z"/>' +
        '<path fill="' + dark + '" d="M64 232h112v14H64z"/>' +
        '<path fill="' + dark + '" d="M42 198h18v12H42zM180 198h18v12h-18z"/>';
    }

    return frame(inner, label);
  }

  function productMedia(product, label) {
    if (product.photo) {
      return '<img src="' + esc(product.photo) + '" alt="' + (label ? esc(label) : "") + '">';
    }
    return garmentSVG(product.image, product.tone, label);
  }

  function productCard(product) {
    return (
      '<a class="product-card" data-tilt href="product.html?id=' + esc(product.id) + '">' +
        '<div class="card-visual">' + productMedia(product) + "</div>" +
        '<div class="card-copy">' +
          '<p class="eyebrow">' + esc(categoryLabel(product.category)) + "</p>" +
          "<h3>" + esc(product.name) + "</h3>" +
          '<p class="price">' + money(product.price) + "</p>" +
        "</div>" +
      "</a>"
    );
  }

  function getCart() {
    try {
      var parsed = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(function (item) {
          return item && typeof item.id === "string" && typeof item.size === "string";
        })
        .map(function (item) {
          var qty = Math.round(Number(item.qty));
          if (!qty || qty < 1) qty = 1;
          if (qty > 10) qty = 10;
          return { id: item.id, size: item.size, qty: qty };
        });
    } catch (error) {
      return [];
    }
  }

  function cartLines() {
    return getCart().filter(function (item) {
      return findProduct(item.id);
    });
  }

  function setCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    renderCartCount(true);
    if (document.body.dataset.page === "cart") renderCart();
  }

  function cartTotalCount(items) {
    return items.reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);
  }

  function lineTotal(items) {
    return items.reduce(function (sum, item) {
      var product = findProduct(item.id);
      return sum + (product ? product.price * item.qty : 0);
    }, 0);
  }

  function renderCartCount(animate) {
    var count = cartTotalCount(cartLines());
    document.querySelectorAll("[data-cart-count]").forEach(function (el) {
      var previous = el.textContent;
      el.textContent = String(count);
      if (animate && previous !== String(count)) {
        el.classList.remove("is-updating");
        void el.offsetWidth;
        el.classList.add("is-updating");
      }
    });
    var live = document.querySelector("[data-cart-live]");
    if (live && animate) {
      live.textContent = "Cart, " + count + (count === 1 ? " item" : " items");
    }
  }

  function addToCart(id, size) {
    var cart = getCart();
    var found = null;
    cart.forEach(function (item) {
      if (item.id === id && item.size === size) found = item;
    });
    if (found) {
      if (found.qty < 10) found.qty += 1;
    } else {
      cart.push({ id: id, size: size, qty: 1 });
    }
    sessionStorage.removeItem(ORDER_KEY);
    setCart(cart);
  }

  function setQty(id, size, qty) {
    var cart = getCart().map(function (item) {
      if (item.id === id && item.size === size) {
        return { id: item.id, size: item.size, qty: qty };
      }
      return item;
    });
    setCart(cart);
  }

  function removeItem(id, size) {
    setCart(getCart().filter(function (item) {
      return !(item.id === id && item.size === size);
    }));
  }

  function renderHome() {
    var hero = document.querySelector("#hero-visual");
    var featured = document.querySelector("#featured-grid");
    var heroProduct = findProduct("harbor-field-jacket");
    if (hero && heroProduct) {
      hero.innerHTML =
        garmentSVG(heroProduct.image, heroProduct.tone) +
        '<a class="hero-caption" href="product.html?id=' + esc(heroProduct.id) + '">' +
          "<span>" + esc(heroProduct.name) + "</span>" +
          "<span>" + money(heroProduct.price) + "</span>" +
        "</a>";
    }
    if (featured) {
      featured.innerHTML = HALYARD_PRODUCTS.filter(function (product) {
        return product.featured;
      }).map(productCard).join("");
    }
  }

  function checkRadio(form, name, value) {
    var inputs = form.querySelectorAll('input[name="' + name + '"]');
    var matched = false;
    inputs.forEach(function (input) {
      var on = input.value === value;
      input.checked = on;
      if (on) matched = true;
    });
    if (!matched) {
      inputs.forEach(function (input) {
        if (input.value === "") input.checked = true;
      });
    }
  }

  function applyUrlToFilters() {
    var params = new URLSearchParams(location.search);
    var form = document.querySelector("#filters");
    checkRadio(form, "category", params.get("category") || "");
    var sort = params.get("sort") || "newest";
    var sortEl = document.querySelector("#sort");
    sortEl.value = sort === "price-asc" || sort === "price-desc" ? sort : "newest";
    document.querySelector("#site-search").value = params.get("q") || "";
  }

  function readFilters() {
    var data = new FormData(document.querySelector("#filters"));
    var sort = document.querySelector("#sort").value;
    return {
      category: String(data.get("category") || ""),
      sort: sort === "price-asc" || sort === "price-desc" ? sort : "newest",
      q: document.querySelector("#site-search").value.trim()
    };
  }

  function filterProducts(filters) {
    var query = filters.q.toLowerCase();
    var list = HALYARD_PRODUCTS.filter(function (product) {
      if (filters.category && product.category !== filters.category) return false;
      if (query) {
        var haystack = (product.name + " " + product.category + " " + product.description).toLowerCase();
        if (haystack.indexOf(query) === -1) return false;
      }
      return true;
    });
    list.sort(function (a, b) {
      if (filters.sort === "price-asc") return a.price - b.price || a.name.localeCompare(b.name);
      if (filters.sort === "price-desc") return b.price - a.price || a.name.localeCompare(b.name);
      return b.newest - a.newest || a.name.localeCompare(b.name);
    });
    return list;
  }

  function writeUrl(filters) {
    var url = new URLSearchParams();
    if (filters.category) url.set("category", filters.category);
    if (filters.sort !== "newest") url.set("sort", filters.sort);
    if (filters.q) url.set("q", filters.q);
    var query = url.toString();
    history.replaceState(null, "", query ? "shop.html?" + query : "shop.html");
  }

  function paintGrid(html) {
    var grid = document.querySelector("#product-grid");
    var token = ++paintToken;
    grid.classList.add("is-fading");
    window.setTimeout(function () {
      if (token !== paintToken) return;
      grid.innerHTML = html;
      grid.classList.remove("is-fading");
    }, prefersReduce() ? 80 : 160);
  }

  function updateShop() {
    var filters = readFilters();
    writeUrl(filters);
    markActiveNav();
    document.title = (filters.category ? categoryLabel(filters.category) : "All") + " · Halyard";
    var list = filterProducts(filters);
    var noun = list.length === 1 ? "piece" : "pieces";
    var count = document.querySelector("#result-count");
    count.textContent = filters.q
      ? list.length + " " + noun + ' for "' + filters.q + '"'
      : list.length + " " + noun;
    if (!list.length) {
      paintGrid('<p class="empty">Nothing matches. Clear a filter or try another word.</p>');
      return;
    }
    paintGrid(list.map(productCard).join(""));
  }

  function syncMenuLock() {
    var nav = document.querySelector("#mobile-nav");
    var cat = document.querySelector("#category-menu");
    var locked = (nav && nav.classList.contains("is-open")) || (cat && cat.classList.contains("is-open"));
    document.body.classList.toggle("menu-open", !!locked);
  }

  function initCategoryMenu() {
    var toggle = document.querySelector("#cat-toggle");
    var menu = document.querySelector("#category-menu");
    var backdrop = document.querySelector("#cat-backdrop");
    if (!toggle || !menu || !backdrop) return;

    function setOpen(open, returnFocus) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      menu.classList.toggle("is-open", open);
      menu.setAttribute("aria-hidden", open ? "false" : "true");
      backdrop.hidden = !open;
      syncMenuLock();
      if (open) {
        var closeButton = menu.querySelector("[data-close-categories]");
        if (closeButton) closeButton.focus();
      } else if (returnFocus) {
        toggle.focus();
      }
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true", false);
    });
    backdrop.addEventListener("click", function () {
      setOpen(false, true);
    });
    menu.querySelector("[data-close-categories]").addEventListener("click", function () {
      setOpen(false, true);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false, true);
      }
    });
    document.querySelector("#filters").addEventListener("change", function () {
      setOpen(false, false);
    });
  }

  function initShop() {
    var form = document.querySelector("#filters");
    initCategoryMenu();
    applyUrlToFilters();
    form.addEventListener("change", updateShop);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
    });
    document.querySelector("#sort").addEventListener("change", updateShop);
    var search = document.querySelector("#site-search");
    var searchTimer = 0;
    search.addEventListener("input", function () {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(updateShop, 160);
    });
    document.querySelector(".search-form").addEventListener("submit", function (event) {
      event.preventDefault();
      updateShop();
    });
    updateShop();
  }

  function renderProductPage() {
    var root = document.querySelector("#product-root");
    var relatedSection = document.querySelector("#related");
    var id = new URLSearchParams(location.search).get("id");
    var product = findProduct(id);
    if (!product) {
      document.title = "Not found · Halyard";
      root.innerHTML =
        '<div class="empty-state">' +
          "<h1>That piece is gone.</h1>" +
          "<p>It is not in this drop.</p>" +
          '<a class="btn" href="shop.html">Back to shop</a>' +
        "</div>";
      relatedSection.hidden = true;
      return;
    }

    document.title = product.name + " · Halyard";
    var single = product.sizes.length === 1;
    var sizes = product.sizes.map(function (size) {
      return (
        '<label class="size-option">' +
          '<input type="radio" name="size" value="' + esc(size) + '"' + (single ? " checked" : "") + ">" +
          "<span>" + esc(size) + "</span>" +
        "</label>"
      );
    }).join("");

    root.innerHTML =
      '<article class="product-layout">' +
        '<div class="product-visual">' + productMedia(product, product.name) + "</div>" +
        '<div class="product-info">' +
          '<p class="eyebrow">' + esc(categoryLabel(product.category)) + "</p>" +
          "<h1 class=\"page-title\">" + esc(product.name) + "</h1>" +
          '<p class="product-price">' + money(product.price) + "</p>" +
          '<p class="lede">' + esc(product.description) + "</p>" +
          '<form id="add-form" data-id="' + esc(product.id) + '">' +
            '<fieldset class="size-fieldset">' +
              "<legend>Size</legend>" +
              '<div class="size-picker">' + sizes + "</div>" +
            "</fieldset>" +
            '<p id="size-error" class="form-error" hidden>Choose a size.</p>' +
            '<button class="btn" type="submit">Add to cart</button>' +
            '<p id="add-status" class="add-status" role="status"></p>' +
          "</form>" +
        "</div>" +
      "</article>";

    var related = HALYARD_PRODUCTS.filter(function (item) {
      return item.category === product.category && item.id !== product.id;
    }).slice(0, 3);
    if (!related.length) {
      relatedSection.hidden = true;
      return;
    }
    relatedSection.hidden = false;
    document.querySelector("#related-grid").innerHTML = related.map(productCard).join("");
  }

  function addCurrentProduct(form) {
    var selected = form.querySelector('input[name="size"]:checked');
    var error = document.querySelector("#size-error");
    var status = document.querySelector("#add-status");
    if (!selected) {
      error.hidden = false;
      status.textContent = "";
      var first = form.querySelector('input[name="size"]');
      if (first) first.focus();
      return;
    }
    error.hidden = true;
    addToCart(form.dataset.id, selected.value);
    status.innerHTML = 'Added to cart. <a href="cart.html">View cart</a>';
  }

  function renderCart() {
    var root = document.querySelector("#cart-root");
    var live = document.querySelector("#cart-live");
    var lines = cartLines();
    if (!lines.length) {
      root.innerHTML =
        '<div class="empty-state">' +
          "<p>Your cart is empty.</p>" +
          '<a class="btn" href="shop.html">Shop the drop</a>' +
        "</div>";
      if (live) live.textContent = "Your cart is empty.";
      return;
    }

    var rows = lines.map(function (item) {
      var product = findProduct(item.id);
      var minus = item.qty <= 1 ? " disabled" : "";
      var plus = item.qty >= 10 ? " disabled" : "";
      return (
        '<article class="cart-row">' +
          '<a class="line-media" href="product.html?id=' + esc(product.id) + '">' +
            productMedia(product) +
          "</a>" +
          "<div>" +
            '<h2 class="line-name"><a href="product.html?id=' + esc(product.id) + '">' + esc(product.name) + "</a></h2>" +
            "<p class=\"line-size\">Size " + esc(item.size) + "</p>" +
            '<div class="qty">' +
              '<button type="button" data-action="qty" data-id="' + esc(item.id) + '" data-size="' + esc(item.size) + '" data-delta="-1" aria-label="Decrease quantity of ' + esc(product.name) + ", size " + esc(item.size) + '"' + minus + ">−</button>" +
              '<span aria-label="Quantity">' + item.qty + "</span>" +
              '<button type="button" data-action="qty" data-id="' + esc(item.id) + '" data-size="' + esc(item.size) + '" data-delta="1" aria-label="Increase quantity of ' + esc(product.name) + ", size " + esc(item.size) + '"' + plus + ">+</button>" +
            "</div>" +
            '<button type="button" class="text-btn" data-action="remove" data-id="' + esc(item.id) + '" data-size="' + esc(item.size) + '">Remove</button>' +
          "</div>" +
          '<p class="line-total">' + money(product.price * item.qty) + "</p>" +
        "</article>"
      );
    }).join("");

    var total = lineTotal(lines);
    var count = cartTotalCount(lines);
    root.innerHTML =
      '<div class="cart-layout">' +
        "<div>" + rows + "</div>" +
        '<aside class="summary">' +
          "<h2>Subtotal</h2>" +
          '<p class="summary-total">' + money(total) + "</p>" +
          "<p class=\"fine\">Shipping and tax are not calculated in this preview.</p>" +
          '<a class="btn" href="checkout.html">Checkout</a>' +
          '<a class="text-link" href="shop.html">Continue shopping</a>' +
        "</aside>" +
      "</div>";
    if (live) {
      live.textContent = "Subtotal " + money(total) + ", " + count + (count === 1 ? " item" : " items");
    }
  }

  function readOrder() {
    try {
      var order = JSON.parse(sessionStorage.getItem(ORDER_KEY) || "null");
      if (!order || !order.id || !order.name) return null;
      return order;
    } catch (error) {
      return null;
    }
  }

  function paintSummary(lines) {
    var box = document.querySelector("#summary-lines");
    box.innerHTML = lines.map(function (item) {
      var product = findProduct(item.id);
      return (
        '<p class="summary-line"><span>' + esc(product.name) + " · " + esc(item.size) + " × " + item.qty + "</span><span>" +
        money(product.price * item.qty) + "</span></p>"
      );
    }).join("");
    document.querySelector("#checkout-subtotal").textContent = money(lineTotal(lines));
  }

  function showConfirmation(order) {
    document.querySelector("#checkout-layout").hidden = true;
    document.querySelector("#checkout-empty").hidden = true;
    var panel = document.querySelector("#confirmation");
    panel.hidden = false;
    var count = order.count;
    document.querySelector("#confirmation-copy").textContent =
      "Order " + order.id + " is confirmed for " + order.name + ". " +
      count + (count === 1 ? " piece" : " pieces") + ", " + money(order.total) +
      ". Nothing was charged.";
    panel.focus();
  }

  function renderCheckout() {
    var lines = cartLines();
    var order = readOrder();
    if (order && !lines.length) {
      showConfirmation(order);
      return;
    }
    if (!lines.length) {
      document.querySelector("#checkout-layout").hidden = true;
      document.querySelector("#confirmation").hidden = true;
      document.querySelector("#checkout-empty").hidden = false;
      return;
    }
    sessionStorage.removeItem(ORDER_KEY);
    document.querySelector("#confirmation").hidden = true;
    document.querySelector("#checkout-empty").hidden = true;
    document.querySelector("#checkout-layout").hidden = false;
    paintSummary(lines);
  }

  function initCheckout() {
    var form = document.querySelector("#checkout-form");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      form.classList.add("was-validated");
      if (!form.reportValidity()) return;
      var lines = cartLines();
      if (!lines.length) {
        renderCheckout();
        return;
      }
      var order = {
        id: "HY-" + String(Math.floor(1000 + Math.random() * 9000)),
        name: form.elements.name.value.trim(),
        total: lineTotal(lines),
        count: cartTotalCount(lines)
      };
      form.reset();
      sessionStorage.setItem(ORDER_KEY, JSON.stringify(order));
      localStorage.setItem(CART_KEY, "[]");
      renderCartCount(true);
      renderCheckout();
    });
    renderCheckout();
  }

  function markActiveNav() {
    var params = new URLSearchParams(location.search);
    var category = "";
    var page = document.body.dataset.page;
    if (page === "shop") category = params.get("category") || "";
    if (page === "product") {
      var product = findProduct(params.get("id"));
      category = product ? product.category : "";
    }
    document.querySelectorAll("[data-nav]").forEach(function (link) {
      if (category && link.dataset.nav === category) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function initNav() {
    var button = document.querySelector(".menu-toggle");
    var menu = document.querySelector("#mobile-nav");
    var backdrop = document.querySelector("#nav-backdrop");
    if (!button || !menu || !backdrop) return;

    function setOpen(open, returnFocus) {
      button.setAttribute("aria-expanded", open ? "true" : "false");
      button.setAttribute("aria-label", open ? "Close categories" : "Open categories");
      menu.classList.toggle("is-open", open);
      menu.setAttribute("aria-hidden", open ? "false" : "true");
      backdrop.hidden = !open;
      syncMenuLock();
      if (open) {
        var firstLink = menu.querySelector("a");
        if (firstLink) firstLink.focus();
      } else if (returnFocus) {
        button.focus();
      }
    }

    button.addEventListener("click", function () {
      setOpen(button.getAttribute("aria-expanded") !== "true", false);
    });

    backdrop.addEventListener("click", function () {
      setOpen(false, true);
    });

    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false, false);
    });

    menu.addEventListener("pointerleave", function (event) {
      if (event.pointerType !== "mouse") return;
      if (button.getAttribute("aria-expanded") !== "true") return;
      setOpen(false, false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
        setOpen(false, true);
      }
    });
  }

  function resetTilt(card) {
    card.classList.remove("is-tilting");
    void card.offsetWidth;
    card.style.transform = "";
  }

  function initTilt() {
    var active = null;

    document.addEventListener("pointermove", function (event) {
      var card = event.target instanceof Element ? event.target.closest("[data-tilt]") : null;
      if (!card || !canTilt() || event.pointerType !== "mouse") {
        if (active) {
          resetTilt(active);
          active = null;
        }
        return;
      }
      if (active && active !== card) resetTilt(active);
      active = card;
      var rect = card.getBoundingClientRect();
      var x = (event.clientX - rect.left) / rect.width - 0.5;
      var y = (event.clientY - rect.top) / rect.height - 0.5;
      card.classList.add("is-tilting");
      card.style.transform =
        "rotateX(" + (-y * 11).toFixed(2) + "deg) rotateY(" + (x * 11).toFixed(2) + "deg) translateY(-6px)";
    });

    document.addEventListener("pointerout", function (event) {
      var card = event.target instanceof Element ? event.target.closest("[data-tilt]") : null;
      if (!card || card.contains(event.relatedTarget)) return;
      resetTilt(card);
      if (active === card) active = null;
    });
  }

  function init() {
    renderCartCount(false);
    initNav();
    initTilt();
    var page = document.body.dataset.page;
    if (page === "home") {
      renderHome();
      var header = document.querySelector(".site-header");
      var solidHeader = function () {
        header.classList.toggle("is-solid", window.scrollY > 24);
      };
      solidHeader();
      window.addEventListener("scroll", solidHeader, { passive: true });
    }
    if (page === "shop") initShop();
    if (page === "product") renderProductPage();
    if (page === "cart") renderCart();
    if (page === "checkout") initCheckout();
    markActiveNav();

    document.addEventListener("submit", function (event) {
      if (event.target.id !== "add-form") return;
      event.preventDefault();
      addCurrentProduct(event.target);
    });

    document.addEventListener("change", function (event) {
      if (event.target.name === "size") {
        var error = document.querySelector("#size-error");
        if (error) error.hidden = true;
      }
    });

    document.addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-action]");
      if (!trigger) return;
      var id = trigger.dataset.id;
      var size = trigger.dataset.size;
      if (trigger.dataset.action === "qty") {
        var item = null;
        cartLines().forEach(function (line) {
          if (line.id === id && line.size === size) item = line;
        });
        if (!item) return;
        var next = item.qty + Number(trigger.dataset.delta);
        if (next < 1 || next > 10) return;
        setQty(id, size, next);
      }
      if (trigger.dataset.action === "remove") removeItem(id, size);
    });

    window.addEventListener("storage", function (event) {
      if (event.key !== CART_KEY) return;
      renderCartCount(false);
      if (document.body.dataset.page === "cart") renderCart();
      if (document.body.dataset.page === "checkout") renderCheckout();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
