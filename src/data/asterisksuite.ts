// Funcionalidades contrastadas con la documentación oficial el 29/12/2026.
// Cada módulo enlaza su fuente. Su inclusión comercial depende del plan y alcance.
export const suiteModules = [
  { name: 'Ventas', text: 'Presupuestos, órdenes de venta, remitos, facturación y cobros dentro del circuito comercial.', path: '/procesos/ventas/' },
  { name: 'Compras', text: 'Órdenes, facturas, recepción de mercadería y pagos, con documentos vinculados para seguir cada operación.', path: '/procesos/compras/' },
  { name: 'Tesorería', text: 'Cajas, bancos, cheques, cuentas corrientes, pagos y cobros para revisar la posición financiera.', path: '/procesos/tesoreria/' },
  { name: 'Stock', text: 'Existencias por depósito, disponibilidad, reservas y reposición para organizar el abastecimiento.', path: '/procesos/stock/' },
  { name: 'Fabricación', text: 'Producción a partir de listas de materiales (BOM), consumo de insumos, ingreso de producto terminado e historial.', path: '/procesos/stock/fabricacion/' },
  { name: 'Logística', text: 'Órdenes de despacho, viajes, corredores, flota y mantenimiento para coordinar el transporte.', path: '/procesos/logistica/' },
  { name: 'Operaciones internacionales', text: 'Importaciones y exportaciones, contenedores, seguimiento, gastos y documentación asociada.', path: '/procesos/operaciones-internacionales/' },
  { name: 'Recursos humanos', text: 'Empleados, socios, vales, comisiones y cuentas corrientes vinculadas a la operación.', path: '/procesos/rrhh/' },
  { name: 'Tareas', text: 'Tableros, columnas, responsables, prioridades y vencimientos para organizar el seguimiento del trabajo.', path: '/procesos/tareas/' },
  { name: 'Reportes gerenciales', text: 'Análisis por área y empresa, filtros por período y exportaciones según los permisos del usuario.', path: '/procesos/reportes/' },
];

export const suiteDocs = 'https://docs.asterisksuite.cloud/';
