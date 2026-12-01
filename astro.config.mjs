import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://arig-si.github.io',
  integrations: [
    starlight({
      title: 'Matara',
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/arig-si' }],
      editLink: { baseUrl: 'https://github.com/arig-si/arig-si.github.io/edit/main/' },
      sidebar: [
        { label: 'Getting started', items: ['getting-started/install', 'getting-started/quickstart'] },
        { label: 'Concepts', items: ['concepts'] },
        { label: 'Guides', items: ['guides/model-access', 'guides/work-orders', 'guides/approvals', 'guides/mcp-servers', 'guides/extensions', 'guides/station-images', 'guides/station-setup', 'guides/github-extension'] },
        { label: 'Integrate', items: ['integrate/rest-api', 'integrate/command-line'] },
        { label: 'Develop', items: ['develop'] },
      ],
    }),
  ],
});
