# Carambola Club · Panel administrativo para billar y póker (demo)

Panel web para administrar un local de billar y póker: control de mesas con cronómetro en tiempo real,
inventario y ventas de barra, caja diaria por método de pago, cuentas por cobrar de clientes y reportes
exportables a Excel.

> **Aviso:** esta es la versión de demostración de una aplicación que está en producción para un cliente real.
> El nombre "Carambola Club", el logo y todos los datos (clientes, productos, transacciones) son **ficticios**.
> La demo no usa servidor ni base de datos: todo se guarda en el `localStorage` de tu navegador.

**Demo en vivo:** [https://billar-poker-demo.vercel.app](https://billar-poker-demo.vercel.app) _(placeholder)_

| Usuario | Contraseña |
|---------|------------|
| `demo`  | `demo123`  |

Las credenciales ya vienen cargadas en el formulario: solo pulsa **"Entrar a la demo"**.
El banner superior tiene el botón **"Restablecer datos"** para volver a los datos de ejemplo.

## Funcionalidades

- **Dashboard:** ingresos, egresos y ganancia del día, deudas pendientes, ocupación de mesas, alertas de stock
  bajo, gráfica de ingresos de los últimos 7 días e ingresos por método de pago.
- **Mesas:** mesas de billar (tarifa por hora) y de póker (tarifa por persona y hora) con cronómetro en vivo,
  horas fijas o libres, cobro en efectivo, Yape o a cuenta (deuda), alta y baja de mesas y configuración de tarifas.
- **Inventario:** catálogo en tarjetas con imagen (comprimida en el cliente), búsqueda, alertas de stock mínimo,
  registro de ventas y reposiciones que impactan automáticamente en finanzas.
- **Finanzas:** movimientos del día con desglose efectivo / Yape, registro de gastos y eliminación de movimientos.
- **Deudas:** cuentas por cobrar por cliente (se acumulan si el cliente ya tiene deuda pendiente) y registro del pago.
- **Reportes:** comparativo contra el periodo anterior, productos más vendidos, horas de uso por tipo de mesa
  y exportación a Excel.
- **Roles:** rutas y acciones restringidas por rol (`admin` / `staff`). El usuario demo es `admin`.

## Stack

| Capa | Producción | Demo |
|------|------------|------|
| Framework | Vue 3 (Composition API) + TypeScript | Igual |
| Build | Vite | Igual |
| Estado | Pinia | Igual |
| Estilos | Tailwind CSS 4 | Igual |
| Gráficas | Chart.js + vue-chartjs | Igual |
| Exportación | SheetJS (xlsx) | Igual |
| Iconos | Lucide | Igual |
| Base de datos | Firebase Firestore con suscripciones en tiempo real (`onSnapshot`) | `localStorage` con la misma API y suscripciones simuladas (incluso entre pestañas) |
| Autenticación | Firebase Authentication + roles en Firestore | Login local `demo` / `demo123`, sin servidor |
| Hosting | Vercel | Vercel |

## Cómo se construyó la demo

Toda la app habla con el backend a través de un único servicio (`src/services/api.service.ts`) con la API
`getAll`, `getOne`, `create`, `update`, `delete` y `subscribe`. En la demo ese servicio se reimplementó sobre
`localStorage` conservando exactamente la misma firma, así que los stores de Pinia, las vistas y los componentes
son los mismos que en producción.

Los datos de ejemplo (`src/demo/seed.ts`) se generan con fechas relativas a hoy (últimos 30 días, más mesas
ocupadas en este momento), por lo que el dashboard y los reportes siempre se ven actuales.

## Estructura

```
src/
├── demo/
│   ├── seed.ts          # Datos ficticios generados relativos a la fecha actual
│   └── storage.ts       # "Base de datos" en localStorage, suscripciones y resetDemo()
├── services/
│   └── api.service.ts   # Capa de datos (misma API que la versión con Firestore)
├── stores/              # Pinia: auth, tables, inventory, finance, debts
├── views/               # Dashboard, Mesas, Inventario, Finanzas, Deudas, Reportes, Login
├── layouts/             # MainLayout (sidebar + topbar)
├── components/          # TableCard, DemoBanner
├── router/              # Rutas y guardas por rol
└── styles/              # Tailwind y estilos globales
```

## Ejecutar en local

Requiere Node.js 20.19+ o 22.12+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check (vue-tsc) + build de producción
npm run preview    # sirve el build
```

No necesita variables de entorno.

## Desplegar en Vercel

1. Importa el repositorio en [vercel.com/new](https://vercel.com/new).
2. Vercel detecta Vite automáticamente (build `npm run build`, salida `dist`).
3. Despliega. `vercel.json` ya incluye el rewrite a `index.html` para las rutas del router.
