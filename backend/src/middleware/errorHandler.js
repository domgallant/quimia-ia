export function errorHandler(err, req, res, _next) {
  console.error(`[ERROR] ${err.message}`);

  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  res.status(500).json({
    error: 'Erro interno do servidor. Tente novamente.',
    code: 'INTERNAL_ERROR'
  });
}
