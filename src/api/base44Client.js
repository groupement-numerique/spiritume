// Spiritu sans Base44 : client local.
// Les scans et les rapports sont gardés dans le navigateur du visiteur (localStorage).
// Les services qui demandent un serveur (IA, image, e-mail, SMS, agent) ne sont pas
// disponibles dans cette version statique : ils renvoient une erreur claire.

const PREFIX = 'spiritu_';

const readAll = (name) => {
  try {
    return JSON.parse(window.localStorage.getItem(PREFIX + name) || '[]');
  } catch {
    return [];
  }
};

const writeAll = (name, rows) => {
  try {
    window.localStorage.setItem(PREFIX + name, JSON.stringify(rows));
  } catch {
    // stockage plein ou bloqué : on continue sans sauvegarde
  }
};

const newId = () =>
  (window.crypto && window.crypto.randomUUID)
    ? window.crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2);

const sortRows = (rows, sort) => {
  if (!sort) return rows;
  const desc = sort.startsWith('-');
  const key = desc ? sort.slice(1) : sort;
  return [...rows].sort((a, b) => {
    const va = a[key] ?? '';
    const vb = b[key] ?? '';
    if (va < vb) return desc ? 1 : -1;
    if (va > vb) return desc ? -1 : 1;
    return 0;
  });
};

const notFound = (name, id) => {
  const err = new Error(`${name} ${id} introuvable sur cet appareil`);
  err.status = 404;
  return err;
};

const makeEntity = (name) => ({
  async create(data) {
    const now = new Date().toISOString();
    const row = { ...data, id: newId(), created_date: now, updated_date: now };
    writeAll(name, [...readAll(name), row]);
    return row;
  },
  async get(id) {
    const row = readAll(name).find((r) => r.id === id);
    if (!row) throw notFound(name, id);
    return row;
  },
  async update(id, data) {
    const rows = readAll(name);
    const i = rows.findIndex((r) => r.id === id);
    if (i < 0) throw notFound(name, id);
    rows[i] = { ...rows[i], ...data, updated_date: new Date().toISOString() };
    writeAll(name, rows);
    return rows[i];
  },
  async delete(id) {
    writeAll(name, readAll(name).filter((r) => r.id !== id));
  },
  async list(sort, limit) {
    const rows = sortRows(readAll(name), sort);
    return limit ? rows.slice(0, limit) : rows;
  },
  async filter(query = {}, sort, limit) {
    const rows = sortRows(
      readAll(name).filter((r) => Object.entries(query).every(([k, v]) => r[k] === v)),
      sort
    );
    return limit ? rows.slice(0, limit) : rows;
  },
});

const unavailable = (service) => async () => {
  const err = new Error(`${service} : service non disponible dans la version statique de Spiritu`);
  err.code = 'unavailable';
  throw err;
};

export const base44 = {
  entities: new Proxy({}, {
    get: (cache, name) => {
      if (typeof name !== 'string') return undefined;
      if (!cache[name]) cache[name] = makeEntity(name);
      return cache[name];
    },
  }),
  integrations: {
    Core: {
      // Le fichier audio reste dans le navigateur, le temps de la visite.
      UploadFile: async ({ file }) => ({ file_url: URL.createObjectURL(file) }),
      InvokeLLM: unavailable('Analyse IA'),
      GenerateImage: unavailable('Image IA'),
      SendEmail: unavailable('E-mail'),
      SendSMS: unavailable('SMS'),
      ExtractDataFromUploadedFile: unavailable('Lecture de fichier'),
    },
  },
  auth: {
    me: async () => {
      const err = new Error('Pas de compte dans la version statique');
      err.status = 401;
      throw err;
    },
    isAuthenticated: async () => false,
    logout: () => {},
    redirectToLogin: () => {},
  },
  agents: {
    createConversation: unavailable('Agent'),
    subscribeToConversation: unavailable('Agent'),
    addMessage: unavailable('Agent'),
  },
  appLogs: {
    logUserInApp: async () => {},
  },
};
