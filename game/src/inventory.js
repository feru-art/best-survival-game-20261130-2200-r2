// Inventory: counts the player carries, and spending for crafting.

export const ITEM_LABELS = {
  wood: "WOOD",
  stone: "STONE",
  berry: "BERRY",
  roasted: "ROASTED",
  spear: "SPEAR",
};

export function addItem(state, item, count = 1) {
  state.inventory[item] += count;
  return state.inventory[item];
}

export function canAfford(state, cost) {
  for (const [item, count] of Object.entries(cost)) {
    if (state.inventory[item] < count) return false;
  }
  return true;
}

export function spendItems(state, cost) {
  if (!canAfford(state, cost)) return false;
  for (const [item, count] of Object.entries(cost)) {
    state.inventory[item] -= count;
  }
  return true;
}

export function costText(cost) {
  return Object.entries(cost)
    .map(([item, count]) => `${count} ${ITEM_LABELS[item]}`)
    .join(" + ");
}
