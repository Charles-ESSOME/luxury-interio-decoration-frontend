// Charte graphique LUNÉA, dérivée du logo (doré sur fond bordeaux).
// - primary   : bordeaux du fond du logo (boutons, liens, en-tête, pied de page)
// - gold      : dorés des lettres (accents et textes sur fond bordeaux, étoiles)
// - secondary : neutres chauds (textes, fonds clairs) ; `gray` pointe sur la même échelle
const neutral = {
    50: '#FBF8F5',
    100: '#F5EFEA',
    200: '#E9DFD8',
    300: '#D6C7BF',
    400: '#A3918A',
    500: '#756460',
    600: '#5C4B47',
    700: '#463633',
    800: '#2F2120',
    900: '#1F1112',
};

module.exports = {
    content: [
        "./src/**/*.{html,ts,scss}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Montserrat', 'Roboto', 'sans-serif'],
                heading: ['Cormorant Garamond', 'Georgia', 'serif'],
            },
            colors: {
                primary: {
                    50: '#FBF3F5',
                    100: '#F5E1E6',
                    200: '#E8BDC7',
                    300: '#D18C9C',
                    400: '#A9445E',
                    500: '#6B0A24',
                    600: '#58071D',
                    700: '#470416',
                    800: '#3A000C',
                    900: '#28000A',
                },
                gold: {
                    50: '#FDF8EC',
                    100: '#FAEDCB',
                    200: '#F9E2AE',
                    300: '#FACF7C',
                    400: '#DBB168',
                    500: '#D19738',
                    600: '#A87526',
                    700: '#7F5720',
                    800: '#5C3F1A',
                    900: '#3D2A12',
                },
                secondary: neutral,
                gray: neutral,
            },
        },
    },
    plugins: [],
};
