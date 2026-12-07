import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rolldownOptions: {
      input: [
        'index.html',
        'work/atlas-x.html',
        'work/revtrack.html',
        'work/observability.html',
        'writing/index.html',
      ],
    },
  },
});
