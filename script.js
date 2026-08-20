const products = {
  hoodie: {
    type: "Hoodie",
    title: "Heavy Oversized Hoodie",
    price: "$88",
    status: "Drop 001 / Waitlist open",
    image: "assets/hoodie-model-new.png",
    description: "A heavyweight pullover with a boxy cropped body, dense fleece, and enough structure to hold its shape through daily wear.",
    gallery: [
      { src: "assets/hoodie-model-new.png", label: "Model" },
      { src: "assets/hoodie-product.png", label: "Product" },
      { src: "assets/Hoodiefloat.png", label: "Floating view" },
    ],
    swatches: [
      { label: "Black", value: "#050505" },
      { label: "Heather", value: "#b8b8b3" },
      { label: "Brown", value: "#705744" },
      { label: "Charcoal", value: "#1f2022" },
    ],
    meta: [
      ["Fabric", "300-350 GSM fleece"],
      ["Fit", "Oversized cropped"],
      ["Color", "Black first run"],
      ["Status", "Coming soon"],
    ],
    specs: [
      "80% cotton / 20% polyester",
      "300-350 GSM heavyweight fleece",
      "Oversized fit, slightly cropped",
      "Double layer hood",
      "Kangaroo pocket",
    ],
  },
  jacket: {
    type: "Jacket",
    title: "Zip Hooded Jacket",
    price: "$112",
    status: "Drop 001 / Waitlist open",
    image: "assets/zip-hoodie-model.png",
    description: "A clean zip layer with a structured hood, front metal zipper, and a relaxed boxy profile for daily rotation.",
    gallery: [
      { src: "assets/zip-hoodie-model.png", label: "Model" },
      { src: "assets/zip-hoodie-product.png", label: "Product" },
      { src: "assets/jacketfloat.png", label: "Floating view" },
    ],
    swatches: [
      { label: "Black", value: "#050505" },
      { label: "Charcoal", value: "#242625" },
      { label: "Olive", value: "#545946" },
    ],
    meta: [
      ["Fabric", "280-320 GSM"],
      ["Fit", "Boxy relaxed"],
      ["Hardware", "Metal zipper"],
      ["Status", "Coming soon"],
    ],
    specs: [
      "60% cotton / 40% polyester or cotton twill",
      "280-320 GSM",
      "Boxy relaxed fit",
      "Front metal zipper",
      "Structured hood",
    ],
  },
  tee: {
    type: "Tee",
    title: "Core Structured Tee",
    price: "$48",
    status: "Drop 001 / Waitlist open",
    image: "assets/tee-model-new.png",
    description: "A heavyweight cropped tee with dropped shoulders, a clean collar, and a structured body that sits sharp on its own.",
    gallery: [
      { src: "assets/tee-model-new.png", label: "Model" },
      { src: "assets/tee-product.png", label: "Product" },
      { src: "assets/Blackteefloat.png", label: "Floating view" },
    ],
    swatches: [
      { label: "Black", value: "#050505" },
      { label: "Cream", value: "#f4f2ec" },
      { label: "Heather", value: "#b8b8b3" },
      { label: "Olive", value: "#545946" },
    ],
    meta: [
      ["Fabric", "240-260 GSM cotton"],
      ["Fit", "Structured oversized"],
      ["Collar", "Self fabric"],
      ["Status", "Coming soon"],
    ],
    specs: [
      "100% cotton",
      "240-260 GSM",
      "Oversized fit with structured body",
      "Clean self fabric collar",
      "Dropped shoulders",
    ],
  },
};

