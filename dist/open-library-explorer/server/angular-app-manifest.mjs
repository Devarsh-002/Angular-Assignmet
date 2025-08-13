
export default {
  bootstrap: () => import('./main.server.mjs').then(m => m.default),
  inlineCriticalCss: true,
  baseHref: '/angular-assignment-Devarsh-002/',
  locale: undefined,
  routes: [
  {
    "renderMode": 2,
    "route": "/angular-assignment-Devarsh-002"
  }
],
  entryPointToBrowserMapping: undefined,
  assets: {
    'index.csr.html': {size: 65551, hash: '560a55e9fad38d8dc73ecf894d191c0cba7e5d9144518933642d7d52ac52d465', text: () => import('./assets-chunks/index_csr_html.mjs').then(m => m.default)},
    'index.server.html': {size: 2595, hash: 'e53843a191510e3fec8f4d22b0f1a4f8252d07f66a1e464f05a9e069d8c18997', text: () => import('./assets-chunks/index_server_html.mjs').then(m => m.default)},
    'index.html': {size: 87698, hash: '6b565138c890cf61df0f764f1ec6ac18d57c8b10d6eeeb75062be36dce0e19d3', text: () => import('./assets-chunks/index_html.mjs').then(m => m.default)},
    'styles-NBCMDYKG.css': {size: 67432, hash: 'JaiXJkL4XbU', text: () => import('./assets-chunks/styles-NBCMDYKG_css.mjs').then(m => m.default)}
  },
};
