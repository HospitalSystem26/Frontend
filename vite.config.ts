import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
  // Make env variables available
  define: {
    'import.meta.env.VITE_DOCTOR_API_URL': JSON.stringify(process.env.VITE_DOCTOR_API_URL || 'http://localhost:8085'),
    'import.meta.env.VITE_APPOINTMENT_API_URL': JSON.stringify(process.env.VITE_APPOINTMENT_API_URL || 'http://localhost:8084'),
    'import.meta.env.VITE_BILLING_API_URL': JSON.stringify(process.env.VITE_BILLING_API_URL || 'http://localhost:8086'),
    'import.meta.env.VITE_PHARMACY_API_URL': JSON.stringify(process.env.VITE_PHARMACY_API_URL || 'http://localhost:8087'),
    'import.meta.env.VITE_LAB_API_URL': JSON.stringify(process.env.VITE_LAB_API_URL || 'http://localhost:8088'),
    'import.meta.env.VITE_AUTH_API_URL': JSON.stringify(process.env.VITE_AUTH_API_URL || 'http://localhost:8081'),
  },
});