const loaderCount = document.querySelector("#loaderCount");
const cursorPreview = document.querySelector("#cursorPreview");
const pageTransition = document.querySelector("#pageTransition");
const menu = document.querySelector("[data-menu]");
const quickview = document.querySelector("[data-quickview]");
const bagCount = document.querySelector("#bagCount");
const cart = document.querySelector("[data-cart]");
const cartItemsEl = document.querySelector("[data-cart-items]");
const cartEmptyEl = document.querySelector("[data-cart-empty]");
const cartSubtotalEl = document.querySelector("[data-cart-subtotal]");
const cartCheckoutForm = document.querySelector("[data-cart-checkout-form]");
const cartCheckoutStatus = document.querySelector("[data-cart-checkout-status]");
const orderSummaryInput = document.querySelector("[data-order-summary]");
const orderTotalInput = document.querySelector("[data-order-total]");
const quickviewType = document.querySelector("#quickviewType");
const quickviewTitle = document.querySelector("#quickviewTitle");
const quickviewPrice = document.querySelector("#quickviewPrice");
const quickviewImage = document.querySelector("#quickviewImage");
const quickviewStatus = document.querySelector("#quickviewStatus");
const quickviewDescription = document.querySelector("#quickviewDescription");
const quickviewSpecs = document.querySelector("#quickviewSpecs");
const quickviewThumbs = document.querySelector("[data-quickview-thumbs]");
const quickviewSwatches = document.querySelector("[data-quickview-swatches]");
const quickviewMeta = document.querySelector("[data-quickview-meta]");
const contactForm = document.querySelector("[data-contact-form]");
const contactStatus = document.querySelector("[data-contact-status]");
const waitlistForm = document.querySelector("[data-waitlist-form]");
const waitlistStatus = document.querySelector("[data-waitlist-status]");
const waitlistProduct = document.querySelector("[data-waitlist-product]");
let cartItems = [];
let activeProduct = "hoodie";
let transitionRunning = false;

const padCount = (value) => String(value).padStart(3, "0");

const runLoader = () => {
  const duration = 1500;
  const start = performance.now();

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    loaderCount.textContent = padCount(Math.round(eased * 100));

    if (progress < 1) {
      requestAnimationFrame(tick);
      return;
    }

    window.setTimeout(() => {
      document.body.classList.add("is-loaded");
    }, 180);
  };

  requestAnimationFrame(tick);
};

