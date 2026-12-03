export const formatCOP = (valor: number): string => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(valor);
};

export const getTomorrowISO = (): string => {
  const manana = new Date();
  manana.setDate(manana.getDate() + 1);
  const offset = manana.getTimezoneOffset();
  const local = new Date(manana.getTime() - offset * 60 * 1000);
  return local.toISOString().split('T')[0];
};

export const getTodayISO = (): string => {
  const hoy = new Date();
  const offset = hoy.getTimezoneOffset();
  const local = new Date(hoy.getTime() - offset * 60 * 1000);
  return local.toISOString().split('T')[0];
};

export const formatDateReadable = (fechaISO: string): string => {
  const [year, month, day] = fechaISO.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('es-CO', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
};
