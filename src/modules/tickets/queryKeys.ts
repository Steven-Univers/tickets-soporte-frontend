export const ticketQueryKeys = {
  all: ['tickets'] as const,
  list: () => [...ticketQueryKeys.all, 'list'] as const,
  mine: () => [...ticketQueryKeys.all, 'mine'] as const,
  mineDetail: (ticketId: string) =>
    [...ticketQueryKeys.mine(), ticketId] as const,
  bitacoras: (ticketId: string) =>
    [...ticketQueryKeys.all, ticketId, 'bitacoras'] as const,
  adjunto: (ticketId: string, adjuntoId: number) =>
    [...ticketQueryKeys.all, ticketId, 'adjuntos', adjuntoId] as const,
  bitacoraAdjunto: (ticketId: string, bitacoraId: number, adjuntoId: number) =>
    [
      ...ticketQueryKeys.all,
      ticketId,
      'bitacoras',
      bitacoraId,
      'adjuntos',
      adjuntoId,
    ] as const,
}

export const notificationQueryKeys = {
  all: ['notificaciones'] as const,
  list: (userId: number) => [...notificationQueryKeys.all, userId] as const,
}

export const retroQueryKeys = {
  all: ['retroalimentaciones'] as const,
  list: () => [...retroQueryKeys.all, 'list'] as const,
  encuesta: (token: string) => ['encuesta', token] as const,
}
