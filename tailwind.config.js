// TailwindCSS configuration — Luxury Interior Decoration
module.exports = {
    content: [
        "./src/**/*.{html,ts,scss}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'Roboto', 'sans-serif'],
                heading: ['Playfair Display', 'Georgia', 'serif'],
            },
            colors: {
                primary: {
                    50: '#eef2ff',
                    100: '#dce4fd',
                    200: '#b9cafc',
                    300: '#8da8f8',
                    400: '#6b8df0',
                    500: '#4B7BEC', // Bleu principal (relevé)
                    600: '#3A6AD4',
                    700: '#2D54A8',
                    800: '#1F3D7C',
                    900: '#142850',
                },
                secondary: {
                    50: '#F9FAFB',
                    100: '#F3F4F6',
                    200: '#E5E7EB',
                    300: '#D1D5DB',
                    400: '#9CA3AF',
                    500: '#6B7280', // Gris
                    600: '#4B5563',
                    700: '#374151',
                    800: '#1F2937',
                    900: '#111827',
                },
            },
        },
    },
    plugins: [],
};
