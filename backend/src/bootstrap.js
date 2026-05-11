// Charge .env AVANT toute autre importation. Indispensable parce que les
// routes instancient `new Anthropic()` au module-load (lit ANTHROPIC_API_KEY
// depuis process.env à ce moment-là). Sans ce bootstrap, l'import des routes
// se fait avant dotenv.config() et la clé n'est jamais lue.
import dotenv from 'dotenv';
dotenv.config({ override: true });
