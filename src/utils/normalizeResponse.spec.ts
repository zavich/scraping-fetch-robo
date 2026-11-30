import { ItensProcesso, Partes } from 'src/interfaces';
import { atualizarNomesPartes } from './normalizeResponse';

function titulo(texto: string): ItensProcesso {
  return { titulo: texto } as ItensProcesso;
}

function parte(nome: string, tipo = 'RECLAMANTE'): Partes {
  return {
    id: 1,
    tipo,
    nome,
    polo: 'ATIVO',
    documento: { numero: '12345678909' },
  } as Partes;
}

describe('atualizarNomesPartes', () => {
  it('não troca o reclamante pelo juiz do título "Conclusos" (1001407-88.2024.5.02.0232)', () => {
    const [resultado] = atualizarNomesPartes(
      [
        titulo(
          'Conclusos os autos para despacho (genérica) a ROBERTO MARTINS CARDOSO LOPES',
        ),
      ],
      [parte('MARIANA COSTA DE LIMA')],
    );

    expect(resultado.nome).toBe('MARIANA COSTA DE LIMA');
  });

  it('não troca nome por extenso por outro nome só porque as iniciais batem', () => {
    const [resultado] = atualizarNomesPartes(
      [
        titulo(
          'Decorrido o prazo de ROBERTO MARTINS CARDOSO LOPES em 10/10/2026',
        ),
      ],
      [parte('MARIANA COSTA DE LIMA')],
    );

    expect(resultado.nome).toBe('MARIANA COSTA DE LIMA');
  });

  it('completa nome truncado com a versão por extenso do título', () => {
    const [resultado] = atualizarNomesPartes(
      [
        titulo(
          'Decorrido o prazo de SINDICATO DOS TRABALHADORES EM ENERGIA em 17/03/2025',
        ),
      ],
      [parte('SINDICATO DOS TRAB', 'RECLAMADO')],
    );

    expect(resultado.nome).toBe('SINDICATO DOS TRABALHADORES EM ENERGIA');
  });

  it('substitui nome em sigla pelo nome por extenso do título', () => {
    const [resultado] = atualizarNomesPartes(
      [titulo('Decorrido o prazo de MARIANA COSTA DE LIMA em 10/10/2026')],
      [parte('M. C. L.')],
    );

    expect(resultado.nome).toBe('MARIANA COSTA DE LIMA');
  });

  it('nome em sigla não vira o nome do magistrado', () => {
    const [resultado] = atualizarNomesPartes(
      [
        titulo(
          'Conclusos os autos para julgamento Proferir sentença a ROBERTO MARTINS CARDOSO LOPES',
        ),
      ],
      [parte('R. M. C. L.')],
    );

    expect(resultado.nome).toBe('R. M. C. L.');
  });

  it('parte mascarada não vira pedaço de título (0000482-31.2016.5.22.0104)', () => {
    const [resultado] = atualizarNomesPartes(
      [titulo('Protocolado pedido no SISBAJUD A favor do exequente')],
      [parte('S. A.', 'AUTOR')],
    );

    expect(resultado.nome).toBe('S. A.');
  });

  it('substituído mascarado não vira o nome do sindicato', () => {
    const [resultado] = atualizarNomesPartes(
      [
        titulo(
          'Decorrido o prazo de SINDICATO DOS EMPREGADOS NO COMERCIO DE LONDRINA em 10/10/2026',
        ),
      ],
      [parte('E. C.')],
    );

    expect(resultado.nome).toBe('E. C.');
  });

  it('nome mascarado com a inicial da preposição também é completado', () => {
    const [resultado] = atualizarNomesPartes(
      [titulo('Decorrido o prazo de MARIANA COSTA DE LIMA em 10/10/2026')],
      [parte('M. C. D. L.')],
    );

    expect(resultado.nome).toBe('MARIANA COSTA DE LIMA');
  });

  it.each([
    [
      'nome por extenso com palavras curtas não é tratado como sigla',
      'MARCOS DANIEL SOUZA',
      'MARIA DE SA',
      'MARIA DE SA',
    ],
    [
      'sigla sem espaços não vira o magistrado',
      'ROBERTO MARTINS CARDOSO LOPES',
      'M.C.L.',
      'M.C.L.',
    ],
    [
      'sigla sem espaços é completada com iniciais exatas',
      'SANDRA ALMEIDA',
      'S.A.',
      'SANDRA ALMEIDA',
    ],
    [
      'nome parcialmente abreviado é completado',
      'MARIANA COSTA DE LIMA',
      'MARIANA C. L.',
      'MARIANA COSTA DE LIMA',
    ],
    [
      'nome por extenso não vira outro nome que começa igual',
      'MARIANA COSTA DE LIMA',
      'MARIA COSTA DE LIMA',
      'MARIA COSTA DE LIMA',
    ],
    [
      'nome por extenso é completado com sobrenome do meio',
      'MARIA COSTA DE LIMA',
      'MARIA LIMA',
      'MARIA COSTA DE LIMA',
    ],
  ])('%s', (_caso, nomeNoTitulo, nomeDaParte, esperado) => {
    const [resultado] = atualizarNomesPartes(
      [titulo(`Decorrido o prazo de ${nomeNoTitulo} em 10/10/2026`)],
      [parte(nomeDaParte)],
    );

    expect(resultado.nome).toBe(esperado);
  });

  it('não mexe em advogado', () => {
    const advogado = parte('CARLOS E P N', 'ADVOGADO');

    const [resultado] = atualizarNomesPartes(
      [
        titulo(
          'Decorrido o prazo de CARLOS EDUARDO PEREIRA NUNES em 10/10/2026',
        ),
      ],
      [advogado],
    );

    expect(resultado).toBe(advogado);
  });
});
