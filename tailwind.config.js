// TailwindCSS configuration
module.exports = {
    content: [
        "./src/**/*.{html,ts,scss}",
        "./src/**/*.component.html",
        "./src/**/*.component.ts",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                heading: ['Outfit', 'sans-serif'],
            },
            colors: {
                primary: {
                    50: '#fdf3f4',
                    100: '#fbe4e6',
                    500: '#e11d48', // Rose Red
                    600: '#be123c',
                    900: '#881337',
                },
                secondary: {
                    500: '#1e293b', // Slate 800
                    900: '#0f172a',
                },
                accent: '#f59e0b', // Amber
            }
        },
    },
    plugins: [],
};
