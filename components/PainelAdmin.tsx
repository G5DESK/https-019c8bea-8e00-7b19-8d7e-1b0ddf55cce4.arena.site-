import { useState, useEffect } from 'react';
import { database } from '../services/database';
import { RegistroFuncionario, todosDocumentos } from '../types';

interface PainelAdminProps {
  onLogout: () => void;
}

export function PainelAdmin({ onLogout }: PainelAdminProps) {
  const [registros, setRegistros] = useState<RegistroFuncionario[]>([]);
  const [selectedRegistro, setSelectedRegistro] = useState<RegistroFuncionario | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    loadRegistros();
  }, []);

  const loadRegistros = () => {
    const data = database.getAll();
    setRegistros(data.sort((a, b) => new Date(b.dataEnvio).getTime() - new Date(a.dataEnvio).getTime()));
  };

  const filteredRegistros = registros.filter(r =>
    r.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (r.matricula && r.matricula.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleDelete = (id: string) => {
    database.delete(id);
    loadRegistros();
    setShowDeleteConfirm(null);
    if (selectedRegistro?.id === id) {
      setSelectedRegistro(null);
    }
  };

  const handleExportAll = () => {
    const json = database.exportToJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CNN_backup_cadastros_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  const handlePrintSingle = (registro: RegistroFuncionario) => {
    setSelectedRegistro(registro);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDocumentoNome = (id: string) => {
    const doc = todosDocumentos.find(d => d.id === id);
    return doc?.label || id;
  };

  const downloadDocumento = (doc: { nomeArquivo: string; dataBase64: string }) => {
    const a = document.createElement('a');
    a.href = doc.dataBase64;
    a.download = doc.nomeArquivo;
    a.click();
  };

  const downloadAllDocuments = (registro: RegistroFuncionario) => {
    registro.documentos.forEach((doc, index) => {
      setTimeout(() => {
        downloadDocumento(doc);
      }, index * 500);
    });
  };

  return (
    <div className="min-h-screen bg-slate-100 print:bg-white">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#003366] via-[#004d99] to-[#0066b3] text-white shadow-xl print:hidden">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white rounded-xl shadow-lg flex items-center justify-center p-1">
                <svg className="w-10 h-10 text-[#003366]" viewBox="0 0 64 64" fill="currentColor">
                  <path d="M32 8c-2 0-4 1-5 3L12 40c-2 4 1 8 5 8h30c4 0 7-4 5-8L37 11c-1-2-3-3-5-3zm0 6l12 24H20l12-24z"/>
                  <path d="M8 52c4 0 8-2 12-2s8 2 12 2 8-2 12-2 8 2 12 2v4c-4 0-8-2-12-2s-8 2-12 2-8-2-12-2-8 2-12 2v-4z"/>
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold">Painel Administrativo</h1>
                <p className="text-sky-200 text-sm">CNN - Cia Norte de Navegação</p>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-5 py-2.5 rounded-xl transition-all font-medium"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Sair
            </button>
          </div>
        </div>
      </header>

      {/* Print Header */}
      <div className="hidden print:block p-6 border-b-2 border-[#003366]">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-[#003366] rounded-xl flex items-center justify-center">
            <svg className="w-10 h-10 text-white" viewBox="0 0 64 64" fill="currentColor">
              <path d="M32 8c-2 0-4 1-5 3L12 40c-2 4 1 8 5 8h30c4 0 7-4 5-8L37 11c-1-2-3-3-5-3zm0 6l12 24H20l12-24z"/>
              <path d="M8 52c4 0 8-2 12-2s8 2 12 2 8-2 12-2 8 2 12 2v4c-4 0-8-2-12-2s-8 2-12 2-8-2-12-2-8 2-12 2v-4z"/>
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#003366]">CNN - Cia Norte de Navegação</h1>
            <p className="text-gray-600">Relatório de Cadastros de Colaboradores</p>
            <p className="text-sm text-gray-500">Impresso em: {formatDate(new Date().toISOString())}</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 print:p-4">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 print:hidden">
          <div className="bg-white rounded-2xl shadow-sm p-5 border-l-4 border-[#003366]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Total de Cadastros</p>
                <p className="text-3xl font-bold text-gray-800">{registros.length}</p>
              </div>
              <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center">
                <svg className="w-7 h-7 text-[#003366]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Cadastros Hoje</p>
                <p className="text-3xl font-bold text-gray-800">
                  {registros.filter(r => new Date(r.dataEnvio).toDateString() === new Date().toDateString()).length}
                </p>
              </div>
              <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center">
                <svg className="w-7 h-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Total de Documentos</p>
                <p className="text-3xl font-bold text-gray-800">
                  {registros.reduce((acc, r) => acc + r.documentos.length, 0)}
                </p>
              </div>
              <div className="w-14 h-14 bg-purple-50 rounded-2xl flex items-center justify-center">
                <svg className="w-7 h-7 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5 border-l-4 border-amber-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Esta Semana</p>
                <p className="text-3xl font-bold text-gray-800">
                  {registros.filter(r => {
                    const date = new Date(r.dataEnvio);
                    const now = new Date();
                    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    return date >= weekAgo;
                  }).length}
                </p>
              </div>
              <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center">
                <svg className="w-7 h-7 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Actions Bar */}
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-6 print:hidden">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="relative flex-1 w-full">
              <svg className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Buscar por nome, e-mail ou matrícula..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50"
              />
            </div>
            <div className="flex gap-3 w-full lg:w-auto">
              <button
                onClick={handlePrint}
                className="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-800 text-white px-5 py-3 rounded-xl transition-all font-medium"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                Imprimir
              </button>
              <button
                onClick={handleExportAll}
                className="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-[#003366] hover:bg-[#002244] text-white px-5 py-3 rounded-xl transition-all font-medium"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Exportar Backup
              </button>
            </div>
          </div>
        </div>

        {/* Lista de Registros */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden print:shadow-none print:border print:border-gray-300">
          <div className="p-5 border-b bg-gradient-to-r from-slate-50 to-gray-50 print:bg-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-800">Colaboradores Cadastrados</h2>
                <p className="text-sm text-gray-500">{filteredRegistros.length} registro(s) encontrado(s)</p>
              </div>
            </div>
          </div>

          {filteredRegistros.length === 0 ? (
            <div className="p-16 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
              </div>
              <p className="text-gray-500 text-lg font-medium">Nenhum cadastro encontrado</p>
              <p className="text-gray-400 text-sm mt-1">Os cadastros aparecerão aqui quando os colaboradores preencherem o formulário</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 print:bg-gray-100">
                  <tr>
                    <th className="px-5 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Colaborador</th>
                    <th className="px-5 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Contato</th>
                    <th className="px-5 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Tipo Sang.</th>
                    <th className="px-5 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Docs</th>
                    <th className="px-5 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Data</th>
                    <th className="px-5 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider print:hidden">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredRegistros.map((registro) => (
                    <tr key={registro.id} className="hover:bg-blue-50/50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-[#003366] to-[#0066b3] rounded-xl flex items-center justify-center text-white font-bold text-lg">
                            {registro.nome.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900">{registro.nome}</div>
                            <div className="text-sm text-gray-500">
                              {registro.cargo && <span>{registro.cargo}</span>}
                              {registro.cargo && registro.setor && <span> • </span>}
                              {registro.setor && <span>{registro.setor}</span>}
                              {registro.matricula && <span className="text-blue-600 ml-2">#{registro.matricula}</span>}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="text-sm text-gray-600">{registro.email}</div>
                        <div className="text-sm text-gray-500">{registro.telefone}</div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="px-3 py-1.5 text-sm font-bold bg-red-100 text-red-700 rounded-lg">
                          {registro.tipoSanguineo}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="px-3 py-1.5 text-sm font-semibold bg-blue-100 text-blue-700 rounded-lg">
                          {registro.documentos.length} PDF(s)
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">
                        {formatDate(registro.dataEnvio)}
                      </td>
                      <td className="px-5 py-4 print:hidden">
                        <div className="flex gap-1">
                          <button
                            onClick={() => setSelectedRegistro(registro)}
                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                            title="Ver detalhes"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => downloadAllDocuments(registro)}
                            className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                            title="Baixar todos os documentos"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handlePrintSingle(registro)}
                            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Imprimir ficha"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => setShowDeleteConfirm(registro.id)}
                            className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                            title="Excluir"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal de Detalhes */}
      {selectedRegistro && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 print:relative print:bg-white print:p-0 print:block">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto print:max-h-none print:shadow-none print:rounded-none">
            {/* Header do Modal */}
            <div className="bg-gradient-to-r from-[#003366] to-[#0066b3] px-6 py-5 print:py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center text-[#003366] font-bold text-2xl shadow-lg print:w-12 print:h-12">
                    {selectedRegistro.nome.charAt(0).toUpperCase()}
                  </div>
                  <div className="text-white">
                    <h2 className="text-xl font-bold">{selectedRegistro.nome}</h2>
                    <p className="text-sky-200 text-sm">
                      {selectedRegistro.cargo && <span>{selectedRegistro.cargo}</span>}
                      {selectedRegistro.cargo && selectedRegistro.setor && <span> • </span>}
                      {selectedRegistro.setor && <span>{selectedRegistro.setor}</span>}
                      {selectedRegistro.matricula && <span> • Matrícula: {selectedRegistro.matricula}</span>}
                    </p>
                    <p className="text-sky-300 text-xs mt-1">Cadastro: {formatDate(selectedRegistro.dataEnvio)}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedRegistro(null)}
                  className="p-2 hover:bg-white/20 rounded-xl transition-colors print:hidden"
                >
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Informações Pessoais */}
              <div className="mb-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-[#003366]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </span>
                  Informações do Colaborador
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 bg-slate-50 rounded-xl p-5">
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Nome Completo</p>
                    <p className="font-semibold text-gray-800">{selectedRegistro.nome}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">E-mail</p>
                    <p className="font-semibold text-gray-800">{selectedRegistro.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Telefone</p>
                    <p className="font-semibold text-gray-800">{selectedRegistro.telefone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Tipo Sanguíneo</p>
                    <span className="inline-block px-3 py-1 bg-red-100 text-red-700 font-bold rounded-lg">{selectedRegistro.tipoSanguineo}</span>
                  </div>
                  {selectedRegistro.matricula && (
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Matrícula</p>
                      <p className="font-semibold text-gray-800">{selectedRegistro.matricula}</p>
                    </div>
                  )}
                  {selectedRegistro.cargo && (
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Cargo</p>
                      <p className="font-semibold text-gray-800">{selectedRegistro.cargo}</p>
                    </div>
                  )}
                  {selectedRegistro.setor && (
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Setor</p>
                      <p className="font-semibold text-gray-800">{selectedRegistro.setor}</p>
                    </div>
                  )}
                  {selectedRegistro.contatoRecado && (
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Contato para Recado</p>
                      <p className="font-semibold text-gray-800">{selectedRegistro.contatoRecado}</p>
                    </div>
                  )}
                  {selectedRegistro.nomeRecadoEmergencia && (
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Contato de Emergência</p>
                      <p className="font-semibold text-gray-800">{selectedRegistro.nomeRecadoEmergencia}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Documentos */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <span className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                      <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </span>
                    Documentos Enviados ({selectedRegistro.documentos.length})
                  </h3>
                  <button
                    onClick={() => downloadAllDocuments(selectedRegistro)}
                    className="flex items-center gap-2 text-sm font-medium text-green-600 hover:text-green-700 print:hidden"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Baixar Todos
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {selectedRegistro.documentos.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between bg-slate-50 hover:bg-slate-100 rounded-xl p-4 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                          <svg className="w-6 h-6 text-red-600" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zM6 20V4h7v5h5v11H6z"/>
                          </svg>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800 text-sm">{getDocumentoNome(doc.id)}</p>
                          <p className="text-xs text-gray-500">{doc.nomeArquivo}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => downloadDocumento(doc)}
                        className="p-2 text-[#003366] hover:bg-blue-100 rounded-lg transition-colors print:hidden"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer do Modal */}
            <div className="p-6 border-t bg-slate-50 print:hidden">
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => handlePrintSingle(selectedRegistro)}
                  className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white px-5 py-2.5 rounded-xl transition-all font-medium"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                  Imprimir Ficha
                </button>
                <button
                  onClick={() => setSelectedRegistro(null)}
                  className="bg-[#003366] hover:bg-[#002244] text-white px-6 py-2.5 rounded-xl transition-all font-medium"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Exclusão */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-fadeIn">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-5">
              <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-center text-gray-800 mb-2">Confirmar Exclusão</h3>
            <p className="text-gray-600 text-center mb-6">
              Tem certeza que deseja excluir este cadastro? Todos os documentos anexados também serão removidos. Esta ação não pode ser desfeita.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 rounded-xl transition-colors font-semibold"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDelete(showDeleteConfirm)}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl transition-colors font-semibold"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Print Styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:block {
            display: block !important;
          }
          ${selectedRegistro ? `
            [class*="fixed"] {
              position: relative !important;
              visibility: visible !important;
              background: white !important;
            }
            [class*="fixed"] * {
              visibility: visible !important;
            }
          ` : ''}
        }
      `}</style>
    </div>
  );
}
