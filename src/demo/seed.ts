// Datos ficticios para la demo. Todas las fechas son relativas a "hoy" para que
// el dashboard, las gráficas y los reportes siempre se vean actuales.
// Nombres inventados, teléfonos 000 000 0xx y ningún dato de clientes reales.

type Doc = Record<string, any> & { id: string };
export type SeedData = Record<string, Doc[]>;

// Generador pseudoaleatorio con semilla fija: la demo siempre arranca igual.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const round2 = (n: number) => Math.round(n * 100) / 100;

const products = [
  { id: 'prd-01', name: 'Cerveza Rubia 620ml', category: 'bebidas', stock: 96, minStock: 24, buyPrice: 6.5, sellPrice: 9, provider: 'Distribuidora Andina' },
  { id: 'prd-02', name: 'Cerveza Negra 620ml', category: 'bebidas', stock: 38, minStock: 12, buyPrice: 7, sellPrice: 10, provider: 'Distribuidora Andina' },
  { id: 'prd-03', name: 'Cerveza Artesanal IPA', category: 'bebidas', stock: 6, minStock: 8, buyPrice: 9, sellPrice: 14, provider: 'Cervecería del Valle' },
  { id: 'prd-04', name: 'Gaseosa 500ml', category: 'bebidas', stock: 54, minStock: 12, buyPrice: 2, sellPrice: 3.5, provider: 'Bebidas del Sur' },
  { id: 'prd-05', name: 'Agua mineral 625ml', category: 'bebidas', stock: 40, minStock: 12, buyPrice: 1.2, sellPrice: 2.5, provider: 'Bebidas del Sur' },
  { id: 'prd-06', name: 'Bebida energética', category: 'bebidas', stock: 4, minStock: 6, buyPrice: 3.5, sellPrice: 6, provider: 'Bebidas del Sur' },
  { id: 'prd-07', name: 'Chilcano', category: 'tragos', stock: 30, minStock: 10, buyPrice: 6, sellPrice: 15, provider: 'Barra propia' },
  { id: 'prd-08', name: 'Cuba libre', category: 'tragos', stock: 25, minStock: 10, buyPrice: 6, sellPrice: 14, provider: 'Barra propia' },
  { id: 'prd-09', name: 'Papas fritas en bolsa', category: 'snacks', stock: 45, minStock: 15, buyPrice: 1.5, sellPrice: 3, provider: 'Snacks Lima' },
  { id: 'prd-10', name: 'Maní salado', category: 'snacks', stock: 3, minStock: 10, buyPrice: 1, sellPrice: 2.5, provider: 'Snacks Lima' },
  { id: 'prd-11', name: 'Tequeños (6 unid.)', category: 'comida', stock: 20, minStock: 8, buyPrice: 7, sellPrice: 15, provider: 'Cocina propia' },
  { id: 'prd-12', name: 'Salchipapa', category: 'comida', stock: 18, minStock: 6, buyPrice: 6, sellPrice: 14, provider: 'Cocina propia' },
  { id: 'prd-13', name: 'Tiza para taco (caja)', category: 'accesorios', stock: 12, minStock: 4, buyPrice: 8, sellPrice: 12, provider: 'Billares Pro' },
  { id: 'prd-14', name: 'Baraja de póker', category: 'accesorios', stock: 7, minStock: 3, buyPrice: 12, sellPrice: 20, provider: 'Billares Pro' },
];

const tables = [
  { id: 'b1', name: 'Mesa Billar 1', type: 'billiard' },
  { id: 'b2', name: 'Mesa Billar 2', type: 'billiard' },
  { id: 'b3', name: 'Mesa Billar 3', type: 'billiard' },
  { id: 'b4', name: 'Mesa Billar 4', type: 'billiard' },
  { id: 'p1', name: 'Mesa Poker 1', type: 'poker' },
  { id: 'p2', name: 'Mesa Poker 2', type: 'poker' },
  { id: 'p3', name: 'Mesa Poker 3', type: 'poker' },
];

const clients = [
  'Carlos Méndez', 'Lucía Paredes', 'Jorge Salazar', 'Andrea Quispe', 'Miguel Torres',
  'Valeria Rojas', 'Diego Huamán', 'Sofía Castillo', 'Renato Flores', 'Camila Vargas',
];

