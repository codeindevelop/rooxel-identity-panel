import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
export default defineConfig({
    plugins: [
        react(),
        tailwindcss(),
    ],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
            '@app': path.resolve(__dirname, './src/app'),
            '@core': path.resolve(__dirname, './src/core'),
            '@layouts': path.resolve(__dirname, './src/layouts'),
            '@modules': path.resolve(__dirname, './src/modules'),
            '@store': path.resolve(__dirname, './src/store'),
            '@config': path.resolve(__dirname, './src/config'),
            '@lib': path.resolve(__dirname, './src/lib'),
            '@i18n': path.resolve(__dirname, './src/i18n'),
            '@routes': path.resolve(__dirname, './src/routes'),
            '@styles': path.resolve(__dirname, './src/styles'),
            '@shared': path.resolve(__dirname, './src/shared'),
        },
    },
    server: {
        port: 3000,
        proxy: {
            '/api': {
                target: 'http://localhost:5001',
                changeOrigin: true,
            },
        },
    },
});
