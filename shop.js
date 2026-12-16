// Main shop controller: flavour switching, flying foil animation, toast & drawer routing

(() => {
  const body = document.body;
  const counterIndex = document.getElementById("counter-index");
  const srTitle = document.getElementById("flavour-sr-title");
  const nameImg = document.getElementById("flavour-name");
  const lineImg = document.getElementById("flavour-line");
  const sealImg = document.getElementById("flavour-seal");
  const descEl = document.getElementById("flavour-desc");
  const qtyVal = document.getElementById("qty-val");
  const addPrice = document.getElementById("add-price");
  const addPriceFill = document.getElementById("add-price-fill");
  const inStockControls = document.getElementById("in-stock-controls");
  const soldoutControls = document.getElementById("soldout-controls");
  const pictureEl = document.getElementById("picture");
  const iceImgs = Array.from(document.querySelectorAll(".ice"));
  const packetBtns = Array.from(document.querySelectorAll(".packet"));
  const basketBtn = document.getElementById("basket-btn");
  const basketCount = document.getElementById("basket-count");
  const addBtn = document.getElementById("add-btn");

  const drawer = document.getElementById("drawer");
  const drawerBody = document.getElementById("drawer-body");
  const drawerBack = document.getElementById("drawer-back");
  const drawerClose = document.getElementById("drawer-close");

  const toastEl = document.getElementById("toast");
  const toastMsg = document.getElementById("toast-msg");
  const toastUndo = document.getElementById("toast-undo");

  let lastFlavourIdx = 0;
  let toastTimer = null;
  const sheetStack = [];

  function renderCounter() {
    const f = store.getActiveFlavour();
    const qty = store.getQty();
    const totalItems = store.getItems().length;

    body.style.setProperty("--bg", f.bg);
    counterIndex.textContent = f.indexLabel;
    srTitle.textContent = f.name;
    nameImg.src = `assets/name${f.id}.svg`;
    lineImg.src = `assets/line${f.id}.svg`;
    sealImg.hidden = !f.bestSeller;
    descEl.textContent = f.desc;

    const priceText = formatMoney(f.price * qty);
    qtyVal.textContent = String(qty);
    addPrice.textContent = priceText;
    if (addPriceFill) addPriceFill.textContent = priceText;
    inStockControls.hidden = f.soldOut;
    soldoutControls.hidden = !f.soldOut;

    iceImgs.forEach(img => {
      img.classList.toggle("shown", Number(img.dataset.idx) === f.id);
    });
    packetBtns.forEach(btn => {
      btn.classList.toggle("active", Number(btn.dataset.idx) === f.id);
    });

    if (f.id !== lastFlavourIdx) {
      const dir = f.id > lastFlavourIdx ? 1 : -1;
      pictureEl.style.transition = "none";
      pictureEl.style.left = `${dir * 38}px`;
      requestAnimationFrame(() => {
        pictureEl.style.transition = "";
        pictureEl.style.left = "0px";
      });
      lastFlavourIdx = f.id;
    }

    basketCount.textContent = String(totalItems);
  }

  function pulseBadge() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    basketCount.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.36)" },
        { transform: "scale(1)" }
      ],
      { duration: 320, easing: "cubic-bezier(.2,.86,.31,1.09)" }
    );
  }

  function flyPacket(flavourId) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pulseBadge();
      return;
    }
    const startRect = addBtn.getBoundingClientRect();
    const endRect = basketBtn.getBoundingClientRect();
    const clone = document.createElement("img");
    clone.src = `assets/foil${flavourId}.webp`;
    clone.alt = "";
    clone.className = "flying";
    clone.style.width = "46px";
    clone.style.height = "82px";
    clone.style.left = `${startRect.left + startRect.width / 2 - 23}px`;
    clone.style.top = `${startRect.top + startRect.height / 2 - 41}px`;
    document.body.appendChild(clone);

    const dx = (endRect.left + endRect.width / 2) - (startRect.left + startRect.width / 2);
    const dy = (endRect.top + endRect.height / 2) - (startRect.top + startRect.height / 2);

    const anim = clone.animate(
      [
        { transform: "translate(0, 0) scale(1) rotate(-8deg)", opacity: 1 },
        { transform: `translate(${dx * 0.45}px, ${dy - 60}px) scale(.85) rotate(8deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy}px) scale(.3) rotate(16deg)`, opacity: 0 }
      ],
      { duration: 520, easing: "cubic-bezier(.2,.75,.24,1)" }
    );
    anim.onfinish = () => {
      clone.remove();
      pulseBadge();
    };
  }

  function showToast(message, allowUndo = false) {
    toastMsg.textContent = message;
    toastUndo.hidden = !allowUndo || !store.canUndo();
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3600);
  }

  function renderDrawerSheet(sheet) {
    drawerBack.hidden = sheetStack.length <= 1;
    if (sheet.name === "flavours") drawerBody.innerHTML = views.flavours();
    else if (sheet.name === "story") drawerBody.innerHTML = views.story();
    else if (sheet.name === "delivery") drawerBody.innerHTML = views.delivery();
    else if (sheet.name === "ingredients") drawerBody.innerHTML = views.ingredients(sheet.id ?? store.getActiveIndex());
    else if (sheet.name === "box-ingredients") drawerBody.innerHTML = views.boxIngredients();
    else if (sheet.name === "box") drawerBody.innerHTML = views.box();
  }

  function openDrawer(name, id = null) {
    sheetStack.length = 0;
    sheetStack.push({ name, id });
    renderDrawerSheet(sheetStack[0]);
    body.classList.add("drawer-open");
    if (!drawer.open) drawer.showModal();
  }

  function pushDrawer(name, id = null) {
    const next = { name, id };
    sheetStack.push(next);
    renderDrawerSheet(next);
  }

  function closeDrawer() {
    body.classList.remove("drawer-open");
    if (drawer.open) drawer.close();
    sheetStack.length = 0;
  }

  // Subscribe to store updates
  store.subscribe(() => {
    renderCounter();
    if (drawer.open && sheetStack.length > 0) {
      renderDrawerSheet(sheetStack[sheetStack.length - 1]);
    }
  });

  // Hero controls
  document.getElementById("brand-home").addEventListener("click", e => {
    e.preventDefault();
    store.setActiveIndex(0);
    closeDrawer();
  });

  document.getElementById("qty-minus").addEventListener("click", () => store.setQty(store.getQty() - 1));
  document.getElementById("qty-plus").addEventListener("click", () => store.setQty(store.getQty() + 1));

  let pressTimer = null;
  addBtn.addEventListener("pointerdown", e => {
    if (e.pointerType === "mouse") return;
    clearTimeout(pressTimer);
    addBtn.dataset.pressed = "true";
  });
  const releasePress = e => {
    if (e.pointerType === "mouse") return;
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => { addBtn.dataset.pressed = "false"; }, 450);
  };
  addBtn.addEventListener("pointerup", releasePress);
  addBtn.addEventListener("pointercancel", releasePress);

  addBtn.addEventListener("click", () => {
    const f = store.getActiveFlavour();
    const qty = store.getQty();
    const added = store.addFlavour(f.id, qty);
    if (added > 0) {
      flyPacket(f.id);
      showToast(`Added ${added} × ${f.name} to your box`, true);
      store.setQty(1);
    } else {
      showToast("Your box is full (18 bars max)", false);
    }
  });

  document.getElementById("try-alt-btn").addEventListener("click", () => store.setActiveIndex(1));
  document.getElementById("prev-btn").addEventListener("click", () => store.setActiveIndex(store.getActiveIndex() - 1));
  document.getElementById("next-btn").addEventListener("click", () => store.setActiveIndex(store.getActiveIndex() + 1));

  packetBtns.forEach(btn => {
    btn.addEventListener("click", () => store.setActiveIndex(Number(btn.dataset.idx)));
  });

  // Top nav & drawer triggers
  document.querySelectorAll("[data-drawer]").forEach(el => {
    el.addEventListener("click", () => openDrawer(el.dataset.drawer));
  });

  document.getElementById("menu-btn").addEventListener("click", () => openDrawer("flavours"));
  drawerClose.addEventListener("click", closeDrawer);
  drawerBack.addEventListener("click", () => {
    if (sheetStack.length > 1) {
      sheetStack.pop();
      renderDrawerSheet(sheetStack[sheetStack.length - 1]);
    }
  });

  drawer.addEventListener("click", e => {
    if (e.target === drawer) closeDrawer();
  });
  drawer.addEventListener("cancel", () => body.classList.remove("drawer-open"));

  // Delegated drawer interactions
  drawerBody.addEventListener("click", e => {
    const pick = e.target.closest("[data-pick-flavour]");
    if (pick) {
      store.setActiveIndex(Number(pick.dataset.pickFlavour));
      closeDrawer();
      return;
    }
    const navSheet = e.target.closest("[data-nav-sheet]");
    if (navSheet) {
      openDrawer(navSheet.dataset.navSheet);
      return;
    }
    const pushSheet = e.target.closest("[data-push-sheet]");
    if (pushSheet) {
      pushDrawer(pushSheet.dataset.pushSheet);
      return;
    }
    const quickAdd = e.target.closest("[data-quick-add]");
    if (quickAdd) {
      const id = Number(quickAdd.dataset.quickAdd);
      const added = store.addFlavour(id, 1);
      if (added > 0) showToast(`Added ${FLAVOURS[id].name} to your box`, true);
      openDrawer("box");
      return;
    }
    const sizeBtn = e.target.closest("[data-box-size]");
    if (sizeBtn) {
      store.setBoxSize(Number(sizeBtn.dataset.boxSize));
      return;
    }
    const removeSlot = e.target.closest("[data-remove-slot]");
    if (removeSlot) {
      store.removeSlot(Number(removeSlot.dataset.removeSlot));
      return;
    }
    if (e.target.closest("[data-fill-slot]")) {
      const f = store.getActiveFlavour();
      if (!f.soldOut) store.addFlavour(f.id, 1);
      else openDrawer("flavours");
      return;
    }
    const boxMinus = e.target.closest("[data-box-minus]");
    if (boxMinus) {
      store.removeOneFlavour(Number(boxMinus.dataset.boxMinus));
      return;
    }
    const boxPlus = e.target.closest("[data-box-plus]");
    if (boxPlus) {
      store.addFlavour(Number(boxPlus.dataset.boxPlus), 1);
      return;
    }
    const preset = e.target.closest("[data-note-preset]");
    if (preset) {
      store.setGiftNote(preset.dataset.notePreset);
      return;
    }
    const action = e.target.closest("[data-box-action]");
    if (action) {
      const type = action.dataset.boxAction;
      if (type === "fill") store.fillRemaining();
      else if (type === "remix") store.remixBox();
      else if (type === "undo") store.undo();
      else if (type === "clear") store.clearBox();
      else if (type === "checkout") {
        showToast("Preview order ready! Nothing was charged or sent.", false);
        closeDrawer();
      }
    }
  });

  drawerBody.addEventListener("input", e => {
    if (e.target && e.target.id === "gift-note-input") {
      // Update state silently without full re-render on each keystroke
      const val = e.target.value.slice(0, 80);
      localStorage.setItem("fruup_box_v1", JSON.stringify({
        boxSize: store.getBoxSize(),
        items: store.getItems(),
        giftNote: val
      }));
    }
  });

  toastUndo.addEventListener("click", () => {
    if (store.undo()) {
      toastEl.hidden = true;
    }
  });

  document.addEventListener("keydown", e => {
    if (drawer.open) return;
    if (e.key === "ArrowLeft") store.setActiveIndex(store.getActiveIndex() - 1);
    else if (e.key === "ArrowRight") store.setActiveIndex(store.getActiveIndex() + 1);
  });

  renderCounter();
})();