const revealOnScroll = () => {
  const targets = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    targets.forEach((target) => target.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  targets.forEach((target) => observer.observe(target));
};

const setMenuOpen = (isOpen) => {
  menu.classList.toggle("is-open", isOpen);
  menu.setAttribute("aria-hidden", String(!isOpen));
  document.body.classList.toggle("menu-open", isOpen);
};

const setQuickviewOpen = (isOpen) => {
  quickview.classList.toggle("is-open", isOpen);
  quickview.setAttribute("aria-hidden", String(!isOpen));
  document.body.classList.toggle("quickview-open", isOpen);
};

const setCartOpen = (isOpen) => {
  if (!cart) {
    return;
  }

  cart.classList.toggle("is-open", isOpen);
  cart.setAttribute("aria-hidden", String(!isOpen));
  document.body.classList.toggle("cart-open", isOpen);
};

const parsePrice = (priceText) => Number(String(priceText).replace(/[^0-9.]/g, "")) || 0;

const formatPrice = (amount) => `$${amount % 1 === 0 ? amount : amount.toFixed(2)}`;

const loadCart = () => {
  try {
    const saved = JSON.parse(window.localStorage.getItem("juviesCart") || "[]");
    cartItems = Array.isArray(saved) ? saved : [];
  } catch (error) {
    cartItems = [];
  }
};

const saveCart = () => {
  window.localStorage.setItem("juviesCart", JSON.stringify(cartItems));
};

const addToCart = (productKey, size, color) => {
  const product = products[productKey];

  if (!product) {
    return;
  }

  const key = `${productKey}__${size}__${color}`;
  const existing = cartItems.find((item) => item.key === key);

  if (existing) {
    existing.qty += 1;
  } else {
    cartItems.push({
      key,
      productKey,
      title: product.title,
      price: parsePrice(product.price),
      image: product.image,
      size,
      color,
      qty: 1,
    });
  }

  saveCart();
  renderCart();
};

const updateCartQty = (key, delta) => {
  const item = cartItems.find((entry) => entry.key === key);

  if (!item) {
    return;
  }

  item.qty += delta;

  if (item.qty <= 0) {
    cartItems = cartItems.filter((entry) => entry.key !== key);
  }

  saveCart();
  renderCart();
};

const removeFromCart = (key) => {
  cartItems = cartItems.filter((entry) => entry.key !== key);
  saveCart();
  renderCart();
};

const renderCart = () => {
  if (!cartItemsEl) {
    return;
  }

  cartItemsEl.innerHTML = "";

  cartItems.forEach((item) => {
    const row = document.createElement("div");
    row.className = "cart-item";
    row.dataset.key = item.key;

    const image = document.createElement("img");
    image.className = "cart-item__image";
    image.src = item.image;
    image.alt = "";

    const info = document.createElement("div");
    info.className = "cart-item__info";
    info.innerHTML = `
      <span class="cart-item__title">${item.title}</span>
      <span class="cart-item__variant">${item.size} / ${item.color}</span>
      <span class="cart-item__price">${formatPrice(item.price)}</span>
    `;

    const controls = document.createElement("div");
    controls.className = "cart-item__controls";
    controls.innerHTML = `
      <div class="cart-item__qty">
        <button type="button" data-qty-decrease aria-label="Decrease quantity">-</button>
        <span>${item.qty}</span>
        <button type="button" data-qty-increase aria-label="Increase quantity">+</button>
      </div>
      <button type="button" class="cart-item__remove" data-remove-item>Remove</button>
    `;

    controls.querySelector("[data-qty-decrease]").addEventListener("click", () => updateCartQty(item.key, -1));
    controls.querySelector("[data-qty-increase]").addEventListener("click", () => updateCartQty(item.key, 1));
    controls.querySelector("[data-remove-item]").addEventListener("click", () => removeFromCart(item.key));

    row.append(image, info, controls);
    cartItemsEl.appendChild(row);
  });

  if (cartEmptyEl) {
    cartEmptyEl.style.display = cartItems.length ? "none" : "block";
  }

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);

  if (cartSubtotalEl) {
    cartSubtotalEl.textContent = formatPrice(subtotal);
  }

  if (bagCount) {
    bagCount.textContent = totalQty;
  }

  if (orderSummaryInput) {
    orderSummaryInput.value = cartItems
      .map((item) => `${item.qty}x ${item.title} (${item.size} / ${item.color}) - ${formatPrice(item.price * item.qty)}`)
      .join("\n");
  }

  if (orderTotalInput) {
    orderTotalInput.value = formatPrice(subtotal);
  }
};

const runPageTransition = (callback) => {
  if (!pageTransition || transitionRunning || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    callback();
    return;
  }

  transitionRunning = true;
  pageTransition.classList.remove("is-active");
  void pageTransition.offsetWidth;
  pageTransition.classList.add("is-active");

  window.setTimeout(callback, 420);
  window.setTimeout(() => {
    pageTransition.classList.remove("is-active");
    transitionRunning = false;
  }, 1120);
};

const setQuickviewImage = (image, title) => {
  quickviewImage.src = image.src;
  quickviewImage.alt = `${title} ${image.label.toLowerCase()} view`;

  quickviewThumbs.querySelectorAll("button").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.image === image.src);
  });
};

