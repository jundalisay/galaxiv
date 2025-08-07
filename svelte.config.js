import adapter from '@sveltejs/adapter-cloudflare';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	// Consult https://svelte.dev/docs/kit/integrations
	// for more information about preprocessors
	preprocess: vitePreprocess(),
	kit: { adapter: adapter() }
};

export default config;



// import adapter from '@sveltejs/adapter-auto';
// import { vitePreprocess } from '@sveltejs/kit/vite';

// /** @type {import('@sveltejs/kit').Config} */
// const config = {
//     // Consult https://kit.svelte.dev/docs/integrations#preprocessors
//     // for more information about preprocessors
//     preprocess: vitePreprocess(),

//     kit: {
//         // adapter-auto might not work with some environments.
//         // If you're deploying to a specific platform (e.g., Vercel, Netlify),
//         // you might need to install and configure a specific adapter.
//         adapter: adapter()
//     }
// };

// export default config;