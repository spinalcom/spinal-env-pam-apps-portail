/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
	testMatch: ['**/?(*.)+(spec|test).[jt]s?(x)'],
	verbose: true,
	// Babel options live here rather than in babel.config.js so Parcel does not pick them up for the app build.
	transform: {
		'^.+\\.[jt]sx?$': ['babel-jest', {
			presets: [
				['@babel/preset-env', {targets: {node: 'current'}}],
				'@babel/preset-typescript',
			],
			plugins: [
				'babel-plugin-transform-scss',
				'@babel/proposal-class-properties',
				'@babel/proposal-object-rest-spread',
			],
		}],
	},
};