const openProduct = (productKey) => {
  const product = products[productKey] || products.hoodie;
  activeProduct = productKey;
  quickviewType.textContent = product.type;
  quickviewTitle.textContent = product.title;
  quickviewPrice.textContent = product.price;
  quickviewStatus.textContent = product.status;
  quickviewDescription.textContent = product.description;
  quickviewSpecs.innerHTML = "";
  quickviewThumbs.innerHTML = "";
  quickviewSwatches.innerHTML = "";
  quickviewMeta.innerHTML = "";

  const gallery = product.gallery?.length ? product.gallery : [{ src: product.image, label: "Product" }];

  gallery.forEach((image, index) => {
    const button = document.createElement("button");
    const thumbnail = document.createElement("img");
    button.type = "button";
    button.dataset.image = image.src;
    button.setAttribute("aria-label", `${product.title} ${image.label} view`);
    button.classList.toggle("is-active", index === 0);
    thumbnail.src = image.src;
    thumbnail.alt = "";
    button.appendChild(thumbnail);
    button.addEventListener("click", () => setQuickviewImage(image, product.title));
    quickviewThumbs.appendChild(button);
  });

  setQuickviewImage(gallery[0], product.title);

  product.swatches.forEach((swatch, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.title = swatch.label;
    button.style.setProperty("--swatch", swatch.value);
    button.classList.toggle("is-active", index === 0);
    button.addEventListener("click", () => {
      quickviewSwatches.querySelectorAll("button").forEach((swatchButton) => {
        swatchButton.classList.remove("is-active");
      });
      button.classList.add("is-active");
    });
    quickviewSwatches.appendChild(button);
  });

  product.specs.forEach((spec) => {
    const item = document.createElement("li");
    item.textContent = spec;
    quickviewSpecs.appendChild(item);
  });

  product.meta.forEach(([label, value]) => {
    const item = document.createElement("span");
    const labelNode = document.createElement("strong");
    labelNode.textContent = label;
    item.append(labelNode, value);
    quickviewMeta.appendChild(item);
  });

  document.querySelectorAll(".size-grid button").forEach((button, index) => {
    button.classList.toggle("is-selected", index === 1);
  });

  setCartOpen(false);
  setQuickviewOpen(true);
};

const bindProductCards = () => {
  document.querySelectorAll("[data-open-product]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      runPageTransition(() => openProduct(trigger.dataset.openProduct));
    });
  });
};

const bindCursorDot = () => {
  if (!cursorPreview || window.matchMedia("(pointer: coarse)").matches) {
    return;
  }

  let dotX = 0;
  let dotY = 0;
  let targetX = 0;
  let targetY = 0;
  let hasMoved = false;

  const moveDot = () => {
    dotX += (targetX - dotX) * 0.22;
    dotY += (targetY - dotY) * 0.22;
    cursorPreview.style.transform = `translate3d(${dotX - 7}px, ${dotY - 7}px, 0)`;
    requestAnimationFrame(moveDot);
  };

  window.addEventListener("mousemove", (event) => {
    targetX = event.clientX;
    targetY = event.clientY;

    if (!hasMoved) {
      dotX = targetX;
      dotY = targetY;
      hasMoved = true;
      cursorPreview.classList.add("is-visible");
      moveDot();
    }
  });

  document.addEventListener("mouseleave", () => cursorPreview.classList.remove("is-visible"));
  document.addEventListener("mouseenter", () => {
    if (hasMoved) {
      cursorPreview.classList.add("is-visible");
    }
  });
};

const goToWaitlist = (productKey = activeProduct) => {
  if (waitlistProduct && products[productKey]) {
    waitlistProduct.value = productKey;
  }

  setQuickviewOpen(false);
  runPageTransition(() => {
    document.querySelector("#waitlist")?.scrollIntoView({ behavior: "auto", block: "start" });
    history.pushState(null, "", "#waitlist");
  });
};

