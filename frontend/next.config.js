/**
 * Next.js configuration with strict port enforcement
 * and development proxy for API requests
 */
const path = require('path');
const { validatePort } = require('../utils/portValidator');

// Load environment variables from root .env
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

async function validatePorts() {
    const frontendPort = process.env.FRONTEND_PORT;
    const backendPort = process.env.BACKEND_PORT;

    // Validate both ports
    await validatePort({ port: frontendPort, name: 'Frontend' });
    await validatePort({ port: backendPort, name: 'Backend' });

    return { frontendPort, backendPort };
}

async function getBackendPort() {
    const { backendPort } = await validatePorts();
    return backendPort;
  
  // Then try reading from .env
  try {
    const envPath = path.resolve(__dirname, '..', '.env');
    if (fs.existsSync(envPath)) {
      const envContent = fs.readFileSync(envPath, 'utf8');
      const match = envContent.match(/^\s*BACKEND_PORT\s*=\s*(.+)$/m);
      if (match) return match[1].trim();
    }
  } catch (e) {
    console.warn('Warning: Could not read BACKEND_PORT from .env:', e.message);
  }
  return 4000;
}

module.exports = {
  reactStrictMode: true,
  async rewrites() {
    const backendPort = getBackendPort();
    console.log(`Next.js API rewrites targeting backend on port ${backendPort}`);
    return [
      {
        source: '/api/:path*',
        destination: `http://localhost:${backendPort}/api/:path*`
      }
    ];
  }
};
