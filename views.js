// Drawer sheet templates for Flavours, Our story, Delivery, Ingredients, and My box

const formatMoney = n => "£" + n.toFixed(2);

function formatDeliveryDate(daysAhead) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}

const views = {
  flavours() {
    const active = store.getActiveIndex();
    const rows = FLAVOURS.map(f => `
      <button type="button" class="flavour-row ${f.id === active ? "current" : ""}" data-pick-flavour="${f.id}">
        <img src="assets/foil${f.id}.webp" alt="">
        <span>
          <strong>${f.name}</strong>
          <small>${f.soldOut ? "Small batch resting" : f.desc}</small>
        </span>
        <span class="price-pill">${f.soldOut ? "Sold out" : formatMoney(f.price)}</span>
      </button>
    `).join("");

    return `
      <div class="sheet">
        <div class="cut-head">${cut("FLAVOURS")}</div>
        <p class="drawer-lead">Five small-batch fruit ices, churned with real purée and dipped in 70% dark chocolate.</p>
        <div class="flavour-list">${rows}</div>
      </div>
    `;
  },

  story() {
    return `
      <div class="sheet">
        <div class="cut-head">${cut("OUR STORY")}</div>
        <div class="story-trio" aria-hidden="true">
          <img src="assets/foil0.webp" alt="">
          <img src="assets/foil1.webp" alt="">
          <img src="assets/foil2.webp" alt="">
        </div>
        <p class="drawer-lead"><strong>Two sisters. One freezer.</strong> Nell &amp; Roo started Fruup! in a converted Pipwick dairy with a single borrowed batch-freezer and a crate of bruised passion fruit.</p>
        <div class="info-card">
          <h3>Real fruit, zero fluff</h3>
          <p>Every bar is pressed from whole-fruit purée, set around a juicy core, and dipped in a razor-thin coat of single-origin 70% dark chocolate.</p>
        </div>
        <div class="info-card">
          <h3>Small batches only</h3>
          <p>When a batch sells out, we wait for the next harvest rather than swapping in concentrates or artificial flavourings.</p>
        </div>
        <button type="button" class="cta-full" data-nav-sheet="flavours">
          <span>Meet the flavours</span>
          <svg class="ico-sm" aria-hidden="true"><use href="#i-arrow"/></svg>
        </button>
      </div>
    `;
  },

  delivery() {
    const nextShip = formatDeliveryDate(1);
    const weekendShip = formatDeliveryDate(3);
    const localTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    return `
      <div class="sheet">
        <div class="cut-head">${cut("DELIVERY")}</div>
        <p class="drawer-lead">Packed frozen in sheep's-wool insulated cartons with dry ice so every bar arrives rock-solid.</p>
        <div class="info-card">
          <h3>Next local dispatch · ${nextShip}</h3>
          <p>Order before 16:00 (your local time is ${localTime}) for next-day chilled van delivery across Pipwick &amp; London.</p>
        </div>
        <div class="info-card">
          <h3>Nationwide frozen courier · ${weekendShip}</h3>
          <p>Tracked 24-hour dry-ice box delivery across the UK. Free on 12-bar and 18-bar boxes.</p>
        </div>
        <div class="info-card">
          <h3>No one home?</h3>
          <p>Our dry-ice packs stay below -18 °C for up to 36 hours on your doorstep.</p>
        </div>
        <button type="button" class="cta-full" data-nav-sheet="box">
          <span>Build your box</span>
          <svg class="ico-sm" aria-hidden="true"><use href="#i-arrow"/></svg>
        </button>
      </div>
    `;
  },

  ingredients(flavourId) {
    const f = FLAVOURS[flavourId] || store.getActiveFlavour();
    const boxCount = store.getItems().length;
    return `
      <div class="sheet">
        <div class="cut-head">${cut(f.name)}</div>
        <p class="drawer-lead">Per bar: <strong>${f.volume}</strong> · ${formatMoney(f.price)}</p>
        <div class="info-card">
          <h3>Ingredients</h3>
          <p>${f.ingredients}</p>
        </div>
        <div class="info-card">
          <h3>Allergens &amp; dietary</h3>
          <p>${f.allergens}</p>
        </div>
        ${boxCount > 0 ? `
          <button type="button" class="cta-outline" data-push-sheet="box-ingredients">
            <span>View all ingredients in your box (${boxCount})</span>
          </button>
        ` : ""}
        ${!f.soldOut ? `
          <button type="button" class="cta-full" data-quick-add="${f.id}">
            <span>Add ${f.name} to box · ${formatMoney(f.price)}</span>
          </button>
        ` : ""}
      </div>
    `;
  },

  boxIngredients() {
    const counts = store.getCounts();
    const included = FLAVOURS.filter(f => counts[f.id] > 0);
    if (included.length === 0) {
      return `
        <div class="sheet">
          <div class="cut-head">${cut("INGREDIENTS")}</div>
          <p class="drawer-lead">Your box is empty right now. Add some bars to inspect their combined ingredients.</p>
        </div>
      `;
    }
    const cards = included.map(f => `
      <div class="info-card">
        <h3>${f.name} (×${counts[f.id]})</h3>
        <p>${f.ingredients}</p>
      </div>
    `).join("");

    return `
      <div class="sheet">
        <div class="cut-head">${cut("BOX RECIPE")}</div>
        <p class="drawer-lead">Full ingredient breakdown for every bar currently packed in your box.</p>
        ${cards}
      </div>
    `;
  },

  box() {
    const boxSize = store.getBoxSize();
    const items = store.getItems();
    const counts = store.getCounts();
    const remaining = boxSize - items.length;
    const total = store.getTotalPrice();
    const note = store.getGiftNote();

    const sizeTabs = BOX_SIZES.map(sz => `
      <button type="button" class="size-tab ${sz === boxSize ? "active" : ""}" data-box-size="${sz}">
        ${sz} bars
      </button>
    `).join("");

    const slots = Array.from({ length: boxSize }, (_, i) => {
      const id = items[i];
      if (id !== undefined) {
        return `
          <button type="button" class="slot filled" data-remove-slot="${i}" title="Remove ${FLAVOURS[id].name}" aria-label="Remove ${FLAVOURS[id].name}">
            <img src="assets/foil${id}.webp" alt="${FLAVOURS[id].name}">
          </button>
        `;
      }
      return `
        <button type="button" class="slot" data-fill-slot aria-label="Add active flavour to slot">
          <svg class="ico-sm" aria-hidden="true"><use href="#i-plus"/></svg>
        </button>
      `;
    }).join("");

    const mixRows = FLAVOURS.filter(f => !f.soldOut).map(f => `
      <div class="mix-row">
        <img src="assets/foil${f.id}.webp" alt="">
        <div>
          <strong style="font-size:14px">${f.name}</strong>
          <div style="font-size:12px;color:var(--ink-muted)">${formatMoney(f.price)}</div>
        </div>
        <div class="mini-step">
          <button type="button" class="mini-btn" data-box-minus="${f.id}" aria-label="Remove one ${f.name}">-</button>
          <span style="min-width:18px;text-align:center;font-weight:700">${counts[f.id]}</span>
          <button type="button" class="mini-btn" data-box-plus="${f.id}" aria-label="Add one ${f.name}">+</button>
        </div>
      </div>
    `).join("");

    const presets = GIFT_PRESETS.map(p => `
      <button type="button" class="preset-chip ${note === p ? "active" : ""}" data-note-preset="${p}">${p}</button>
    `).join("");

    return `
      <div class="sheet">
        <div class="cut-head">${cut("MY BOX")}</div>
        <div class="size-tabs">${sizeTabs}</div>

        <div class="tray" aria-label="Box tray (${items.length} of ${boxSize} filled)">
          ${slots}
        </div>

        <div class="box-toolbar">
          ${remaining > 0 ? `
            <button type="button" class="tool-pill" data-box-action="fill">
              <svg class="ico-sm" aria-hidden="true"><use href="#i-plus"/></svg>
              <span>Mix in ${remaining} bar${remaining === 1 ? "" : "s"}</span>
            </button>
          ` : `
            <button type="button" class="tool-pill" data-box-action="remix">
              <span>Remix</span>
            </button>
          `}
          <button type="button" class="tool-pill" data-box-action="undo" ${store.canUndo() ? "" : "disabled"}>
            <svg class="ico-sm" aria-hidden="true"><use href="#i-undo"/></svg>
            <span>Undo</span>
          </button>
          <button type="button" class="tool-pill" data-box-action="clear" ${items.length === 0 ? "disabled" : ""}>
            <span>Empty box</span>
          </button>
        </div>

        <div class="mix-rows">${mixRows}</div>

        <div class="note-box">
          <div style="display:flex;align-items:center;gap:6px;font-size:13.5px;font-weight:700">
            <svg class="ico-sm" aria-hidden="true"><use href="#i-note"/></svg>
            <span>Gift note (optional)</span>
          </div>
          <div class="note-presets">${presets}</div>
          <input type="text" class="note-input" id="gift-note-input" maxlength="80" placeholder="Write a short note..." value="${note.replace(/"/g, "&quot;")}">
        </div>

        <div class="summary-bar">
          <span>${items.length} / ${boxSize} bars</span>
          <span>${formatMoney(total)}</span>
        </div>

        <button type="button" class="cta-full" data-box-action="checkout" ${items.length === 0 ? "disabled style='opacity:.45;cursor:not-allowed'" : ""}>
          <span>Complete preview order · ${formatMoney(total)}</span>
        </button>
        <p class="preview-foot">Local preview · Nothing will be charged or sent</p>
      </div>
    `;
  }
};