const bindQuickview = () => {
  document.querySelectorAll("[data-close-product]").forEach((button) => {
    button.addEventListener("click", () => setQuickviewOpen(false));
  });

  document.querySelectorAll(".size-grid button").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".size-grid button").forEach((sizeButton) => {
        sizeButton.classList.remove("is-selected");
      });
      button.classList.add("is-selected");
    });
  });

  document.querySelector("[data-add-bag]").addEventListener("click", () => {
    const product = products[activeProduct];

    if (!product) {
      return;
    }

    const sizeButton = document.querySelector(".size-grid button.is-selected");
    const size = sizeButton ? sizeButton.textContent.trim() : "M";
    const swatchButton = quickviewSwatches.querySelector("button.is-active");
    const color = swatchButton?.title || product.swatches[0]?.label || "Black";

    addToCart(activeProduct, size, color);

    const addButton = document.querySelector("[data-add-bag]");
    addButton.textContent = `${product.title} added`;

    window.setTimeout(() => {
      addButton.textContent = "Add to bag";
    }, 900);
  });

  document.querySelector("[data-notify-product]").addEventListener("click", () => {
    goToWaitlist(activeProduct);
  });
};

const bindMenu = () => {
  document.querySelector("[data-menu-open]").addEventListener("click", () => setMenuOpen(true));
  document.querySelector("[data-menu-close]").addEventListener("click", () => setMenuOpen(false));
};

const setCartCheckoutStatus = (message, tone = "neutral") => {
  if (!cartCheckoutStatus) {
    return;
  }

  cartCheckoutStatus.textContent = message;
  cartCheckoutStatus.dataset.tone = tone;
};

const bindCart = () => {
  document.querySelector("[data-bag]")?.addEventListener("click", () => {
    setQuickviewOpen(false);
    setCartOpen(true);
  });
  document.querySelectorAll("[data-close-cart]").forEach((button) => {
    button.addEventListener("click", () => setCartOpen(false));
  });
};

const bindCartCheckoutForm = () => {
  if (!cartCheckoutForm) {
    return;
  }

  cartCheckoutForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!cartItems.length) {
      setCartCheckoutStatus("Your bag is empty.", "error");
      return;
    }

    const formData = new FormData(cartCheckoutForm);
    const submitButton = cartCheckoutForm.querySelector("button[type='submit']");

    if (formData.get("company")) {
      cartCheckoutForm.reset();
      setCartCheckoutStatus("Order received.", "success");
      return;
    }

    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim().toLowerCase();
    const phone = String(formData.get("phone") || "").trim() || null;
    const address = String(formData.get("address") || "").trim();
    const city = String(formData.get("city") || "").trim();
    const postalCode = String(formData.get("postal_code") || "").trim();
    const country = String(formData.get("country") || "").trim();
    const consent = formData.get("consent") === "on";

    if (name.length < 2 || name.length > 120) {
      setCartCheckoutStatus("Please enter your name.", "error");
      return;
    }

    if (email.length < 5 || email.length > 254 || !email.includes("@")) {
      setCartCheckoutStatus("Please enter a valid email address.", "error");
      return;
    }

    if (!address || !city || !postalCode || !country) {
      setCartCheckoutStatus("Please complete your shipping address.", "error");
      return;
    }

    if (!consent) {
      setCartCheckoutStatus("Please agree to be contacted about this order.", "error");
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Placing order";
    setCartCheckoutStatus("Placing order...");

    const subtotalCents = cartItems.reduce((sum, item) => sum + Math.round(item.price * 100) * item.qty, 0);

    try {
      if (!window.juviesSupabaseReady || !window.juviesSupabase) {
        throw new Error("Supabase is not connected.");
      }

      const orderId = crypto.randomUUID();
      const { error: orderError } = await window.juviesSupabase.from("orders").insert({
        id: orderId,
        customer_name: name,
        customer_email: email,
        currency: "usd",
        subtotal_cents: subtotalCents,
        total_cents: subtotalCents,
        shipping_address: { address, city, postal_code: postalCode, country, phone },
        metadata: { source: "cart-checkout", page_url: window.location.href },
      });

      if (orderError) {
        throw new Error(orderError.message);
      }
      const itemsPayload = cartItems.map((item) => ({
        order_id: orderId,
        product_name: item.title,
        size: item.size,
        color: item.color,
        quantity: item.qty,
        unit_price_cents: Math.round(item.price * 100),
        total_price_cents: Math.round(item.price * 100) * item.qty,
      }));

      const { error: itemsError } = await window.juviesSupabase.from("order_items").insert(itemsPayload);

      if (itemsError) {
        throw new Error(itemsError.message);
      }

      try {
        await fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams(formData).toString(),
        });
      } catch (netlifyError) {
        console.warn("[Netlify form mirror failed]", netlifyError);
      }

      cartItems = [];
      saveCart();
      renderCart();
      cartCheckoutForm.reset();
      setCartCheckoutStatus("Order received. We'll email you shortly.", "success");
    } catch (error) {
      console.error("[Order submission error]", error);
      setCartCheckoutStatus("Could not place order. Please try again.", "error");
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Place order";
    }
  });
};

