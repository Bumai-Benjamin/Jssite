const products = {
  hoodie: {
    type: "Hoodie",
    title: "Heavy Oversized Hoodie",
    price: "$88",
    image: "assets/hoodie-model-new.png",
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
    image: "assets/zip-hoodie-model.png",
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
    image: "assets/tee-model-new.png",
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
const quickviewType = document.querySelector("#quickviewType");
const quickviewTitle = document.querySelector("#quickviewTitle");
const quickviewPrice = document.querySelector("#quickviewPrice");
const quickviewImage = document.querySelector("#quickviewImage");
const quickviewSpecs = document.querySelector("#quickviewSpecs");
const contactForm = document.querySelector("[data-contact-form]");
const contactStatus = document.querySelector("[data-contact-status]");
let bagItems = 0;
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

const openProduct = (productKey) => {
  const product = products[productKey] || products.hoodie;
  activeProduct = productKey;
  quickviewType.textContent = product.type;
  quickviewTitle.textContent = product.title;
  quickviewPrice.textContent = product.price;
  quickviewImage.src = product.image;
  quickviewImage.alt = product.title;
  quickviewSpecs.innerHTML = "";

  product.specs.forEach((spec) => {
    const item = document.createElement("li");
    item.textContent = spec;
    quickviewSpecs.appendChild(item);
  });

  document.querySelectorAll(".size-grid button").forEach((button, index) => {
    button.classList.toggle("is-selected", index === 1);
  });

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
    bagItems += 1;
    bagCount.textContent = bagItems;
    const title = products[activeProduct]?.title || "Product";
    document.querySelector("[data-add-bag]").textContent = `${title} added`;

    window.setTimeout(() => {
      document.querySelector("[data-add-bag]").textContent = "Add to bag";
    }, 900);
  });
};

const bindMenu = () => {
  document.querySelector("[data-menu-open]").addEventListener("click", () => setMenuOpen(true));
  document.querySelector("[data-menu-close]").addEventListener("click", () => setMenuOpen(false));
};

const setContactStatus = (message, tone = "neutral") => {
  if (!contactStatus) {
    return;
  }

  contactStatus.textContent = message;
  contactStatus.dataset.tone = tone;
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

      runPageTransition(() => {
        target.scrollIntoView({ behavior: "auto", block: "start" });
        history.pushState(null, "", targetId);
      });
    });
  });
};

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setMenuOpen(false);
    setQuickviewOpen(false);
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
  bindContactForm();
});
