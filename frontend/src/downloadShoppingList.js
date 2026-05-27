const SHOPPING_LIST_URL = "http://localhost:4000/current-menu/shopping-list";

function downloadTextFile(filename, text) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function downloadShoppingList() {
  const res = await fetch(SHOPPING_LIST_URL);

  if (!res.ok) {
    throw new Error(`Shopping list request failed: ${res.status}`);
  }

  const ingredients = await res.json();
  const text = ingredients.map((ingredient) => ingredient.name).join("\n");

  downloadTextFile("lista-de-compras.txt", text);
}