const setContactStatus = (message, tone = "neutral") => {
  if (!contactStatus) {
    return;
  }

  contactStatus.textContent = message;
  contactStatus.dataset.tone = tone;
};

const setWaitlistStatus = (message, tone = "neutral") => {
  if (!waitlistStatus) {
    return;
  }

  waitlistStatus.textContent = message;
  waitlistStatus.dataset.tone = tone;
};

const bindWaitlistForm = () => {
  if (!waitlistForm) {
    return;
  }

  waitlistForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(waitlistForm);
    const submitButton = waitlistForm.querySelector("button[type='submit']");
    const productKey = String(formData.get("product") || "hoodie");
    const product = products[productKey] || products.hoodie;
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim().toLowerCase();
    const size = String(formData.get("size") || "M").trim();
    const consent = formData.get("consent") === "on";

    if (formData.get("company")) {
      waitlistForm.reset();
      setWaitlistStatus("You're on the list.", "success");
      return;
    }

    if (name.length < 2 || name.length > 120) {
      setWaitlistStatus("Please enter your name.", "error");
      return;
    }

    if (email.length < 5 || email.length > 254 || !email.includes("@")) {
      setWaitlistStatus("Please enter a valid email address.", "error");
      return;
    }

    if (!consent) {
      setWaitlistStatus("Please agree to receive Drop 001 updates.", "error");
      return;
    }

    const message = `Drop 001 waitlist request: ${product.title}, size ${size}.`;
    const payload = {
      name,
      email,
      phone: null,
      subject: "Drop 001 waitlist",
      message,
      consent,
      page_url: window.location.href,
      user_agent: window.navigator.userAgent,
    };

    submitButton.disabled = true;
    submitButton.textContent = "Joining";
    setWaitlistStatus("Joining waitlist...");

    if (!window.juviesSupabaseReady || !window.juviesSupabase) {
      const saved = JSON.parse(window.localStorage.getItem("juviesWaitlist") || "[]");
      saved.push({ ...payload, created_at: new Date().toISOString() });
      window.localStorage.setItem("juviesWaitlist", JSON.stringify(saved));
      waitlistForm.reset();
      if (waitlistProduct) {
        waitlistProduct.value = productKey;
      }
      submitButton.disabled = false;
      submitButton.textContent = "Join waitlist";
      setWaitlistStatus(`You're on the ${product.title} waitlist.`, "success");
      return;
    }

    const { error } = await window.juviesSupabase.from("contact_messages").insert(payload);

    submitButton.disabled = false;
    submitButton.textContent = "Join waitlist";

    if (error) {
      setWaitlistStatus("Could not join waitlist. Check your Supabase setup.", "error");
      return;
    }

    waitlistForm.reset();
    if (waitlistProduct) {
      waitlistProduct.value = productKey;
    }
    setWaitlistStatus(`You're on the ${product.title} waitlist.`, "success");
  });
};

