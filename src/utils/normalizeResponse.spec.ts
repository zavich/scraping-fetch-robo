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
    documento: { numero: '41501418866' },
  } as Partes;
}

describe('atualizarNomesPartes', () => {
  it('não troca o reclamante pelo juiz do título "Conclusos" (1001407-88.2024.5.02.0232)', () => {
    const [resultado] = atualizarNomesPartes(
      [
        titulo(
          'Conclusos os autos para despacho (genérica) a JERONIMO AZAMBUJA FRANCO NETO',
        ),
      ],
      [parte('ANDRESSA FERRARI DO NASCIMENTO')],
    );

    expect(resultado.nome).toBe('ANDRESSA FERRARI DO NASCIMENTO');
  });

  it('não troca nome por extenso por outro nome só porque as iniciais batem', () => {
    const [resultado] = atualizarNomesPartes(
      [
        titulo(
          'Decorrido o prazo de JERONIMO AZAMBUJA FRANCO NETO em 10/10/2026',
        ),
      ],
      [parte('ANDRESSA FERRARI DO NASCIMENTO')],
    );

    expect(resultado.nome).toBe('ANDRESSA FERRARI DO NASCIMENTO');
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
      [
        titulo(
          'Decorrido o prazo de ANDRESSA FERRARI DO NASCIMENTO em 10/10/2026',
        ),
      ],
      [parte('A. F. N.')],
    );

    expect(resultado.nome).toBe('ANDRESSA FERRARI DO NASCIMENTO');
  });

  it('nome em sigla não vira o nome do magistrado', () => {
    const [resultado] = atualizarNomesPartes(
      [
        titulo(
          'Conclusos os autos para julgamento Proferir sentença a JERONIMO AZAMBUJA FRANCO NETO',
        ),
      ],
      [parte('J. A. F. N.')],
    );

    expect(resultado.nome).toBe('J. A. F. N.');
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
      [
        titulo(
          'Decorrido o prazo de ANDRESSA FERRARI DO NASCIMENTO em 10/10/2026',
        ),
      ],
      [parte('A. F. D. N.')],
    );

    expect(resultado.nome).toBe('ANDRESSA FERRARI DO NASCIMENTO');
  });

  it('não mexe em advogado', () => {
    const advogado = parte('THIAGO B P C', 'ADVOGADO');

    const [resultado] = atualizarNomesPartes(
      [
        titulo(
          'Decorrido o prazo de THIAGO BOZOGLIAN PAULINO CORREA em 10/10/2026',
        ),
      ],
      [advogado],
    );

    expect(resultado).toBe(advogado);
  });
});
