import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

class MemoryStorage {
  private data = new Map<string, string>();
  getItem(key: string) {
    return this.data.has(key) ? (this.data.get(key) as string) : null;
  }
  setItem(key: string, value: string) {
    this.data.set(key, value);
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
}

// Ambiente "navegador" minimo para o sessionStorage
beforeEach(() => {
  vi.stubGlobal('window', {
    sessionStorage: new MemoryStorage(),
    addEventListener: () => {},
    removeEventListener: () => {},
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

async function loadModules() {
  const session = await import('./session');
  const api = await import('./api');
  return { session, api };
}

function validSession(token = 'jwt-token') {
  return {
    token,
    expiraEm: new Date(Date.now() + 60_000).toISOString(),
    user: {
      id: 1,
      nomeCompleto: 'Recepção RFCC',
      email: 'recepcao@rfcc.org.br',
      role: 'recepcionista' as const,
      registroProfissional: null,
      especialidade: null,
    },
  };
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('sessao', () => {
  it('descarta sessao expirada', async () => {
    const { session } = await loadModules();
    session.saveSession({ ...validSession(), expiraEm: new Date(Date.now() - 1000).toISOString() });
    expect(session.getSession()).toBeNull();
  });

  it('notifica assinantes ao salvar e limpar', async () => {
    const { session } = await loadModules();
    const listener = vi.fn();
    const unsubscribe = session.subscribeSession(listener);
    session.saveSession(validSession());
    session.clearSession();
    unsubscribe();
    expect(listener).toHaveBeenCalledTimes(2);
  });
});

describe('cliente da API', () => {
  it('envia o token Bearer nas rotas protegidas', async () => {
    const { session, api } = await loadModules();
    session.saveSession(validSession('abc123'));
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([]));
    vi.stubGlobal('fetch', fetchMock);

    await api.fetchPatientsApi();

    const [, init] = fetchMock.mock.calls[0];
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer abc123');
  });

  it('nao envia token no login', async () => {
    const { session, api } = await loadModules();
    session.saveSession(validSession('abc123'));
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ token: 'novo' }));
    vi.stubGlobal('fetch', fetchMock);

    await api.loginApi('recepcao@rfcc.org.br', 'senha');

    const [, init] = fetchMock.mock.calls[0];
    expect((init.headers as Record<string, string>).Authorization).toBeUndefined();
  });

  it('limpa a sessao quando a API responde 401', async () => {
    const { session, api } = await loadModules();
    session.saveSession(validSession());
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse({ message: 'Sessão expirada' }, 401))
    );

    await expect(api.fetchAppointmentsApi()).rejects.toMatchObject({
      status: 401,
      message: 'Sessão expirada',
    });
    expect(session.getSession()).toBeNull();
  });

  it('expoe a mensagem e os erros de campo do back-end', async () => {
    const { session, api } = await loadModules();
    session.saveSession(validSession());
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse({ message: 'Verifique os campos', fieldErrors: { cpf: 'CPF inválido' } }, 400)
      )
    );

    const error = await api.fetchPatientsApi().catch((e) => e);
    expect(error).toBeInstanceOf(api.ApiError);
    expect(error.fieldErrors).toEqual({ cpf: 'CPF inválido' });
    expect(session.getSession()).not.toBeNull();
  });

  it('cria agendamento enviando IDs de profissional e procedimento', async () => {
    const { session, api } = await loadModules();
    session.saveSession(validSession());
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        id: 10,
        protocolo: 'PROT-2026-1234',
        dataAtendimento: '2026-12-01',
        horario: '14:20:00',
        periodo: 'TARDE',
        duracaoMinutos: 30,
        status: 'MARCADO',
        encaixe: true,
        notificadoWhatsapp: false,
        pacienteId: 2,
        pacienteNome: 'Ana Paula Ferreira',
        profissionalId: 3,
        profissionalNome: 'Dra. Ana Beatriz',
        procedimentoResumo: 'Colposcopia',
      }, 201)
    );
    vi.stubGlobal('fetch', fetchMock);

    const created = await api.createAppointmentApi({
      pacienteId: '2',
      dataIso: '2026-12-01',
      horario: '14:20',
      duracaoMinutos: 30,
      profissionalId: 3,
      procedimentoId: 7,
      encaixe: true,
    });

    const body = JSON.parse(fetchMock.mock.calls[0][1].body as string);
    expect(body).toMatchObject({
      dataAtendimento: '2026-12-01',
      pacienteId: 2,
      profissionalId: 3,
      procedimentoIds: [7],
      encaixe: true,
    });
    expect(body.protocolo).toBeUndefined();
    expect(created).toMatchObject({
      data: '01/12/2026',
      dataIso: '2026-12-01',
      horario: '14:20',
      periodo: 'TARDE',
      profissionalId: '3',
    });
  });

  it('nao inventa data de nascimento ao salvar paciente', async () => {
    const { api } = await loadModules();
    const payload = api.mapPatientToApi({
      id: 'new',
      nomeCompleto: ' Maria ',
      tratamento: '',
      genero: 'Feminino',
      dataNascimento: '',
      estadoCivil: '',
      cutis: '',
      naturalidade: '',
      escolaridade: '',
      cpf: '529.982.247-25',
      cns: '',
      endereco: { cep: '', logradouro: '', numero: '', complemento: '', bairro: '', cidade: '', estado: '', codigoIbge: '' },
      telefones: [{ id: 't1', numero: ' ', tipo: 'Celular', hasWhatsApp: true }],
      recepcao: { dum: '', planoSaude: '', observacoes: '' },
      anamnese: {
        primeiraRelacao: '', primeiraMenstruacao: '', anoUltimaMenstruacao: '', anoUltimoParto: '',
        partosNormais: 0, partosCesaria: 0, curetagemAno: '', cauterizacaoAno: '',
        dejaAborto: false, tomaAnticoncepcional: false, cancerFamilia: '', mamas: '', sintomas: '',
      },
    });
    expect(payload.dataNascimento).toBeNull();
    expect(payload.nomeCompleto).toBe('Maria');
    expect(payload.telefones).toHaveLength(0);
  });
});
