import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function AdminCategorias() {
  const [categorias, setCategorias] = useState([]);
  const [nome, setNome] = useState('');
  const [editandoId, setEditandoId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalExclusao, setModalExclusao] = useState({ isOpen: false, id: null, nome: '' });

  const carregarCategorias = async () => {
    try {
      const token = localStorage.getItem('adminToken'); 
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/categorias`, config); 
      setCategorias(res.data);
    } catch (error) { 
      console.error("Erro ao carregar categorias:", error);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('adminToken'); 
    const config = { headers: { Authorization: `Bearer ${token}` } };

    axios.get(`${import.meta.env.VITE_API_URL}/api/categorias`, config)
      .then((res) => setCategorias(res.data))
      .catch((error) => console.error("Erro ao carregar categorias:", error))
      .finally(() => setLoading(false));
  }, []);

  const iniciarEdicao = (cat) => {
    setEditandoId(cat.id);
    setNome(cat.nome);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelarEdicao = () => {
    setEditandoId(null);
    setNome('');
  };

  const handleSalvar = async (e) => {
    e.preventDefault();
    if (!nome) return;

    try {
      const token = localStorage.getItem('adminToken');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      if (editandoId) {
        await axios.put(`${import.meta.env.VITE_API_URL}/api/categorias/${editandoId}`, { nome }, config);
      } else {
        await axios.post(`${import.meta.env.VITE_API_URL}/api/categorias`, { nome }, config);
      }
      
      cancelarEdicao();
      carregarCategorias();
      toast.success(editandoId ? "Categoria atualizada!" : "Categoria criada!");
    } catch (error) {
      console.error("Erro ao salvar categoria:", error);
      toast.error("Erro ao salvar. Verifique a rota PUT no backend!");
    }
  };
  
  const confirmarExclusao = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      await axios.delete(`${import.meta.env.VITE_API_URL}/api/categorias/${modalExclusao.id}`, config);
      
      setCategorias(prev => prev.filter(c => c.id !== modalExclusao.id));
      
      setModalExclusao({ isOpen: false, id: null, nome: '' });
      toast.success("Categoria eliminada!");
      carregarCategorias();
    } catch (error) {
      console.error("Erro ao eliminar categoria:", error);
      toast.error("Erro ao eliminar. Certifique-se que não há produtos vinculados.");
      setModalExclusao({ isOpen: false, id: null, nome: '' });
    }
  };

  if (loading) return (
    <div className="flex flex-col gap-6 w-full animate-pulse">
      <div className="h-32 bg-shaday-card border border-white/5 rounded-2xl"></div>
      <div className="bg-shaday-card rounded-2xl border border-white/5 overflow-hidden">
        <div className="p-5 border-b border-white/5">
          <div className="h-6 bg-white/10 w-48 rounded"></div>
        </div>
        <div className="flex flex-col p-4 gap-3">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="h-14 bg-[#121212] border border-white/5 rounded-xl"></div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-6 w-full relative">
      
      <div className="bg-shaday-card p-5 md:p-6 rounded-2xl border border-white/5 shadow-sm">
        <h2 className="text-white font-bold text-lg mb-6 border-b border-white/10 pb-3">
          {editandoId ? 'Editar Categoria' : 'Nova Categoria'}
        </h2>
        
        <form onSubmit={handleSalvar} className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm text-shaday-muted mb-1 ml-1">Nome da Categoria</label>
            <input 
              type="text" 
              value={nome} 
              onChange={(e) => setNome(e.target.value)} 
              placeholder="Ex: Hambúrgueres Tradicionais" 
              className="w-full bg-[#121212] border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-shaday-red" 
              required 
            />
          </div>
          
          <div className="flex gap-2 h-[50px]">
            <button type="submit" disabled={!nome} className="px-6 bg-shaday-red text-zinc-950 rounded-xl font-bold hover:bg-amber-400 transition-colors disabled:opacity-50">
              {editandoId ? 'Salvar' : 'Adicionar'}
            </button>
            {editandoId && (
              <button type="button" onClick={cancelarEdicao} className="px-6 bg-white/10 text-white rounded-xl font-bold hover:bg-white/20 transition-colors">
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-shaday-card rounded-2xl border border-white/5 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-white/5">
          <h2 className="text-white font-bold text-lg">Categorias Cadastradas</h2>
        </div>
        
        <div className="flex flex-col">
          {categorias.length === 0 ? (
            <div className="p-8 text-center text-shaday-muted text-sm">Nenhuma categoria cadastrada.</div>
          ) : (
            categorias.map((cat) => (
              <div key={cat.id} className="p-4 border-b border-white/5 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                <span className="font-medium text-white">{cat.nome}</span>
                
                <div className="flex gap-2">
                  <button 
                    onClick={() => iniciarEdicao(cat)}
                    className="text-xs px-4 py-2 rounded-lg bg-white/5 text-white hover:bg-white/10 transition-colors font-medium border border-white/10"
                  >
                    Editar
                  </button>
                  <button 
                    onClick={() => setModalExclusao({ isOpen: true, id: cat.id, nome: cat.nome })}
                    className="p-1.5 bg-white/5 hover:bg-shaday-red text-white/70 hover:text-zinc-950 rounded transition-colors border border-white/10 flex items-center justify-center"
                    title="Eliminar Categoria"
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
              Tem certeza que deseja remover a categoria <br/><span className="text-white font-bold">"{modalExclusao.nome}"</span>?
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