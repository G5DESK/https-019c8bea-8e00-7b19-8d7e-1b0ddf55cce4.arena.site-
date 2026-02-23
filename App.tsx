import { useState, useEffect } from 'react';
import { FormularioFuncionario } from './components/FormularioFuncionario';
import { LoginAdmin } from './components/LoginAdmin';
import { PainelAdmin } from './components/PainelAdmin';

type Page = 'form' | 'login' | 'admin';

export function App() {
  const [currentPage, setCurrentPage] = useState<Page>('form');

  useEffect(() => {
    // Verificar se o admin já está logado
    const isLogged = localStorage.getItem('admin_logged');
    if (isLogged === 'true') {
      setCurrentPage('admin');
    }

    // Verificar parâmetro de URL para acessar o admin
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === 'true') {
      setCurrentPage('login');
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('admin_logged');
    setCurrentPage('form');
  };

  const handleLogin = () => {
    setCurrentPage('admin');
  };

  // Renderizar a página atual
  switch (currentPage) {
    case 'login':
      return (
        <LoginAdmin 
          onLogin={handleLogin} 
          onBack={() => setCurrentPage('form')} 
        />
      );
    
    case 'admin':
      return <PainelAdmin onLogout={handleLogout} />;
    
    case 'form':
    default:
      return (
        <div className="relative">
          <FormularioFuncionario />
          
          {/* Botão flutuante para acessar área admin */}
          <button
            onClick={() => setCurrentPage('login')}
            className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-[#003366] to-[#0066b3] hover:from-[#002244] hover:to-[#004d86] text-white rounded-2xl shadow-xl hover:shadow-2xl transition-all flex items-center justify-center group z-50 print:hidden"
            title="Área Administrativa"
          >
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="absolute right-full mr-4 bg-gray-900 text-white text-sm px-4 py-2 rounded-xl opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap shadow-xl">
              Área Admin (RH)
            </span>
          </button>
        </div>
      );
  }
}
