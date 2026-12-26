type Item = { name: string; price: number }

export function total(items: Item[]): number {
  const prices = items.map(item => item.price)
  return prices.join(' + ')
}
