// The same menu and rules as the Java version, so both give the same total.
export const MENU = [
  ["Fries", "Appetizers", 20], ["Onion Rings", "Appetizers", 27], ["Mini Hawawshi", "Appetizers", 58], ["Shrimp Konafa", "Appetizers", 79],
  ["Grilled Chicken", "Main dishes", 80], ["Beef Burger", "Main dishes", 60], ["Chicken Piccata", "Main dishes", 90], ["Meat Lasagna", "Main dishes", 70], ["Pizza", "Main dishes", 85],
  ["Cheesecake", "Desserts", 52], ["Om Ali", "Desserts", 30], ["Brownies", "Desserts", 58], ["Ice Cream", "Desserts", 25], ["Oreo Madness", "Desserts", 64],
  ["Pepsi", "Drinks", 10], ["Mango juice", "Drinks", 20], ["Red Bull", "Drinks", 30], ["Coffee", "Drinks", 12], ["Water", "Drinks", 7],
].map(([name, group, price]) => ({ name, group, price }));

export const FREE = ["Mango juice", "Fries", "Onion Rings"];

/** cart is {name: quantity}. Guests get 20% off, members get three free items. */
export function bill(cart, member) {
  const total = MENU.reduce((sum, i) => sum + i.price * (cart[i.name] || 0), 0);
  const discount = member ? 0 : total * 0.2;
  return { total, discount, toPay: total - discount, free: member && total ? FREE : [] };
}
