import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
})

export const PLANS = {
  free: {
    name: 'Free',
    price: 0,
    dailyGenerations: 3,
    history: false,
    api: false,
    seats: 1,
  },
  plus: {
    name: 'Plus',
    price: 12,
    priceId: 'price_plus_monthly',
    dailyGenerations: 25,
    history: true,
    historyLimit: 10,
    api: false,
    seats: 1,
  },
  pro: {
    name: 'Pro',
    price: 39,
    priceId: 'price_pro_monthly',
    dailyGenerations: 200,
    history: true,
    historyLimit: -1, // unlimited
    api: true,
    seats: 3,
  },
}