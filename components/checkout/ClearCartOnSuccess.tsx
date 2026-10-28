"use client";

import { useEffect } from "react";
import { useCartStore } from "@/lib/cart-store";

export default function ClearCartOnSuccess() {
  useEffect(() => {
    // Clear the cart upon landing on the success page
    useCartStore.getState().clearCart();
  }, []);

  return null;
}
