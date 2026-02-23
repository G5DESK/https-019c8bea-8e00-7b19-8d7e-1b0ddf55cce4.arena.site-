import { RegistroFuncionario, DocumentoArquivo } from '../types';

const DB_KEY = 'cadastro_funcionarios_db';

export const database = {
  // Obter todos os registros
  getAll(): RegistroFuncionario[] {
    const data = localStorage.getItem(DB_KEY);
    if (!data) return [];
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  },

  // Obter registro por ID
  getById(id: string): RegistroFuncionario | null {
    const registros = this.getAll();
    return registros.find(r => r.id === id) || null;
  },

  // Adicionar novo registro
  add(registro: Omit<RegistroFuncionario, 'id' | 'dataEnvio'>): RegistroFuncionario {
    const registros = this.getAll();
    const novoRegistro: RegistroFuncionario = {
      ...registro,
      id: this.generateId(),
      dataEnvio: new Date().toISOString(),
    };
    registros.push(novoRegistro);
    localStorage.setItem(DB_KEY, JSON.stringify(registros));
    return novoRegistro;
  },

  // Deletar registro
  delete(id: string): boolean {
    const registros = this.getAll();
    const index = registros.findIndex(r => r.id === id);
    if (index === -1) return false;
    registros.splice(index, 1);
    localStorage.setItem(DB_KEY, JSON.stringify(registros));
    return true;
  },

  // Limpar todos os registros
  clear(): void {
    localStorage.removeItem(DB_KEY);
  },

  // Gerar ID único
  generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  },

  // Converter arquivo para Base64
  async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  },

  // Converter múltiplos arquivos para DocumentoArquivo[]
  async processDocumentos(
    arquivos: Record<string, File | null>,
    documentosConfig: Array<{ id: string; label: string }>
  ): Promise<DocumentoArquivo[]> {
    const documentos: DocumentoArquivo[] = [];
    
    for (const config of documentosConfig) {
      const file = arquivos[config.id];
      if (file) {
        const base64 = await this.fileToBase64(file);
        documentos.push({
          id: config.id,
          nome: config.label,
          nomeArquivo: file.name,
          dataBase64: base64,
          tipo: file.type,
        });
      }
    }
    
    return documentos;
  },

  // Exportar dados para JSON (backup)
  exportToJSON(): string {
    const registros = this.getAll();
    return JSON.stringify(registros, null, 2);
  },

  // Importar dados de JSON (restore)
  importFromJSON(jsonString: string): boolean {
    try {
      const registros = JSON.parse(jsonString);
      if (Array.isArray(registros)) {
        localStorage.setItem(DB_KEY, JSON.stringify(registros));
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },
};
