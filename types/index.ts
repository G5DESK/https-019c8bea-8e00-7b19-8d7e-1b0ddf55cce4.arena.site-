export interface RegistroFuncionario {
  id: string;
  dataEnvio: string;
  nome: string;
  email: string;
  telefone: string;
  contatoRecado: string;
  nomeRecadoEmergencia: string;
  tipoSanguineo: string;
  cargo?: string;
  setor?: string;
  matricula?: string;
  documentos: DocumentoArquivo[];
}

export interface DocumentoArquivo {
  id: string;
  nome: string;
  nomeArquivo: string;
  dataBase64: string;
  tipo: string;
}

export interface DocumentoConfig {
  id: string;
  label: string;
  required?: boolean;
}

export const documentosNecessarios = {
  pessoais: [
    { id: 'rg', label: 'RG (Carteira de Identidade)', required: true },
    { id: 'cpf', label: 'CPF', required: true },
    { id: 'titulo_eleitor', label: 'Título de Eleitor', required: true },
    { id: 'pis', label: 'PIS', required: true },
    { id: 'certidao_casamento', label: 'Certidão de Casamento (se casou após entrada na empresa)', required: false },
    { id: 'cnh', label: 'CNH (se possuir ou se a função exigir)', required: false },
    { id: 'escolaridade', label: 'Comprovante ou declaração de escolaridade atualizado', required: true },
  ],
  dependentes: [
    { id: 'certidao_nascimento_filhos', label: 'Certidão de nascimento dos filhos', required: false },
    { id: 'cpf_dependentes', label: 'CPF dos dependentes', required: false },
    { id: 'cartao_vacinacao_filhos', label: 'Cartão de vacinação (filhos até 6 anos)', required: false },
    { id: 'declaracao_matricula', label: 'Declaração de matrícula escolar (filhos de 7 a 14 anos)', required: false },
  ],
  comprovacao: [
    { id: 'comprovante_residencia', label: 'Comprovante de residência atualizado', required: true },
  ],
  saude: [
    { id: 'carteira_vacinacao', label: 'Carteira de vacinação atualizada', required: false },
    { id: 'certificados_nr', label: 'Certificados de treinamentos obrigatórios (NRs)', required: false },
  ],
};

export const tiposSanguineos = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const todosDocumentos = [
  ...documentosNecessarios.pessoais,
  ...documentosNecessarios.dependentes,
  ...documentosNecessarios.comprovacao,
  ...documentosNecessarios.saude,
];
