const owned = new Set();

export function hasEntitlement(id) {
  return owned.has(id);
}

export function grantEntitlement(id) {
  owned.add(id);
}

export function listEntitlements() {
  return Array.from(owned);
}
