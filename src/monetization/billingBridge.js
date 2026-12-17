import { grantEntitlement } from './entitlements.js';

export async function purchaseItem(itemId) {
  // Replace with Google Play Billing / TWA bridge when packaged
  grantEntitlement(itemId);
  return true;
}

export async function restorePurchases() {
  return true;
}
