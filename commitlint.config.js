module.exports = {
    extends: ['@commitlint/config-conventional'],
    rules: {
        // --- Structure ---
        'type-empty': [2, 'never'],
        'scope-empty': [2, 'never'],

        // --- Type rules ---
        'type-case': [2, 'always', 'lower-case'],
        'type-enum': [2, 'always', ['chore', 'docs', 'feat', 'fix', 'refactor', 'style', 'test']],

        // --- Scope rules ---
        'scope-case': [2, 'always', ['kebab-case']],
        'scope-enum': [2, 'always', ['core', 'config', 'ci', 'common', 'utils', 'movies', 'seeders', 'genres', 'ollama']],

        // --- Subject rules ---
        'subject-empty': [2, 'never'],
        'subject-full-stop': [2, 'never', '.'],
        'subject-case': [2, 'never', ['start-case', 'pascal-case', 'upper-case', 'sentence-case']],

        // --- Length ---
        'header-max-length': [2, 'always', 255],
        'body-max-line-length': [2, 'always', 255],

        // --- Optional formatting ---
        'body-leading-blank': [1, 'always'],
        'footer-leading-blank': [1, 'always'],
    },
};
