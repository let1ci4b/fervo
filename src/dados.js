// Dados da Fervo: a única fonte dos sabores, da caixa e do quiz (o HTML tem o mesmo texto, para funcionar sem JavaScript).
// Mudou aqui, mude também no index.html (seções Sabores, Quiz e Caixa).

export const SABORES = [
  { id: 'caju', nome: 'Caju', com: 'com limão', cor: '#F47A2E', mascote: 'Tito', fala: 'Puxa a festa!',
    frutas: [{ x: 10, y: 20, p: 0 }, { x: 74, y: 14, p: 1 }, { x: 68, y: 68, p: 2 }] },
  { id: 'acerola', nome: 'Acerola', com: 'com pitanga', cor: '#F24E62', mascote: 'Ceci', fala: 'Não para de dançar!',
    frutas: [{ x: 14, y: 16, p: 0 }, { x: 76, y: 20, p: 1 }, { x: 64, y: 70, p: 2 }] },
  { id: 'maracuja', nome: 'Maracujá', com: 'com hortelã', cor: '#F6C531', mascote: 'Mara', fala: 'A calma da turma.',
    frutas: [{ x: 8, y: 24, p: 0 }, { x: 78, y: 12, p: 1 }, { x: 70, y: 66, p: 2 }] },
  { id: 'jabuticaba', nome: 'Jabuticaba', com: 'com uva', cor: '#CB63B8', mascote: 'Jabu', fala: 'Da noite.',
    frutas: [{ x: 12, y: 18, p: 0 }, { x: 72, y: 18, p: 1 }, { x: 66, y: 70, p: 2 }] },
  { id: 'abacaxi', nome: 'Abacaxi', com: 'com capim-santo', cor: '#BCD14A', mascote: 'Capi', fala: 'Vive na praia!',
    frutas: [{ x: 10, y: 22, p: 0 }, { x: 76, y: 16, p: 1 }, { x: 70, y: 68, p: 2 }] }
];

export const CAIXAS = [
  { tamanho: 6, preco: 66 },
  { tamanho: 12, preco: 120 }
];

// pontos do quiz: pergunta → opção → { sabor: pontos }
export const QUIZ = {
  role: {
    praia: { abacaxi: 2, caju: 1 },
    pista: { acerola: 2, caju: 1 },
    sofa: { maracuja: 2 },
    noite: { jabuticaba: 2, acerola: 1 }
  },
  hora: {
    manha: { caju: 2, abacaxi: 1 },
    tarde: { abacaxi: 2, maracuja: 1 },
    fim: { acerola: 2, maracuja: 1 },
    madrugada: { jabuticaba: 2 }
  },
  gosto: {
    azedinho: { caju: 2, acerola: 1 },
    meio: { abacaxi: 1, acerola: 1, maracuja: 1 },
    docinho: { jabuticaba: 2, maracuja: 1 },
    tantofaz: { caju: 1, acerola: 1, maracuja: 1, jabuticaba: 1, abacaxi: 1 }
  }
};
