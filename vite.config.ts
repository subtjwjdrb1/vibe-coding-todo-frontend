import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { cwd } from 'process'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // 환경변수 로드
  const env = loadEnv(mode, cwd(), '')
  
  // 백엔드 URL 설정 (환경변수가 있으면 사용, 없으면 기본값)
  const backendUrl = env.VITE_BACKEND_URL || 'http://localhost:5000'
  const isHttps = backendUrl.indexOf('https://') === 0
  
  return {
    plugins: [react()],
    server: {
      open: 'chrome', // 서버 시작 시 Chrome 브라우저에서 자동으로 열기
      proxy: {
        '/api': {
          target: backendUrl,
          changeOrigin: true,
          secure: isHttps, // HTTPS인 경우 secure: true
          // rewrite 제거: 백엔드가 /api/todos로 라우터를 등록했으므로 /api를 그대로 전달
          configure: (proxy, _options) => {
            proxy.on('error', (err, _req, _res) => {
              console.log('proxy error', err);
            });
            proxy.on('proxyReq', (proxyReq, req, _res) => {
              console.log('Sending Request to the Target:', req.method, req.url);
            });
            proxy.on('proxyRes', (proxyRes, req, _res) => {
              console.log('Received Response from the Target:', proxyRes.statusCode, req.url);
            });
          },
        },
      },
    },
  }
})
