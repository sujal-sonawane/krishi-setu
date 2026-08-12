import 'dotenv/config';
import app, { setupFrontend } from './server/app';

const PORT = process.env.PORT || 3000;

setupFrontend().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}).catch(console.error);