export function buildSeed(now: Date = new Date()): SeedData {
  const rand = mulberry32(20261213);
  const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)]!;
  const nowMs = now.getTime();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  const settings = { id: '1', billiardRate: 15, pokerRate: 10 };
  const finance: Doc[] = [];
  const rentals: Doc[] = [];
  let seq = 0;
  const nextId = (prefix: string) => `${prefix}-${(++seq).toString().padStart(5, '0')}`;

  // Momento aleatorio de un día: los locales abren de 14:00 a 02:00.
  // Para hoy solo se generan momentos anteriores a "ahora".
  const momentOf = (dayStart: number, isToday: boolean) => {
    if (isToday) {
      const opened = Math.max(dayStart, nowMs - 10 * HOUR);
      return opened + rand() * Math.max(0, nowMs - opened - 5 * 60 * 1000);
    }
    return dayStart + 14 * HOUR + rand() * 11 * HOUR;
  };

  for (let i = 30; i >= 0; i--) {
    const dayStart = startOfToday.getTime() - i * DAY;
    const isToday = i === 0;
    const weekday = new Date(dayStart).getDay();
    const isWeekend = weekday === 0 || weekday === 5 || weekday === 6;

    // Alquileres de mesas
    const numRentals = isToday ? 6 : isWeekend ? 10 + Math.floor(rand() * 8) : 4 + Math.floor(rand() * 5);
    for (let j = 0; j < numRentals; j++) {
      const isBilliard = rand() > 0.4;
      const table = pick(tables.filter(t => t.type === (isBilliard ? 'billiard' : 'poker')));
      const hours = isBilliard ? 0.5 + rand() * 2 : 1 + rand() * 3;
      const people = isBilliard ? 1 : 2 + Math.floor(rand() * 4);
      const amount = round2(isBilliard ? hours * settings.billiardRate : hours * settings.pokerRate * people);
      const end = momentOf(dayStart, isToday);
      const start = end - hours * HOUR;
      const paymentMethod = rand() > 0.45 ? 'cash' : 'yape';

      rentals.push({
        id: nextId('rnt'),
        tableId: table.id,
        startTime: new Date(start).toISOString(),
        endTime: new Date(end).toISOString(),
        numPeople: isBilliard ? undefined : people,
        totalAmount: amount,
        paymentMethod,
        status: 'completed',
      });
      finance.push({
        id: nextId('fin'),
        type: 'income',
        category: isBilliard ? 'Alquiler Billar' : 'Alquiler Poker',
        amount,
        date: new Date(end).toISOString(),
        paymentMethod,
        description: `Alquiler ${table.name}`,
      });
    }

    // Venta de productos
    const numSales = isToday ? 5 : isWeekend ? 6 + Math.floor(rand() * 8) : 2 + Math.floor(rand() * 4);
    for (let j = 0; j < numSales; j++) {
      const product = pick(products);
      const qty = 1 + Math.floor(rand() * 4);
      finance.push({
        id: nextId('fin'),
        type: 'income',
        category: 'Venta Productos',
        amount: round2(product.sellPrice * qty),
        date: new Date(momentOf(dayStart, isToday)).toISOString(),
        paymentMethod: rand() > 0.5 ? 'cash' : 'yape',
        description: `Venta: ${product.name} x${qty}`,
      });
    }

    // Egresos: reposición cada 3 días, servicios cada semana, sueldos quincenales
    if (i % 3 === 0) {
      const product = pick(products);
      const qty = 12 + Math.floor(rand() * 24);
      finance.push({
        id: nextId('fin'),
        type: 'expense',
        category: 'Compra Inventario',
        amount: round2(product.buyPrice * qty),
        date: new Date(isToday ? momentOf(dayStart, true) : dayStart + 13 * HOUR).toISOString(),
        paymentMethod: 'cash',
        description: `Reposición: ${product.name} x${qty}`,
      });
    }
    if (i % 7 === 2) {
      finance.push({
        id: nextId('fin'),
        type: 'expense',
        category: 'Servicios',
        amount: round2(60 + rand() * 120),
        date: new Date(dayStart + 12 * HOUR).toISOString(),
        paymentMethod: rand() > 0.5 ? 'cash' : 'yape',
        description: pick(['Pago de luz', 'Pago de agua', 'Internet y cable', 'Mantenimiento de paños']),
      });
    }
    if (i === 15 || i === 29) {
      finance.push({
        id: nextId('fin'),
        type: 'expense',
        category: 'Sueldos',
        amount: 1200,
        date: new Date(dayStart + 11 * HOUR).toISOString(),
        paymentMethod: 'yape',
        description: 'Pago quincenal de personal',
      });
    }
  }

  // Mesas en curso: dos ocupadas ahora mismo
  const activeRentals = [
    { tableId: 'b2', minutesAgo: 47 },
    { tableId: 'p1', minutesAgo: 95, numPeople: 4 },
  ];
  const tableDocs: Doc[] = tables.map(t => ({ ...t, status: 'available', currentRentalId: null }));
  for (const a of activeRentals) {
    const id = nextId('rnt');
    rentals.push({
      id,
      tableId: a.tableId,
      startTime: new Date(nowMs - a.minutesAgo * 60 * 1000).toISOString(),
      endTime: null,
      numPeople: a.numPeople,
      totalAmount: 0,
      paymentMethod: null,
      status: 'active',
    });
    const table = tableDocs.find(t => t.id === a.tableId)!;
    table.status = 'occupied';
    table.currentRentalId = id;
  }
  tableDocs.find(t => t.id === 'b4')!.status = 'maintenance';

  // Deudas: algunas pendientes y otras ya pagadas
  const debts: Doc[] = clients.slice(0, 8).map((clientName, idx) => {
    const daysAgo = 1 + Math.floor(rand() * 20);
    const pending = idx < 5;
    return {
      id: nextId('dbt'),
      clientName,
      phone: `000 000 0${(idx + 1).toString().padStart(2, '0')}`,
      amount: round2(15 + rand() * 85),
      reason: pick(['Alquiler Mesa Billar 1', 'Alquiler Mesa Poker 2', 'Venta: Cerveza Rubia 620ml x4', 'Venta: Tequeños (6 unid.) x2', 'Venta: Chilcano x3']),
      date: new Date(nowMs - daysAgo * DAY).toISOString(),
      expectedPaymentDate: new Date(nowMs + (3 + idx) * DAY).toISOString().slice(0, 10),
      status: pending ? 'pending' : 'paid',
    };
  });

  const users: Doc[] = [{ id: 'demo', username: 'demo', name: 'Usuario Demo', role: 'admin', email: 'demo@example.com' }];

  return {
    users,
    tables: tableDocs,
    rentals,
    inventory: products.map(p => ({ ...p })),
    finance,
    debts,
    settings: [settings],
  };
}
