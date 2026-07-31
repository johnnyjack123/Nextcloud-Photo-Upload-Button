const path = require('path')
const webpack = require('webpack')

module.exports = {
	entry: './src/main.js',
	output: {
		path: path.resolve(__dirname, 'js'),
		filename: 'eventupload-main.js',
		clean: false,
	},
	mode: 'production',
	// Ship a single file so the app only needs one addScript() and there are
	// no async chunks / __webpack_public_path__ concerns inside Nextcloud.
	optimization: {
		splitChunks: false,
	},
	plugins: [
		new webpack.optimize.LimitChunkCountPlugin({ maxChunks: 1 }),
		// Some bundled deps (string_decoder / crypto for chunk hashing) reference
		// Node globals. Without these the bundle throws "Cannot read properties of
		// undefined (reading 'from')" (Buffer.from) at load time and never registers.
		new webpack.ProvidePlugin({
			Buffer: ['buffer', 'Buffer'],
			process: 'process/browser',
		}),
	],
	module: {
		rules: [
			{
				// ESM in node_modules omits extensions; don't require fully specified paths
				test: /\.m?js$/,
				resolve: { fullySpecified: false },
			},
			{
				test: /\.css$/,
				use: ['style-loader', 'css-loader'],
			},
			{
				// @nextcloud libs import icon svgs as raw strings
				test: /\.svg$/,
				type: 'asset/source',
			},
		],
	},
	resolve: {
		extensions: ['.js', '.mjs', '.json'],
		alias: {
			// runtime-only Vue is enough: @nextcloud/upload ships precompiled render fns
			vue$: path.resolve(__dirname, 'node_modules/vue/dist/vue.runtime.esm.js'),
		},
		fallback: {
			// Node core modules pulled in by @nextcloud/paths / @nextcloud/upload –
			// provide real browser polyfills (mirrors Nextcloud's own build).
			path: require.resolve('path-browserify'),
			crypto: require.resolve('crypto-browserify'),
			stream: require.resolve('stream-browserify'),
			buffer: require.resolve('buffer/'),
			process: require.resolve('process/browser'),
			vm: false,
		},
	},
	// Allow importing .mjs files without fully specified extensions
	experiments: {},
}
