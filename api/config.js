// El botón "ver demo" se prende o apaga con la variable de entorno DEMO_ACTIVA en Vercel
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ demo: process.env.DEMO_ACTIVA === '1' });
};
