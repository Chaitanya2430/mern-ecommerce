// Keep in sync with the totals shown on the client.
export function totals(subtotal) {
  const shippingFee = subtotal === 0 || subtotal >= 1500 ? 0 : 50;
  const tax = Math.round(subtotal * 0.18);
  return { subtotal, shippingFee, tax, total: subtotal + shippingFee + tax };
}
