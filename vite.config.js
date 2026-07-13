import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  server: {
    port: 3000,
    open: true,
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        services: resolve(__dirname, 'services.html'),
        ourWork: resolve(__dirname, 'our-work.html'),
        login: resolve(__dirname, 'login.html'),
        resetPassword: resolve(__dirname, 'reset-password.html'),
        staff: resolve(__dirname, 'staff.html'),
      },
    },
  },
});
