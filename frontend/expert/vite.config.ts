import react                from '@vitejs/plugin-react'
import { fileURLToPath }    from 'node:url'
import { defineConfig }     from 'vite'
import { loadEnv }          from 'vite'

// The expert web app is served under /experts/. In dev it proxies GraphQL to
// the local Strapi CMS (:1337) and to the auth gateway (:3000) so the browser
// hits a single origin and avoids CORS during development.
//
// Demo mode (VITE_DEMO_MODE=stage) adds a /api/stage proxy to the deployed
// stage CMS, injecting a read-only token server-side so it never reaches the
// browser bundle. Used to demo the cabinet against real data with no local
// backend.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const stageToken = env.STAGE_CMS_TOKEN ?? ''

  return {
    base: '/experts/',
    plugins: [react()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      proxy: {
        '/api/auth-gateway': {
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/auth-gateway/, '/graphql'),
          target: process.env.VITE_AUTH_GATEWAY_PROXY_TARGET ?? 'http://localhost:3000',
        },
        '/api/cms': {
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/cms/, '/graphql'),
          target: process.env.VITE_CMS_PROXY_TARGET ?? 'http://localhost:1337',
        },
        '/api/stage': {
          changeOrigin: true,
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              if (stageToken) {
                proxyReq.setHeader('Authorization', `Bearer ${stageToken}`)
              }
            })
          },
          rewrite: (path) => path.replace(/^\/api\/stage/, '/graphql'),
          secure: true,
          target: 'https://stage.cms.balkaninvest.team',
        },
      },
    },
  }
})
