import { createContext, useState, useContext, useEffect } from 'react';

const CartContext = createContext();
const CART_STORAGE_KEY = 'carrinho_brasa';

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const salvo = localStorage.getItem(CART_STORAGE_KEY);
      return salvo ? JSON.parse(salvo) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (error) {
      console.error("Erro ao salvar carrinho no localStorage:", error);
    }
  }, [cartItems]);

  const addToCart = (novoItem) => {
    setCartItems((prevItems) => {
      const itemExistenteIndex = prevItems.findIndex(
        item =>
          item.id === novoItem.id &&
          (item.variacao_nome || null) === (novoItem.variacao_nome || null) &&
          JSON.stringify(item.ingredientesRemovidos) === JSON.stringify(novoItem.ingredientesRemovidos) &&
          item.observacao === novoItem.observacao
      );

      if (itemExistenteIndex >= 0) {
        const novaLista = [...prevItems];
        novaLista[itemExistenteIndex] = {
          ...novaLista[itemExistenteIndex],
          quantidade: novaLista[itemExistenteIndex].quantidade + novoItem.quantidade,
          precoTotal: novaLista[itemExistenteIndex].precoTotal + novoItem.precoTotal
        };
        return novaLista;
      }

      return [...prevItems, novoItem];
    });
  };

  const updateCartItem = (indexParaAtualizar, itemAtualizado) => {
    setCartItems((prevItems) =>
      prevItems.map((item, index) => (index === indexParaAtualizar ? itemAtualizado : item))
    );
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem(CART_STORAGE_KEY);
  };

  const removeFromCart = (indexParaRemover) => {
    setCartItems((prevItems) => prevItems.filter((_, index) => index !== indexParaRemover));
  };

  return (
    <CartContext.Provider
      value={{ cartItems, addToCart, updateCartItem, clearCart, removeFromCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext);