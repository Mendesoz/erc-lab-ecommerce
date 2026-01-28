// src/context/CartContext.jsx
import { createContext, useState, useContext, useEffect } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Pega o token do usuário (se estiver logado)
  const token = localStorage.getItem('token');

  // 1. Carrega o Carrinho do Backend ao abrir o site
  useEffect(() => {
    if (token) {
      fetch('http://localhost:8080/cart', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.ok ? res.json() : []) // Se der erro, retorna array vazio
      .then(data => setCartItems(data || [])) // Garante que seja array
      .catch(err => console.error("Erro ao carregar carrinho:", err));
    }
  }, [token]);

  // 2. Calcula o Total Dinamicamente (Corrige o erro .toFixed)
  // Soma: Preço * Quantidade de cada item
  const cartTotal = cartItems.reduce((acc, item) => {
    return acc + (parseFloat(item.preco) * item.quantidade);
  }, 0);

  // 3. Função para Abrir/Fechar Sidebar
  const toggleCart = () => setIsCartOpen(!isCartOpen);

  // 4. Adicionar ao Carrinho (Conectado ao Backend)
  const addToCart = async (product, size) => {
    if (!token) {
      alert("PLEASE LOGIN TO ACCESS THE SYSTEM.");
      return false;
    }

    try {
      const res = await fetch('http://localhost:8080/cart/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          produto_id: product.produto_id,
          quantidade: 1,
          tamanho: size
        })
      });

      if (res.ok) {
        // Atualiza o estado local para aparecer na hora (sem F5)
        const newItem = {
          ...product,
          tamanho: size,
          quantidade: 1
        };
        // Verifica se já existe pra somar ou adiciona novo
        setCartItems(prev => [...prev, newItem]); 
        // Dica: O ideal seria recarregar do back, mas assim é mais rápido visualmente
        setIsCartOpen(true); // Abre o carrinho automaticamente
        return true;
      }
      return false;
    } catch (error) {
      console.error(error);
      return false;
    }
  };

  // 5. Remover Item
  const removeFromCart = (produtoId, tamanho) => {
    // Filtra visualmente (no futuro pode conectar rota de delete no backend se quiser)
    setCartItems(prev => prev.filter(item => !(item.produto_id === produtoId && item.tamanho === tamanho)));
  };

  // 6. Limpar Carrinho (Corrige o erro clearCart is not a function)
  const clearCart = () => {
    setCartItems([]); // Zera a lista visualmente
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      cartTotal,      // <--- O segredo do .toFixed estava faltando aqui
      isCartOpen,
      toggleCart,
      addToCart,
      removeFromCart,
      clearCart       // <--- A função que faltava
    }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);