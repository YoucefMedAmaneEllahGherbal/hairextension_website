import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn(
    "[STRIPE WARNING] STRIPE_SECRET_KEY is not defined in environment variables."
  );
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  appInfo: {
    name: "Luxe Hair Paris",
    version: "1.0.0",
  },
});
