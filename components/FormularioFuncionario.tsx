import { useState } from 'react';
import { cn } from '../utils/cn';
import { database } from '../services/database';
import { documentosNecessarios, tiposSanguineos, todosDocumentos } from '../types';

interface FormData {
  nome: string;
  email: string;
  telefone: string;
  contatoRecado: string;
  nomeRecadoEmergencia: string;
  tipoSanguineo: string;
  cargo: string;
  setor: string;
  matricula: string;
}

export function FormularioFuncionario() {
  const [formData, setFormData] = useState<FormData>({
    nome: '',
    email: '',
    telefone: '',
    contatoRecado: '',
    nomeRecadoEmergencia: '',
    tipoSanguineo: '',
    cargo: '',
    setor: '',
    matricula: '',
  });

  const [documentos, setDocumentos] = useState<Record<string, File | null>>({});
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (id: string, file: File | null) => {
    setDocumentos(prev => ({ ...prev, [id]: file }));
    if (errors[id]) {
      setErrors(prev => ({ ...prev, [id]: '' }));
    }
  };

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 11) {
      return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
    return value;
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.nome.trim()) newErrors.nome = 'Nome é obrigatório';
    if (!formData.email.trim()) newErrors.email = 'E-mail é obrigatório';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'E-mail inválido';
    if (!formData.telefone.trim()) newErrors.telefone = 'Telefone é obrigatório';
    if (!formData.tipoSanguineo) newErrors.tipoSanguineo = 'Tipo sanguíneo é obrigatório';

    // Validar documentos obrigatórios
    const allDocs = [...documentosNecessarios.pessoais, ...documentosNecessarios.comprovacao];
    allDocs.forEach(doc => {
      if (doc.required && !documentos[doc.id]) {
        newErrors[doc.id] = 'Este documento é obrigatório';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const documentosProcessados = await database.processDocumentos(documentos, todosDocumentos);
      
      database.add({
        nome: formData.nome,
        email: formData.email,
        telefone: formData.telefone,
        contatoRecado: formData.contatoRecado,
        nomeRecadoEmergencia: formData.nomeRecadoEmergencia,
        tipoSanguineo: formData.tipoSanguineo,
        cargo: formData.cargo,
        setor: formData.setor,
        matricula: formData.matricula,
        documentos: documentosProcessados,
      });

      setSubmitted(true);
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao enviar o formulário. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-900 via-blue-800 to-sky-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center animate-fadeIn">
          <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">Cadastro Enviado com Sucesso!</h2>
          <p className="text-gray-600 mb-6">
            Obrigado, <span className="font-semibold text-blue-600">{formData.nome}</span>! Suas informações e documentos foram recebidos e serão processados pelo Departamento de RH da CNN.
          </p>
          <div className="bg-sky-50 border border-sky-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 text-sky-700">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm">Você receberá uma confirmação por e-mail em breve.</span>
            </div>
          </div>
          <button
            onClick={() => {
              setSubmitted(false);
              setFormData({
                nome: '',
                email: '',
                telefone: '',
                contatoRecado: '',
                nomeRecadoEmergencia: '',
                tipoSanguineo: '',
                cargo: '',
                setor: '',
                matricula: '',
              });
              setDocumentos({});
            }}
            className="w-full bg-gradient-to-r from-blue-600 to-sky-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-sky-700 transition-all shadow-lg"
          >
            Enviar Novo Formulário
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-sky-50 to-blue-100">
      {/* Header da Empresa */}
      <header className="bg-gradient-to-r from-[#003366] via-[#004d99] to-[#0066b3] shadow-xl">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Logo CNN */}
              <div className="relative">
                <div className="w-20 h-20 bg-white rounded-2xl shadow-lg flex items-center justify-center p-2">
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      <svg className="w-10 h-10 text-[#003366] animate-wave" viewBox="0 0 64 64" fill="currentColor">
                        <path d="M32 8c-2 0-4 1-5 3L12 40c-2 4 1 8 5 8h30c4 0 7-4 5-8L37 11c-1-2-3-3-5-3zm0 6l12 24H20l12-24z"/>
                        <path d="M8 52c4 0 8-2 12-2s8 2 12 2 8-2 12-2 8 2 12 2v4c-4 0-8-2-12-2s-8 2-12 2-8-2-12-2-8 2-12 2v-4z"/>
                        <rect x="30" y="14" width="4" height="16" rx="1"/>
                      </svg>
                    </div>
                    <span className="text-[8px] font-bold text-[#003366] leading-none">NAVEGAÇÃO</span>
                  </div>
                </div>
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                  CNN
                </h1>
                <p className="text-sky-200 text-sm md:text-base font-medium">
                  Cia Norte de Navegação
                </p>
              </div>
            </div>
            <div className="hidden md:block text-right">
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-xl text-white text-sm font-medium backdrop-blur-sm">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Atualização Cadastral
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Banner de Informação */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 shadow-md">
        <div className="max-w-5xl mx-auto px-4 py-3">
          <div className="flex items-start gap-3">
            <svg className="w-6 h-6 text-white flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div className="text-white text-sm">
              <strong className="font-semibold">Atenção:</strong> Todos os documentos devem estar com <strong>imagem legível</strong>, <strong>renomeados</strong> com o nome de cada documento e em <strong>formato PDF</strong>.
            </div>
          </div>
        </div>
      </div>

      {/* Formulário Principal */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Card de Dados Pessoais */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
            <div className="bg-gradient-to-r from-[#003366] to-[#0066b3] px-6 py-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-3">
                <span className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </span>
                Dados do Colaborador
              </h2>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <div className="lg:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nome Completo <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="nome"
                    value={formData.nome}
                    onChange={handleInputChange}
                    className={cn(
                      "w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50",
                      errors.nome ? "border-red-400 bg-red-50" : "border-gray-200"
                    )}
                    placeholder="Digite seu nome completo"
                  />
                  {errors.nome && <p className="mt-1.5 text-sm text-red-500 font-medium">{errors.nome}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Matrícula
                  </label>
                  <input
                    type="text"
                    name="matricula"
                    value={formData.matricula}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50"
                    placeholder="Nº da matrícula"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    E-mail Pessoal <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={cn(
                      "w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50",
                      errors.email ? "border-red-400 bg-red-50" : "border-gray-200"
                    )}
                    placeholder="seu.email@exemplo.com"
                  />
                  {errors.email && <p className="mt-1.5 text-sm text-red-500 font-medium">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Telefone <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="telefone"
                    value={formData.telefone}
                    onChange={(e) => {
                      const formatted = formatPhone(e.target.value);
                      setFormData(prev => ({ ...prev, telefone: formatted }));
                    }}
                    className={cn(
                      "w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50",
                      errors.telefone ? "border-red-400 bg-red-50" : "border-gray-200"
                    )}
                    placeholder="(00) 00000-0000"
                  />
                  {errors.telefone && <p className="mt-1.5 text-sm text-red-500 font-medium">{errors.telefone}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Tipo Sanguíneo <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="tipoSanguineo"
                    value={formData.tipoSanguineo}
                    onChange={handleInputChange}
                    className={cn(
                      "w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50",
                      errors.tipoSanguineo ? "border-red-400 bg-red-50" : "border-gray-200"
                    )}
                  >
                    <option value="">Selecione...</option>
                    {tiposSanguineos.map(tipo => (
                      <option key={tipo} value={tipo}>{tipo}</option>
                    ))}
                  </select>
                  {errors.tipoSanguineo && <p className="mt-1.5 text-sm text-red-500 font-medium">{errors.tipoSanguineo}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Cargo
                  </label>
                  <input
                    type="text"
                    name="cargo"
                    value={formData.cargo}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50"
                    placeholder="Cargo atual"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Setor
                  </label>
                  <input
                    type="text"
                    name="setor"
                    value={formData.setor}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50"
                    placeholder="Setor de trabalho"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Contato para Recado
                  </label>
                  <input
                    type="tel"
                    name="contatoRecado"
                    value={formData.contatoRecado}
                    onChange={(e) => {
                      const formatted = formatPhone(e.target.value);
                      setFormData(prev => ({ ...prev, contatoRecado: formatted }));
                    }}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50"
                    placeholder="(00) 00000-0000"
                  />
                </div>

                <div className="md:col-span-2 lg:col-span-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nome para Emergência
                  </label>
                  <input
                    type="text"
                    name="nomeRecadoEmergencia"
                    value={formData.nomeRecadoEmergencia}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50"
                    placeholder="Contato de emergência"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Documentos Pessoais */}
          <DocumentSection
            title="Documentos Pessoais"
            subtitle="RG, CPF, CNH e demais documentos de identificação"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
              </svg>
            }
            gradientFrom="#003366"
            gradientTo="#0066b3"
            documentos={documentosNecessarios.pessoais}
            uploadedDocs={documentos}
            onFileChange={handleFileChange}
            errors={errors}
          />

          {/* Dependentes */}
          <DocumentSection
            title="Dependentes"
            subtitle="Documentos dos filhos e dependentes legais (se houver)"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            }
            gradientFrom="#059669"
            gradientTo="#10b981"
            documentos={documentosNecessarios.dependentes}
            uploadedDocs={documentos}
            onFileChange={handleFileChange}
            errors={errors}
          />

          {/* Comprovação */}
          <DocumentSection
            title="Comprovação de Dados"
            subtitle="Comprovante de residência e endereço atualizado"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            }
            gradientFrom="#7c3aed"
            gradientTo="#a855f7"
            documentos={documentosNecessarios.comprovacao}
            uploadedDocs={documentos}
            onFileChange={handleFileChange}
            errors={errors}
          />

          {/* Saúde e Segurança */}
          <DocumentSection
            title="Saúde e Segurança"
            subtitle="Carteira de vacinação e certificados de NRs (quando aplicável)"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            }
            gradientFrom="#dc2626"
            gradientTo="#f87171"
            documentos={documentosNecessarios.saude}
            uploadedDocs={documentos}
            onFileChange={handleFileChange}
            errors={errors}
          />

          {/* Botão de Envio */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <button
              type="submit"
              disabled={isSubmitting}
              className={cn(
                "w-full bg-gradient-to-r from-[#003366] to-[#0066b3] text-white py-4 px-8 rounded-xl font-bold text-lg transition-all shadow-lg flex items-center justify-center gap-3",
                isSubmitting ? "opacity-70 cursor-not-allowed" : "hover:from-[#002244] hover:to-[#004d86] hover:shadow-xl transform hover:-translate-y-0.5"
              )}
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Enviando dados...
                </>
              ) : (
                <>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Enviar Atualização Cadastral
                </>
              )}
            </button>
            <p className="text-center text-sm text-gray-500 mt-4">
              Os campos marcados com <span className="text-red-500 font-bold">*</span> são obrigatórios
            </p>
          </div>
        </form>

        {/* Footer */}
        <footer className="mt-10 text-center">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-center gap-3 mb-3">
              <svg className="w-8 h-8 text-[#003366]" viewBox="0 0 64 64" fill="currentColor">
                <path d="M32 8c-2 0-4 1-5 3L12 40c-2 4 1 8 5 8h30c4 0 7-4 5-8L37 11c-1-2-3-3-5-3zm0 6l12 24H20l12-24z"/>
                <path d="M8 52c4 0 8-2 12-2s8 2 12 2 8-2 12-2 8 2 12 2v4c-4 0-8-2-12-2s-8 2-12 2-8-2-12-2-8 2-12 2v-4z"/>
              </svg>
              <div>
                <h3 className="font-bold text-[#003366]">CNN - Cia Norte de Navegação</h3>
                <p className="text-gray-500 text-sm">Departamento de Recursos Humanos</p>
              </div>
            </div>
            <p className="text-gray-400 text-xs">
              © {new Date().getFullYear()} - Todos os direitos reservados
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}

