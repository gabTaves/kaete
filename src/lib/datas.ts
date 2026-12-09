const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', ...o }).format(d);
export const dataCurta = (d: Date) => fmt(d, { day: 'numeric', month: 'short' }).replace('.', '');
export const dataLonga = (d: Date) => fmt(d, { day: 'numeric', month: 'long', year: 'numeric' });
export const mesAno = (d: Date) => fmt(d, { month: 'long', year: 'numeric' });
export const hojeUTC = () => { const h = new Date(); return new Date(Date.UTC(h.getFullYear(), h.getMonth(), h.getDate())); };
