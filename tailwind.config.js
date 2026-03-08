// TailwindCSS configuration — Dread-Locks by CM²
module.exports = {
    content: [
        "./src/**/*.{html,ts,scss}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Montserrat', 'Roboto', 'sans-serif'],
                heading: ['Montserrat', 'Roboto', 'sans-serif'],
            },
            colors: {
                primary: {
                    50: '#fefce8',
                    100: '#fef9c3',
                    200: '#fef08a',
                    300: '#fde047',
                    400: '#f6d32d',
                    500: '#E1B20F',
                    600: '#c9a00d',
                    700: '#a17c0a',
                    800: '#7a5e08',
                    900: '#544006',
                },
                secondary: {
                    50: '#f8f8f8',
                    100: '#e5e5e5',
                    200: '#cccccc',
                    300: '#999999',
                    400: '#666666',
                    500: '#333333',
                    600: '#1a1a1a',
                    700: '#111111',
                    800: '#0a0a0a',
                    900: '#000000',
                },
            },
        },
    },
    plugins: [],
};
