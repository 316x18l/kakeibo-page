const STORAGE_KEY = "kakeiboEntries";
const form = document.querySelector("form");
const entryList = document.querySelector("#entry-list");
const incomeTotal = document.querySelector("#income-total");
const expenseTotal = document.querySelector("#expense-total");
const balanceTotal = document.querySelector("#balance-total");
const yenFormatter = new Intl.NumberFormat("ja-JP");

let entries;

try {
  entries = loadEntries();
  render(entries);
} catch (error) {
  console.error("家計簿データを読み込めませんでした。", error);
  alert("保存された家計簿データを読み込めませんでした。データは変更されていません。");
  entries = null;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (entries === null) {
    return;
  }

  const formData = new FormData(form);
  const item = String(formData.get("item")).trim();
  const amount = Number(formData.get("amount"));

  if (item === "" || !Number.isSafeInteger(amount) || amount < 1) {
    alert("品目と1円以上の整数の金額を入力してください。");
    return;
  }

  const newEntry = {
    date: String(formData.get("date")),
    item,
    type: String(formData.get("type")),
    amount,
  };
  const updatedEntries = [...entries, newEntry];

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedEntries));
  } catch (error) {
    console.error("家計簿データを保存できませんでした。", error);
    alert("データを保存できませんでした。入力内容を確認して、もう一度お試しください。");
    return;
  }

  entries = updatedEntries;
  render(entries);
  form.reset();
});

function loadEntries() {
  const storedData = localStorage.getItem(STORAGE_KEY);
  if (storedData === null) {
    return [];
  }

  const parsedData = JSON.parse(storedData);
  if (!Array.isArray(parsedData) || !parsedData.every(isEntry)) {
    throw new Error("保存データの形式が正しくありません。");
  }
  return parsedData;
}

function isEntry(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    typeof value.date === "string" &&
    typeof value.item === "string" &&
    (value.type === "income" || value.type === "expense") &&
    Number.isSafeInteger(value.amount) &&
    value.amount > 0
  );
}

function render(data) {
  entryList.replaceChildren();

  if (data.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.textContent = "登録データはありません。";
    row.append(cell);
    entryList.append(row);
  } else {
    for (const entry of data) {
      const row = document.createElement("tr");
      const values = [
        entry.date,
        entry.item,
        entry.type === "income" ? "収入" : "支出",
        `${yenFormatter.format(entry.amount)}円`,
      ];

      for (const value of values) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
      }
      entryList.append(row);
    }
  }

  const income = data
    .filter((entry) => entry.type === "income")
    .reduce((total, entry) => total + entry.amount, 0);
  const expense = data
    .filter((entry) => entry.type === "expense")
    .reduce((total, entry) => total + entry.amount, 0);

  incomeTotal.textContent = `${yenFormatter.format(income)}円`;
  expenseTotal.textContent = `${yenFormatter.format(expense)}円`;
  balanceTotal.textContent = `${yenFormatter.format(income - expense)}円`;
}
