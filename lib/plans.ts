export interface Plan {
  slug: string;
  name: string;
  price: number;
  clusterLimit: number;
  outlineLimit: number;
  articleLimit: number;
  stripePriceId?: string;
}

export const plans: Plan[] = [
  {
    slug: "starter",
    name: "Starter",
    price: 99,
    clusterLimit: 5,
    outlineLimit: 10,
    articleLimit: 1,
    stripePriceId: process.env.STRIPE_PRICE_STARTER,
  },
  {
    slug: "growth",
    name: "Growth",
    price: 199,
    clusterLimit: 15,
    outlineLimit: 30,
    articleLimit: 5,
    stripePriceId: process.env.STRIPE_PRICE_GROWTH,
  },
  {
    slug: "agency",
    name: "Agency",
    price: 299,
    clusterLimit: 999,
    outlineLimit: 999,
    articleLimit: 20,
    stripePriceId: process.env.STRIPE_PRICE_AGENCY,
  },
];
