export const finalPrice = p => Math.round(p.price * (100 - (p.discount || 0)) / 100);
