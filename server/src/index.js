import { app } from './app.js';

if (!process.env.TOKEN_SECRET) {
  console.error('Set TOKEN_SECRET in server/.env first.');
  process.exit(1);
}
const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`SkillSwap API running on http://localhost:${port}`));