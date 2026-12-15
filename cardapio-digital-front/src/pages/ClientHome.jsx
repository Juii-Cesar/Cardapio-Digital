import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import logoImg from '../assets/logo.png'; 
import ProdutoModal from '../components/ProdutoModal';
import CartBar from '../components/CartBar';
import MeusPedidosModal from '../components/MeusPedidosModal';
import AuthModal from '../components/AuthModal';

export default function ClientHome() {
  const [categorias, setCategorias] = useState([]);
  const [categoriaAtiva, setCategoriaAtiva] = useState('');
  const [produtos, setProdutos] = useState([]);
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [produtoSelecionado, setProdutoSelecionado] = useState(null);
  const [showMeusPedidos, setShowMeusPedidos] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [clienteLogado, setClienteLogado] = useState(() => {
    try {
      const clienteSalvo = localStorage.getItem('cliente');
      return clienteSalvo ? JSON.parse(clienteSalvo) : null;
    } catch {
      return null;
    }
  });
  const [lojaAberta, setLojaAberta] = useState(true);
  const [lembretePix, setLembretePix] = useState(
    () => localStorage.getItem('lembretePix') === 'true'
  );

  useEffect(() => {
    async function fetchData() {
      try {
        const [resCategorias, resProdutos, resPromos, resConfig] = await Promise.all([
          axios.get(`${import.meta.env.VITE_API_URL}/api/categorias`),
          axios.get(`${import.meta.env.VITE_API_URL}/api/produtos`),
          axios.get(`${import.meta.env.VITE_API_URL}/api/promo`).catch(() => ({ data: [] })),
          axios.get(`${import.meta.env.VITE_API_URL}/api/loja/config`).catch(() => ({ data: { aberta: true } }))
        ]);
        
        setLojaAberta(resConfig.data?.aberta ?? true);
        
        const promosAtivas = Array.isArray(resPromos.data) ? resPromos.data : [];
        setPromos(promosAtivas);
        
        let categoriasAtuais = Array.isArray(resCategorias.data) ? resCategorias.data : [];

        if (promosAtivas.length > 0) {
          categoriasAtuais = [{ id: 'promocoes', nome: 'Promoções' }, ...categoriasAtuais];
        }

        setCategorias(categoriasAtuais);
        
        if (categoriasAtuais.length > 0) {
          setCategoriaAtiva(categoriasAtuais[0].id);
        }
        
        setProdutos(Array.isArray(resProdutos.data) ? resProdutos.data : []);
      } catch (error) {
        console.error("Erro ao carregar dados do cardápio:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const isAbaPromo = categoriaAtiva === 'promocoes';
  const itensParaExibir = isAbaPromo 
    ? promos 
    : produtos.filter(produto => String(produto.id_categoria) === String(categoriaAtiva));

  return (
    <div className="min-h-screen bg-shaday-bg text-shaday-text font-sans mx-auto max-w-md shadow-2xl relative">
      <header className="sticky top-0 z-50 bg-shaday-bg border-b border-shaday-card px-4 py-3 flex items-center justify-between">
        <img src={logoImg} alt="Logo Brasa & Burgers" className="h-12 w-auto object-contain" />
        
        <div className="flex gap-2 items-center">
          
          <div className="relative">
            <button 
              onClick={() => {
                setShowMeusPedidos(true);
                setLembretePix(false);
                localStorage.removeItem('lembretePix');
              }}
              className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-all flex items-center gap-1.5 ${
                lembretePix
                  ? 'bg-shaday-red text-zinc-950 border-shaday-red shadow-[0_0_12px_rgba(245,158,11,0.6)]'
                  : 'text-shaday-red bg-shaday-red/10 border-shaday-red/20 hover:bg-shaday-red hover:text-zinc-950'
              }`}
            >
              Pedidos
              {lembretePix && (
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-zinc-950 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-zinc-950"></span>
                </span>
              )}
            </button>

            {lembretePix && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 bg-white text-black text-[10px] font-bold px-3 py-1.5 rounded-lg shadow-xl whitespace-nowrap animate-bounce z-50 flex flex-col items-center">
                <div className="absolute -top-1 w-2 h-2 bg-white rotate-45"></div>
                <span className="relative z-10 text-amber-600 uppercase tracking-wider mb-0.5">Falta um detalhe!</span>
                <span className="relative z-10 text-black/70 font-medium">Envie o comprovante.</span>
              </div>
            )}
          </div>

          {clienteLogado ? (
            <div className="flex items-center bg-[#121212] border border-white/10 rounded-full p-1 pr-4 shadow-sm">
              <div className="w-8 h-8 rounded-full bg-shaday-red flex items-center justify-center text-zinc-950 font-bold text-sm mr-2 shadow-inner">
                {clienteLogado.nome.charAt(0).toUpperCase()}
              </div>
              <div className="flex flex-col mr-4">
                <span className="text-[10px] text-shaday-muted leading-none mb-0.5">Bem-vindo,</span>
                <span className="text-xs text-white font-bold leading-none truncate max-w-[90px] sm:max-w-[120px]">
                  {clienteLogado.nome.split(' ')[0]}
                </span>
              </div>
              <button 
                onClick={() => {
                  localStorage.removeItem('token');
                  localStorage.removeItem('cliente');
                  setClienteLogado(null);
                  toast.success("Sessão terminada.");
                }}
                className="text-shaday-muted hover:text-shaday-red transition-colors ml-auto flex items-center justify-center border-l border-white/10 pl-3"
                title="Sair"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                  <polyline points="16 17 21 12 16 7"></polyline>
                  <line x1="21" y1="12" x2="9" y2="12"></line>
                </svg>
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setShowAuthModal(true)}
              className="text-sm font-bold text-shaday-red border border-shaday-red px-4 py-1.5 rounded-full hover:bg-shaday-red hover:text-zinc-950 transition-colors"
            >
              Entrar
            </button>
          )}
        </div>
      </header>

      {!lojaAberta && (
        <div className="bg-shaday-red text-zinc-950 text-center py-2.5 px-4 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 z-40 relative shadow-md">
          Estamos fechados no momento.
        </div>
      )}

      <nav className="sticky top-[72px] z-40 bg-shaday-bg/95 backdrop-blur-sm border-b border-shaday-card shadow-sm">
        <div className="flex gap-3 overflow-x-auto px-4 py-3 [&::-webkit-scrollbar]:hidden">
          {categorias.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoriaAtiva(cat.id)}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm transition-all ${
                categoriaAtiva === cat.id
                  ? 'bg-shaday-red text-zinc-950 font-bold shadow-md'
                  : 'bg-shaday-card text-shaday-muted font-medium hover:text-white'
              }`}
            >
              {cat.nome}
            </button>
          ))}
        </div>
      </nav>

      <main className="p-4 flex flex-col gap-4 pb-24">
        {loading ? (
          <>
            {[1, 2, 3, 4, 5].map((esqueletoId) => (
              <div key={esqueletoId} className="w-full flex bg-shaday-card rounded-xl p-3 gap-4 shadow-sm border border-white/5">
                <div className="flex-1 flex flex-col justify-center py-1">
                  <div className="h-5 bg-white/10 rounded-md w-3/4 mb-3 animate-pulse"></div>
                  <div className="h-3 bg-white/5 rounded-md w-full mb-2 animate-pulse"></div>
                  <div className="h-3 bg-white/5 rounded-md w-4/5 mb-4 animate-pulse"></div>
                  <div className="h-4 bg-white/10 rounded-md w-1/3 mt-auto animate-pulse"></div>
                </div>
                <div className="w-24 h-24 rounded-lg bg-white/10 shrink-0 animate-pulse"></div>
              </div>
            ))}
          </>

        ) : itensParaExibir.length > 0 ? (
          itensParaExibir.map((item) => {
            const temVariacoes = !isAbaPromo && Array.isArray(item.variacoes) && item.variacoes.length > 0;
            return (
              <div 
                key={item.id} 
                onClick={() => setProdutoSelecionado(isAbaPromo ? { ...item, isPromo: true } : item)}
                className="w-full flex bg-shaday-card rounded-xl p-3 gap-4 shadow-sm border border-white/5 active:scale-[0.98] transition-transform cursor-pointer relative overflow-hidden hover:border-white/10"
              >
                {isAbaPromo && (
                  <div className="absolute top-0 left-0 w-1 h-full bg-orange-500"></div>
                )}
                
                <div className="flex-1 min-w-0 flex flex-col justify-center pl-1">
                  <h3 className="font-semibold text-shaday-text text-base truncate mb-1">
                    {item.nome}
                  </h3>

                  <p className="text-shaday-muted text-xs line-clamp-2 leading-relaxed pr-2">
                    {item.descricao || item.descriacao} 
                  </p>

                  {item.ingredientes && item.ingredientes.length > 0 && (
                    <p className="text-white/70 text-sm line-clamp-2 mt-1 pr-2 italic">
                      {item.ingredientes.map(i => i.nome).join(', ')}
                    </p>
                  )}

                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <span className="font-bold text-shaday-red text-sm">
                      {temVariacoes ? 'A partir de ' : ''}R$ {Number(item.preco).toFixed(2).replace('.', ',')}
                    </span>
                    {temVariacoes && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/5 text-white/70 border border-white/10">
                        +{item.variacoes.length} {item.variacoes.length === 1 ? 'opção' : 'opções'}
                      </span>
                    )}
                  </div>
                </div>
                <img
                  src={item.url_img_produto || item.url_img || logoImg}
                  alt={item.nome}
                  className="w-24 h-24 rounded-lg object-cover bg-black/50 shrink-0"
                />
              </div>
            );
          })
        ) : (
          <div className="text-center mt-10">
            <p className="text-shaday-muted text-sm">
              Nenhum item cadastrado nesta categoria ainda.
            </p>
          </div>
        )}
      </main>

      {produtoSelecionado && (
        <ProdutoModal 
          produto={produtoSelecionado} 
          onClose={() => setProdutoSelecionado(null)} 
        />
      )}
      
      {showMeusPedidos && (
        <MeusPedidosModal onClose={() => setShowMeusPedidos(false)} />
      )}

      {showAuthModal && (
        <AuthModal 
          onClose={() => setShowAuthModal(false)} 
          onSuccess={(dadosCliente) => setClienteLogado(dadosCliente)} 
        />
      )}
      
      <CartBar lojaAberta={lojaAberta} />
    </div>
  );
}