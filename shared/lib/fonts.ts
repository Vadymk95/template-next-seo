import { Inter } from 'next/font/google';

const inter = Inter({
    subsets: ['latin'],
    variable: '--font-inter',
    display: 'swap',
    preload: true,
    adjustFontFallback: true,
    fallback: ['system-ui', 'arial']
});

// The theme is a class on `<html>`, fixed to dark: there is no toggle, so there is nothing to flash.
export const ROOT_HTML_CLASS = `${inter.variable} dark`;
