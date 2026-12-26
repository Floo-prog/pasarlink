// PasarLink demo catalog. Fictional stalls and prices, labelled as demo data
// everywhere they are shown. Pure data + pure functions: no DOM access, so the
// page, the site actions and the cross-site bridge all share this module.

export const STALLS = [
  { id: "warung-sari", name: "Warung Sari", area: "Block A", hours: "06:00-21:00", note: "Staples and eggs" },
  { id: "toko-berkah", name: "Toko Berkah", area: "Block B", hours: "07:00-22:00", note: "Rice, oil and sugar" },
  { id: "kedai-rina", name: "Kedai Rina", area: "Block A", hours: "06:30-20:00", note: "Coffee and snacks" },
  { id: "sayur-pak-budi", name: "Sayur Pak Budi", area: "Block C", hours: "05:30-12:00", note: "Vegetables and chilli" },
];

// category is what a shopper asks for ("rice"); a listing is one stall's offer.
export const LISTINGS = [
  { id: "sari-rice-1kg", stallId: "warung-sari", category: "rice", item: "Rice 1 kg", unit: "1 kg bag", priceIdr: 14000, stock: 12 },
  { id: "berkah-rice-1kg", stallId: "toko-berkah", category: "rice", item: "Rice 1 kg", unit: "1 kg bag", priceIdr: 13500, stock: 20 },
  { id: "budi-rice-1kg", stallId: "sayur-pak-budi", category: "rice", item: "Rice 1 kg", unit: "1 kg bag", priceIdr: 14500, stock: 6 },
  { id: "sari-eggs-10", stallId: "warung-sari", category: "eggs", item: "Eggs (10)", unit: "pack of 10", priceIdr: 26000, stock: 8 },
  { id: "berkah-eggs-10", stallId: "toko-berkah", category: "eggs", item: "Eggs (10)", unit: "pack of 10", priceIdr: 27500, stock: 5 },
  { id: "berkah-oil-1l", stallId: "toko-berkah", category: "cooking oil", item: "Cooking oil 1 L", unit: "1 L bottle", priceIdr: 18000, stock: 15 },
  { id: "sari-oil-1l", stallId: "warung-sari", category: "cooking oil", item: "Cooking oil 1 L", unit: "1 L bottle", priceIdr: 18500, stock: 9 },
  { id: "berkah-sugar-1kg", stallId: "toko-berkah", category: "sugar", item: "Sugar 1 kg", unit: "1 kg bag", priceIdr: 17000, stock: 11 },
  { id: "sari-sugar-1kg", stallId: "warung-sari", category: "sugar", item: "Sugar 1 kg", unit: "1 kg bag", priceIdr: 17500, stock: 7 },
  { id: "rina-coffee", stallId: "kedai-rina", category: "coffee", item: "Coffee sachet pack", unit: "pack of 10 sachets", priceIdr: 12000, stock: 30 },
  { id: "berkah-coffee", stallId: "toko-berkah", category: "coffee", item: "Coffee sachet pack", unit: "pack of 10 sachets", priceIdr: 13000, stock: 18 },
  { id: "rina-banana", stallId: "kedai-rina", category: "fried banana", item: "Fried banana", unit: "portion of 4", priceIdr: 5000, stock: 25 },
  { id: "budi-chilli-250g", stallId: "sayur-pak-budi", category: "chilli", item: "Red chilli 250 g", unit: "250 g", priceIdr: 9000, stock: 14 },
  { id: "sari-chilli-250g", stallId: "warung-sari", category: "chilli", item: "Red chilli 250 g", unit: "250 g", priceIdr: 10000, stock: 10 },
  { id: "budi-spinach", stallId: "sayur-pak-budi", category: "spinach", item: "Water spinach bunch", unit: "bunch", priceIdr: 4000, stock: 22 },
  { id: "budi-tempeh", stallId: "sayur-pak-budi", category: "tempeh", item: "Tempeh block", unit: "block", priceIdr: 6000, stock: 16 },
  { id: "sari-tempeh", stallId: "warung-sari", category: "tempeh", item: "Tempeh block", unit: "block", priceIdr: 6500, stock: 13 },
  { id: "rina-tea", stallId: "kedai-rina", category: "tea", item: "Tea bag box", unit: "box of 25", priceIdr: 8000, stock: 19 },
];

export const CATEGORIES = [...new Set(LISTINGS.map((l) => l.category))].sort();

export function stallById(id) {
  return STALLS.find((s) => s.id === id) || null;
}

export function listingById(id) {
  return LISTINGS.find((l) => l.id === id) || null;
}

export function publicCatalog() {
  return LISTINGS.map((l) => ({
    ...l,
    stall: stallById(l.stallId)?.name || l.stallId,
    area: stallById(l.stallId)?.area || "",
  }));
}

/**
 * Cheapest way to cover a shopping list across stalls.
 * needs: [{category, quantity}]. Deterministic; refuses unknown categories
 * and quantities above the cheapest listing's demo stock by reporting them
 * in `problems` instead of inventing availability.
 */
export function planCheapestBasket(needs, budgetIdr = null) {
  if (!Array.isArray(needs) || needs.length === 0) {
    return { ok: false, reason: "Give at least one need, for example rice x2." };
  }
  const lines = [];
  const problems = [];
  let totalIdr = 0;
  let priciestTotalIdr = 0;
  for (const need of needs) {
    const category = String(need?.category || "").trim().toLowerCase();
    const quantity = need?.quantity;
    if (!CATEGORIES.includes(category)) {
      problems.push(`No demo listing for "${category}". Known categories: ${CATEGORIES.join(", ")}.`);
      continue;
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      problems.push(`Quantity for ${category} must be a whole number from 1 to 50.`);
      continue;
    }
    const offers = LISTINGS.filter((l) => l.category === category)
      .sort((a, b) => a.priceIdr - b.priceIdr);
    const best = offers[0];
    const priciest = offers[offers.length - 1];
    if (quantity > best.stock) {
      problems.push(
        `${best.item} at ${stallById(best.stallId).name} has demo stock ${best.stock}, less than ${quantity} requested.`,
      );
      continue;
    }
    lines.push({
      category,
      listingId: best.id,
      item: best.item,
      stall: stallById(best.stallId).name,
      area: stallById(best.stallId).area,
      quantity,
      unitPriceIdr: best.priceIdr,
      lineTotalIdr: best.priceIdr * quantity,
      comparedOffers: offers.map((o) => ({
        stall: stallById(o.stallId).name,
        priceIdr: o.priceIdr,
      })),
    });
    totalIdr += best.priceIdr * quantity;
    priciestTotalIdr += priciest.priceIdr * quantity;
  }
  const byStall = {};
  for (const line of lines) {
    byStall[line.stall] = (byStall[line.stall] || 0) + line.lineTotalIdr;
  }
  const result = {
    ok: problems.length === 0,
    demoData: true,
    lines,
    problems,
    totalIdr,
    savingsVsPriciestIdr: priciestTotalIdr - totalIdr,
    stallSubtotalsIdr: byStall,
    stallsToVisit: Object.keys(byStall).length,
  };
  if (budgetIdr !== null && budgetIdr !== undefined) {
    result.budgetIdr = budgetIdr;
    result.withinBudget = totalIdr <= budgetIdr;
    result.shortfallIdr = Math.max(0, totalIdr - budgetIdr);
    result.remainingIdr = Math.max(0, budgetIdr - totalIdr);
  }
  return result;
}

export function formatIdr(amount) {
  return "Rp" + Number(amount).toLocaleString("id-ID");
}