const bindContactForm = () => {
  if (!contactForm) {
    return;
  }

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);
    const submitButton = contactForm.querySelector("button[type='submit']");

    if (formData.get("company")) {
      contactForm.reset();
      setContactStatus("Message sent.");
      return;
    }

    if (!window.juviesSupabaseReady || !window.juviesSupabase) {
      setContactStatus("Supabase is not connected yet. Add your URL and anon key in supabase-config.js.", "error");
      return;
    }

    const payload = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim().toLowerCase(),
      phone: String(formData.get("phone") || "").trim() || null,
      subject: String(formData.get("subject") || "General").trim(),
      message: String(formData.get("message") || "").trim(),
      consent: formData.get("consent") === "on",
      page_url: window.location.href,
      user_agent: window.navigator.userAgent,
    };

    // Validate RLS policy requirements before sending
    if (!payload.name || !payload.email || !payload.message || !payload.consent) {
      setContactStatus("Please complete the required fields.", "error");
      return;
    }

    // Check RLS policy constraints
    if (payload.name.length < 2 || payload.name.length > 120) {
      setContactStatus("Name must be between 2 and 120 characters.", "error");
      return;
    }

    if (payload.email.length < 5 || payload.email.length > 254 || !payload.email.includes("@")) {
      setContactStatus("Please enter a valid email address.", "error");
      return;
    }

    if (payload.message.length < 5 || payload.message.length > 4000) {
      setContactStatus("Message must be between 5 and 4000 characters.", "error");
      return;
    }

    if (!payload.consent) {
      setContactStatus("You must agree to the consent statement.", "error");
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Sending";
    setContactStatus("Sending message...");

    const { error } = await window.juviesSupabase.from("contact_messages").insert(payload);

    submitButton.disabled = false;
    submitButton.textContent = "Send message";

    if (error) {
      let userMessage = "Could not send message. Check your Supabase setup.";
      
      if (error.message.includes("new row violates row level security policy")) {
        userMessage = "Form data doesn't meet security requirements. Check all fields are valid.";
      } else if (error.message.includes("permission denied")) {
        userMessage = "You don't have permission to submit this form. Check your Supabase RLS policies.";
      } else if (error.status === 401 || error.message.includes("Unauthorized")) {
        userMessage = "Supabase authentication failed. Check your API key in supabase-config.js.";
      }
      
      console.error("[RLS Error Details]", error);
      setContactStatus(userMessage, "error");
      return;
    }

    contactForm.reset();
    setContactStatus("Message sent. We'll get back to you soon.", "success");
  });
};

const bindPageLinks = () => {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") {
        return;
      }

      const target = targetId === "#top" ? document.querySelector("#top") : document.querySelector(targetId);

      if (!target) {
        return;
      }

      event.preventDefault();
      setMenuOpen(false);
      setQuickviewOpen(false);
      setCartOpen(false);

      runPageTransition(() => {
        target.scrollIntoView({ behavior: "auto", block: "start" });
        history.pushState(null, "", targetId);
      });
    });
  });
};

const scrollToInitialHash = () => {
  if (!window.location.hash || window.location.hash === "#top") {
    return;
  }

  window.setTimeout(() => {
    try {
      document.querySelector(window.location.hash)?.scrollIntoView({ behavior: "auto", block: "start" });
    } catch (error) {
      console.warn("Could not scroll to initial section:", error);
    }
  }, 240);
};

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setMenuOpen(false);
    setQuickviewOpen(false);
    setCartOpen(false);
  }
});

window.addEventListener("load", () => {
  if (new URLSearchParams(window.location.search).has("skipLoader")) {
    loaderCount.textContent = "100";
    document.body.classList.add("is-loaded", "skip-loader");
    document.querySelectorAll(".reveal").forEach((target) => target.classList.add("is-visible"));
  } else {
    runLoader();
  }
  revealOnScroll();
  bindMenu();
  bindPageLinks();
  bindProductCards();
  bindCursorDot();
  bindQuickview();
  loadCart();
  renderCart();
  bindCart();
  bindCartCheckoutForm();
  bindWaitlistForm();
  bindContactForm();
  scrollToInitialHash();
});
