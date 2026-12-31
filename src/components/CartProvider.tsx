"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type CartLine = {
  id: string;
  merchandiseId: string;
  handle: string;
  title: string;
  variantTitle: string;
  quantity: number;
  image: string;
  price: string;
  currencyCode: string;
  placeholder: boolean;
};

type CartState = {
  mode: "shopify" | "local";
  cartId: string | null;
  checkoutUrl: string | null;
  lines: CartLine[];
  totalQuantity: number;
  subtotal: string;
  currencyCode: string;
};

type CartContextValue = CartState & {
  ready: boolean;
  addItem: (input: {
    merchandiseId: string;
    handle: string;
    title: string;
    variantTitle: string;
    image: string;
    price: string;
    currencyCode: string;
    placeholder: boolean;
    quantity?: number;
  }) => Promise<void>;
  updateItem: (lineId: string, quantity: number) => Promise<void>;
  removeItem: (lineId: string) => Promise<void>;
};

const LOCAL_CART_KEY = "volsa-local-cart";
const SHOPIFY_CART_KEY = "volsa-shopify-cart-id";

const CartContext = createContext<CartContextValue | null>(null);

const emptyState: CartState = {
  mode: "local",
  cartId: null,
  checkoutUrl: null,
  lines: [],
  totalQuantity: 0,
  subtotal: "0.00",
  currencyCode: "USD",
};

function summarizeLocal(lines: CartLine[]): CartState {
  const totalQuantity = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines
    .reduce((sum, line) => sum + Number(line.price) * line.quantity, 0)
    .toFixed(2);

  return {
    mode: "local",
    cartId: null,
    checkoutUrl: null,
    lines,
    totalQuantity,
    subtotal,
    currencyCode: lines[0]?.currencyCode || "USD",
  };
}

export function CartProvider({
  children,
  shopifyEnabled,
}: {
  children: ReactNode;
  shopifyEnabled: boolean;
}) {
  const [state, setState] = useState<CartState>({
    ...emptyState,
    mode: shopifyEnabled ? "shopify" : "local",
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      if (!shopifyEnabled) {
        const raw = window.localStorage.getItem(LOCAL_CART_KEY);
        const lines = raw ? (JSON.parse(raw) as CartLine[]) : [];
        if (!cancelled) {
          setState(summarizeLocal(lines));
          setReady(true);
        }
        return;
      }

      const cartId = window.localStorage.getItem(SHOPIFY_CART_KEY);
      if (!cartId) {
        if (!cancelled) {
          setState({ ...emptyState, mode: "shopify" });
          setReady(true);
        }
        return;
      }

      const response = await fetch(`/api/cart?cartId=${encodeURIComponent(cartId)}`);
      if (!response.ok) {
        window.localStorage.removeItem(SHOPIFY_CART_KEY);
        if (!cancelled) {
          setState({ ...emptyState, mode: "shopify" });
          setReady(true);
        }
        return;
      }

      const data = (await response.json()) as CartState;
      if (!cancelled) {
        setState(data);
        setReady(true);
      }
    }

    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [shopifyEnabled]);

  const persistLocal = useCallback((lines: CartLine[]) => {
    window.localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(lines));
    setState(summarizeLocal(lines));
  }, []);

  const addItem = useCallback<CartContextValue["addItem"]>(
    async (input) => {
      const quantity = input.quantity ?? 1;

      if (!shopifyEnabled) {
        const existing = state.lines.find(
          (line) => line.merchandiseId === input.merchandiseId,
        );
        const lines = existing
          ? state.lines.map((line) =>
              line.merchandiseId === input.merchandiseId
                ? { ...line, quantity: line.quantity + quantity }
                : line,
            )
          : [
              ...state.lines,
              {
                id: input.merchandiseId,
                merchandiseId: input.merchandiseId,
                handle: input.handle,
                title: input.title,
                variantTitle: input.variantTitle,
                quantity,
                image: input.image,
                price: input.price,
                currencyCode: input.currencyCode,
                placeholder: input.placeholder,
              },
            ];
        persistLocal(lines);
        return;
      }

      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cartId: state.cartId,
          merchandiseId: input.merchandiseId,
          quantity,
        }),
      });

      if (!response.ok) {
        throw new Error("Could not add that item to the cart.");
      }

      const data = (await response.json()) as CartState;
      if (data.cartId) {
        window.localStorage.setItem(SHOPIFY_CART_KEY, data.cartId);
      }
      setState(data);
    },
    [persistLocal, shopifyEnabled, state.cartId, state.lines],
  );

  const updateItem = useCallback(
    async (lineId: string, quantity: number) => {
      if (!shopifyEnabled) {
        const lines =
          quantity <= 0
            ? state.lines.filter((line) => line.id !== lineId)
            : state.lines.map((line) =>
                line.id === lineId ? { ...line, quantity } : line,
              );
        persistLocal(lines);
        return;
      }

      const response = await fetch("/api/cart/lines", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cartId: state.cartId, lineId, quantity }),
      });
      if (!response.ok) {
        throw new Error("Could not update the cart.");
      }
      setState((await response.json()) as CartState);
    },
    [persistLocal, shopifyEnabled, state.cartId, state.lines],
  );

  const removeItem = useCallback(
    async (lineId: string) => {
      if (!shopifyEnabled) {
        persistLocal(state.lines.filter((line) => line.id !== lineId));
        return;
      }

      const response = await fetch("/api/cart/lines", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cartId: state.cartId, lineId }),
      });
      if (!response.ok) {
        throw new Error("Could not update the cart.");
      }
      setState((await response.json()) as CartState);
    },
    [persistLocal, shopifyEnabled, state.cartId, state.lines],
  );

  const value = useMemo(
    () => ({
      ...state,
      ready,
      addItem,
      updateItem,
      removeItem,
    }),
    [addItem, ready, removeItem, state, updateItem],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider.");
  }
  return context;
}
