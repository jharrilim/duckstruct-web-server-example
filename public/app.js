const fruitList = document.querySelector("#fruits");
const table = document.querySelector("#purchases");
const rows = table.querySelector("tbody");
const empty = document.querySelector("#empty");
const total = document.querySelector("#total");
const problem = document.querySelector("#problem");

// What's been bought, by id, as the server last gave it.
const purchases = new Map();

// Prices are in cents.
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const money = (cents) => dollars.format(cents / 100);

// Sends a request to the API and gives its answer, or throws with what went wrong.
async function api(method, path, body) {
  const res = await fetch("/api" + path, {
    method,
    headers: body && { "content-type": "application/json" },
    body: body && JSON.stringify(body),
  }).catch(() => {
    throw new Error("The shop can't be reached. Is the server running?");
  });
  if (res.status === 204) return null;
  if (res.ok) return res.json();
  const answer = await res.json().catch(() => ({}));
  throw new Error(answer.error ? `The shop said: ${answer.error}` : "Something went wrong in the shop.");
}

// Runs `action`, showing why if it fails. Gives whether it worked.
async function attempt(action) {
  try {
    await action();
    problem.hidden = true;
    return true;
  } catch (error) {
    problem.textContent = error.message;
    problem.hidden = false;
    return false;
  }
}

function element(tag, properties = {}, ...children) {
  const made = Object.assign(document.createElement(tag), properties);
  made.append(...children);
  return made;
}

function quantityInput(label, value) {
  const input = element("input", { type: "number", min: 1, max: 100, step: 1, required: true, value });
  input.setAttribute("aria-label", label);
  return input;
}

function showTotals() {
  const costs = [...purchases.values()].map(({ price, quantity }) => price * quantity);
  total.textContent = money(costs.reduce((sum, cost) => sum + cost, 0));
  table.hidden = costs.length === 0;
  empty.hidden = costs.length > 0;
}

function addFruit({ id, name, emoji, price }) {
  const quantity = quantityInput(`How many: ${name}`, 1);
  const button = element("button", {}, "Buy");
  button.setAttribute("aria-label", `Buy ${name}`);
  const form = element("form", {}, quantity, button);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    button.disabled = true;
    await attempt(async () => {
      addPurchase(await api("POST", "/purchases", { fruit_id: id, quantity: quantity.valueAsNumber }));
      showTotals();
      quantity.value = 1;
    });
    button.disabled = false;
  });

  fruitList.append(
    element(
      "li",
      {},
      element("span", {}, `${emoji} ${name}`),
      element("span", { className: "money" }, `${money(price)} each`),
      form,
    ),
  );
}

function addPurchase(purchase) {
  const { id, fruit, emoji, price } = purchase;
  purchases.set(id, purchase);

  const quantity = quantityInput(`Quantity: ${fruit}`, purchase.quantity);
  const cost = element("td", { className: "money" }, money(price * purchase.quantity));
  const button = element("button", { type: "button" }, "Cancel");
  button.setAttribute("aria-label", `Cancel ${fruit}`);
  const row = element(
    "tr",
    {},
    element("td", {}, `${emoji} ${fruit}`),
    element("td", {}, quantity),
    cost,
    element("td", {}, button),
  );

  quantity.addEventListener("change", async () => {
    const saved = quantity.reportValidity() && await attempt(async () => {
      const changed = await api("PUT", `/purchases/${id}`, { quantity: quantity.valueAsNumber });
      purchases.set(id, changed);
      cost.textContent = money(changed.price * changed.quantity);
      showTotals();
    });
    // Go back to what the shop has.
    if (!saved) quantity.value = purchases.get(id).quantity;
  });

  button.addEventListener("click", async () => {
    button.disabled = true;
    await attempt(async () => {
      await api("DELETE", `/purchases/${id}`);
      purchases.delete(id);
      row.remove();
      showTotals();
    });
    button.disabled = false;
  });

  rows.append(row);
}

await attempt(async () => {
  const [shop, bought] = await Promise.all([api("GET", "/fruits"), api("GET", "/purchases")]);
  shop.fruits.forEach(addFruit);
  bought.purchases.forEach(addPurchase);
  showTotals();
});
