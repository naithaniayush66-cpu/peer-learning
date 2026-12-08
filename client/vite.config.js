import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({ plugins: [react()], test: { environment: 'jsdom' }, server: { port: 5173, proxy: { '/api/v1': 'http://localhost:8080', '/api': 'http://localhost:3000' } } });