interface DocumentSectionProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  gradientFrom: string;
  gradientTo: string;
  documentos: Array<{ id: string; label: string; required?: boolean }>;
  uploadedDocs: Record<string, File | null>;
  onFileChange: (id: string, file: File | null) => void;
  errors: Record<string, string>;
}

function DocumentSection({ title, subtitle, icon, gradientFrom, gradientTo, documentos, uploadedDocs, onFileChange, errors }: DocumentSectionProps) {
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
      <div 
        className="px-6 py-4"
        style={{ background: `linear-gradient(to right, ${gradientFrom}, ${gradientTo})` }}
      >
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-white">
            {icon}
          </span>
          <div>
            <h2 className="text-lg font-bold text-white">{title}</h2>
            <p className="text-white/80 text-sm">{subtitle}</p>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {documentos.map(doc => (
            <FileUploadField
              key={doc.id}
              id={doc.id}
              label={doc.label}
              required={doc.required}
              file={uploadedDocs[doc.id] || null}
              onFileChange={onFileChange}
              error={errors[doc.id]}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

interface FileUploadFieldProps {
  id: string;
  label: string;
  required?: boolean;
  file: File | null;
  onFileChange: (id: string, file: File | null) => void;
  error?: string;
}

function FileUploadField({ id, label, required, file, onFileChange, error }: FileUploadFieldProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    onFileChange(id, selectedFile);
  };

  const handleRemove = () => {
    onFileChange(id, null);
  };

  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-2">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      
      {!file ? (
        <label
          className={cn(
            "flex items-center justify-center px-4 py-4 border-2 border-dashed rounded-xl cursor-pointer transition-all group",
            error 
              ? "border-red-300 bg-red-50 hover:bg-red-100" 
              : "border-gray-300 bg-gray-50 hover:bg-blue-50 hover:border-blue-400"
          )}
        >
          <div className="flex items-center gap-3 text-gray-500 group-hover:text-blue-600 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <span className="text-sm font-medium">Clique para anexar PDF</span>
          </div>
          <input
            type="file"
            accept=".pdf"
            onChange={handleChange}
            className="hidden"
          />
        </label>
      ) : (
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl">
          <div className="flex items-center gap-3 text-green-700 overflow-hidden">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <span className="text-sm font-medium truncate">{file.name}</span>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            className="text-red-500 hover:text-red-700 p-2 hover:bg-red-100 rounded-lg transition-colors flex-shrink-0"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      )}
      {error && <p className="mt-1.5 text-sm text-red-500 font-medium">{error}</p>}
    </div>
  );
}
