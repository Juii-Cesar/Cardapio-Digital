import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function AdminProdutos() {
  const [produtos, setProdutos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [preco, setPreco] = useState('');
  const [idCategoria, setIdCategoria] = useState('');
  const [ingredientes, setIngredientes] = useState(''); 
  const [variacoes, setVariacoes] = useState([]);
  const [imagem, setImagem] = useState(null); 
  const [editandoId, setEditandoId] = useState(null);
  const [modalExclusao, setModalExclusao] = useState({ isOpen: false, id: null, nome: '' });

  useEffect(() => {
    Promise.all([
      axios.get(`${import.meta.env.VITE_API_URL}/api/categorias`),
      axios.get(`${import.meta.env.VITE_API_URL}/api/produtos`)
    ])
    .then(([resCategorias, resProdutos]) => {
      setCategorias(resCategorias.data);
      setProdutos(resProdutos.data);
      if (resCategorias.data.length > 0) {
        setIdCategoria(resCategorias.data[0].id);
      }
    })
    .catch(error => console.error("Erro ao carregar dados:", error))
    .finally(() => setLoading(false));
  }, []);

  const atualizarLista = async () => {
    try {
      const [resCategorias, resProdutos] = await Promise.all([
        axios.get(`${import.meta.env.VITE_API_URL}/api/categorias`),
        axios.get(`${import.meta.env.VITE_API_URL}/api/produtos`)
      ]);
      setCategorias(resCategorias.data);
      setProdutos(resProdutos.data);
    } catch (error) {
      console.error("Erro ao recarregar dados:", error);
    }
  };

  const adicionarVariacao = () => {
    setVariacoes(prev => [...prev, { nome: '', descricao: '', preco_adicional: '' }]);
  };

  const atualizarVariacao = (index, campo, valor) => {
    setVariacoes(prev =>
      prev.map((item, idx) => (idx === index ? { ...item, [campo]: valor } : item))
    );
  };

  const removerVariacao = (index) => {
    setVariacoes(prev => prev.filter((_, idx) => idx !== index));
  };

  const iniciarEdicao = (produto) => {
    setEditandoId(produto.id);
    setNome(produto.nome);
    setDescricao(produto.descricao || '');
    setPreco(String(produto.preco).replace('.', ','));
    setIdCategoria(produto.id_categoria);
    setImagem(null); 
    
    if (produto.ingredientes && produto.ingredientes.length > 0) {
      setIngredientes(produto.ingredientes.map(i => i.nome).join(', '));
    } else {
      setIngredientes('');
    }

    if (produto.variacoes && produto.variacoes.length > 0) {
      setVariacoes(
        produto.variacoes.map(v => ({
          nome: v.nome || '',
          descricao: v.descricao || '',
          preco_adicional: String(v.preco_adicional ?? 0).replace('.', ',')
        }))
      );
    } else {
      setVariacoes([]);
    }
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelarEdicao = () => {
    setEditandoId(null);
    setNome('');
    setDescricao('');
    setPreco('');
    setIngredientes('');
    setVariacoes([]);
    setImagem(null);
    const fileInput = document.getElementById('imagem-upload');
    if (fileInput) fileInput.value = '';
    
    if (categorias.length > 0) setIdCategoria(categorias[0].id);
  };

  const handleSalvar = async (e) => {
    e.preventDefault();
    if (!nome || !preco || !idCategoria) return;

    try {
      const token = localStorage.getItem('adminToken');
      
      const formData = new FormData();
      formData.append('nome', nome);
      formData.append('descricao', descricao);
      formData.append('preco', Number(String(preco).replace(',', '.')));
      formData.append('id_categoria', idCategoria);
      
      if (ingredientes) {
        const ingredientesArray = ingredientes.split(',').map(i => i.trim()).filter(i => i);
        formData.append('ingredientes', JSON.stringify(ingredientesArray));
      }

      const variacoesFormatadas = variacoes
        .filter(v => v.nome && v.nome.trim() !== '')
        .map(v => ({
          nome: v.nome.trim(),
          descricao: (v.descricao || '').trim(),
          preco_adicional: Number(String(v.preco_adicional || '0').replace(',', '.')) || 0,
          ativo: true
        }));
      formData.append('variacoes', JSON.stringify(variacoesFormatadas));

      if (imagem) {
        formData.append('imagem', imagem);
      }

      const config = {
        headers: { 
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}` 
        }
      };

      if (editandoId) {
        await axios.put(`${import.meta.env.VITE_API_URL}/api/produtos/${editandoId}`, formData, config);
      } else {
        await axios.post(`${import.meta.env.VITE_API_URL}/api/produtos`, formData, config);
      }
      
      cancelarEdicao(); 
      atualizarLista();
      toast.success("Salvo com sucesso!");
    } catch (error) {
      console.error("Erro ao salvar:", error);
      toast.error("Erro ao salvar. Verifique se o servidor está a rodar.");
    }
  };

  const confirmarExclusao = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/produtos/${modalExclusao.id}`, config);
      
      setProdutos(prev => prev.filter(p => p.id !== modalExclusao.id));
      setModalExclusao({ isOpen: false, id: null, nome: '' });
      toast.success("Produto eliminado com sucesso!");
      atualizarLista();
    } catch (error) {
      console.error("Erro ao eliminar:", error);
      toast.error("Erro ao eliminar item.");
      setModalExclusao({ isOpen: false, id: null, nome: '' });
    }
  };

  if (loading) return (
    <div className="flex flex-col gap-6 w-full animate-pulse">
      <div className="h-72 bg-shaday-card border border-white/5 rounded-2xl"></div>
      <div className="bg-shaday-card rounded-2xl border border-white/5 p-5 md:p-6">
        <div className="h-6 bg-white/10 w-48 rounded mb-6"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="h-48 bg-[#121212] border border-white/5 rounded-xl"></div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-6 relative">
      
      <div className="bg-shaday-card p-5 md:p-6 rounded-2xl border border-white/5 shadow-sm">
        <h2 className="text-white font-bold text-lg mb-6 border-b border-white/10 pb-3">
          {editandoId ? 'Editar Produto' : 'Cadastrar Novo Produto'}
        </h2>
        
        <form onSubmit={handleSalvar} className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm text-shaday-muted mb-1 ml-1">Nome do Produto</label>
              <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex: Hambúrguer X-Tudo" className="w-full bg-[#121212] border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-shaday-red" required />
            </div>
            
            <div className="w-full md:w-1/3">
              <label className="block text-sm text-shaday-muted mb-1 ml-1">Categoria</label>
              <select value={idCategoria} onChange={(e) => setIdCategoria(e.target.value)} className="w-full bg-[#121212] border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-shaday-red appearance-none" required>
                {categorias.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.nome}</option>
                ))}
              </select>
            </div>

            <div className="w-full md:w-32">
              <label className="block text-sm text-shaday-muted mb-1 ml-1">Preço Base (R$)</label>
              <input type="text" value={preco} onChange={(e) => setPreco(e.target.value)} placeholder="0,00" className="w-full bg-[#121212] border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-shaday-red" required />
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-4 items-start">
            <div className="flex-1 w-full">
              <label className="block text-sm text-shaday-muted mb-1 ml-1">Descrição</label>
              <textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Detalhes do prato..." rows="2" className="w-full bg-[#121212] border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-shaday-red resize-none mb-4" />
              
              <label className="block text-sm text-shaday-muted mb-1 ml-1">Ingredientes (Separados por vírgula)</label>
              <input type="text" value={ingredientes} onChange={(e) => setIngredientes(e.target.value)} placeholder="Pão, Carne 180g, Queijo, Bacon..." className="w-full bg-[#121212] border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-shaday-red" />
            </div>

            <div className="flex-1 w-full flex flex-col justify-between h-full">
              <div>
                <label className="block text-sm text-shaday-muted mb-1 ml-1">Imagem do Produto (Upload)</label>
                <input 
                  id="imagem-upload"
                  type="file" 
                  accept="image/*"
                  onChange={(e) => setImagem(e.target.files[0])} 
                  className="w-full bg-[#121212] border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-shaday-red file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-white/5 file:text-white hover:file:bg-white/10 transition-all cursor-pointer" 
                />
                {editandoId && <p className="text-xs text-shaday-muted mt-2 ml-1">Deixe em branco para manter a imagem atual.</p>}
              </div>
            </div>
          </div>

          <div className="bg-[#121212] border border-white/10 rounded-xl p-4 mt-1">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-sm font-bold text-white">Variações / Tamanhos (Opcional)</h3>
                <p className="text-xs text-shaday-muted">Ex: Duplo (+R$ 3,00), Triplo (+R$ 6,00) sem precisar criar outro item no cardápio.</p>
              </div>
              <button
                type="button"
                onClick={adicionarVariacao}
                className="text-xs font-bold px-3 py-2 rounded-lg bg-shaday-red/15 text-shaday-red border border-shaday-red/30 hover:bg-shaday-red hover:text-zinc-950 transition-colors shrink-0"
              >
                + Adicionar Opção
              </button>
            </div>

            {variacoes.length > 0 && (
              <div className="flex flex-col gap-3 mt-3">
                {variacoes.map((variacao, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-2 bg-black/30 p-3 rounded-lg border border-white/5 items-center">
                    <div className="md:col-span-3">
                      <input
                        type="text"
                        value={variacao.nome}
                        onChange={(e) => atualizarVariacao(index, 'nome', e.target.value)}
                        placeholder="Nome (Ex: Duplo)"
                        className="w-full bg-[#121212] border border-white/10 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-shaday-red"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <input
                        type="text"
                        value={variacao.preco_adicional}
                        onChange={(e) => atualizarVariacao(index, 'preco_adicional', e.target.value)}
                        placeholder="+ R$ 0,00"
                        className="w-full bg-[#121212] border border-white/10 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-shaday-red"
                      />
                    </div>
                    <div className="md:col-span-6">
                      <input
                        type="text"
                        value={variacao.descricao}
                        onChange={(e) => atualizarVariacao(index, 'descricao', e.target.value)}
                        placeholder="Descrição (Ex: 2 carnes, 2 queijos cheddar, bacon...)"
                        className="w-full bg-[#121212] border border-white/10 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-shaday-red"
                      />
                    </div>
                    <div className="md:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => removerVariacao(index)}
                        className="w-9 h-9 rounded-lg bg-white/5 hover:bg-shaday-red text-white/70 hover:text-zinc-950 transition-colors flex items-center justify-center border border-white/10"
                        title="Remover opção"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-2 mt-2 h-[50px]">
            <button type="submit" disabled={!nome || !preco} className="flex-1 bg-shaday-red text-zinc-950 rounded-xl font-bold hover:bg-amber-400 transition-colors disabled:opacity-50">
              {editandoId ? 'Salvar Alterações' : 'Adicionar Produto'}
            </button>
            {editandoId && (
              <button type="button" onClick={cancelarEdicao} className="px-6 bg-white/10 text-white rounded-xl font-bold hover:bg-white/20 transition-colors">
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-shaday-card rounded-2xl border border-white/5 shadow-sm p-5 md:p-6">
        <h2 className="text-white font-bold text-lg mb-6 border-b border-white/10 pb-3">Produtos Cadastrados</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {produtos.length === 0 ? (
            <p className="text-shaday-muted col-span-full text-center py-8 border-2 border-dashed border-white/5 rounded-xl">Nenhum produto cadastrado.</p>
          ) : (
            produtos.map((produto) => (
              <div key={produto.id} className="bg-[#121212] rounded-xl border border-white/5 overflow-hidden flex flex-col hover:border-white/10 transition-colors">

                <div className="h-32 bg-black/40 relative">
                  {produto.url_img_produto ? (
                    <img src={produto.url_img_produto} alt={produto.nome} className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex items-center justify-center h-full text-shaday-muted text-xs">Sem Imagem</div>
                  )}
                  <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded text-[10px] font-bold text-white/90 uppercase tracking-wider">
                    {categorias.find(c => String(c.id) === String(produto.id_categoria))?.nome || 'Categoria'}
                  </div>
                </div>

                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-bold text-white text-base mb-1 truncate">{produto.nome}</h3>
                  <p className="text-shaday-muted text-xs line-clamp-2 mb-1">{produto.descricao}</p>
                  
                  {produto.ingredientes && produto.ingredientes.length > 0 && (
                    <p className="text-white/70 text-sm mt-1.5 line-clamp-2 italic">
                      {produto.ingredientes.map(i => i.nome).join(', ')}
                    </p>
                  )}

                  {produto.variacoes && produto.variacoes.length > 0 && (
                    <span className="inline-block w-fit mt-2 text-[11px] font-bold px-2 py-0.5 rounded bg-shaday-red/15 text-shaday-red border border-shaday-red/30">
                      +{produto.variacoes.length} {produto.variacoes.length === 1 ? 'opção' : 'opções'}
                    </span>
                  )}
                  
                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/5">
                    <span className="font-bold text-shaday-red">
                      R$ {Number(produto.preco).toFixed(2).replace('.', ',')}
                    </span>

                    <div className="flex gap-2">
                      <button 
                        onClick={() => iniciarEdicao(produto)}
                        className="text-xs bg-white/5 hover:bg-white/10 text-white px-3 py-1.5 rounded transition-colors font-medium border border-white/10"
                      >
                        Editar
                      </button>

                      <button 
                        onClick={() => setModalExclusao({ isOpen: true, id: produto.id, nome: produto.nome })}
                        className="p-1.5 bg-white/5 hover:bg-shaday-red text-white/70 hover:text-zinc-950 rounded transition-colors border border-white/10 flex items-center justify-center"
                        title="Eliminar Produto"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          <line x1="10" y1="11" x2="10" y2="17"></line>
                          <line x1="14" y1="11" x2="14" y2="17"></line>
                        </svg>
                      </button>
                    </div>

                  </div>
                </div>

              </div>
            ))
          )}
        </div>
      </div>

      {modalExclusao.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#121212] border border-white/10 rounded-2xl p-6 w-full max-w-sm flex flex-col items-center text-center shadow-2xl">
            <div className="w-14 h-14 bg-shaday-red/10 rounded-full flex items-center justify-center mb-4 border border-shaday-red/20 text-shaday-red">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
            </div>
            <h3 className="text-white font-bold text-lg mb-1">Confirmar Exclusão</h3>
            <p className="text-shaday-muted text-sm mb-6">
              Tem certeza que deseja remover o produto <br/><span className="text-white font-bold">"{modalExclusao.nome}"</span>?
            </p>
            <div className="flex w-full gap-3">
              <button onClick={() => setModalExclusao({ isOpen: false, id: null, nome: '' })} className="flex-1 py-3 rounded-xl font-bold text-white bg-white/5 hover:bg-white/10 transition-colors border border-white/10">
                Cancelar
              </button>
              <button onClick={confirmarExclusao} className="flex-1 py-3 rounded-xl font-bold text-zinc-950 bg-shaday-red hover:bg-amber-400 transition-colors">
                Remover
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}