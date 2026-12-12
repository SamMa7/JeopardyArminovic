import type { Config } from 'tailwindcss'

export default <Partial<Config>>{
  content: [
      './app/pages/**/*.vue',
      './app/storyblok/**/*.vue',
  ],
  safelist: [
    {pattern: /grid-cols-./}, 
    {pattern: /grid-rows-./,}
  ],
  theme: {
        extend: {
            colors: { 
                arminGray: '#151515',
                arminBlack: '#090909',
                arminGold: '#e5c083',
                arminBlue: '#0ecce8',
            }
        },
        fontFamily: {
            sans: ['Nanum Brush Script', 'sans'],
            serif: ['Nanum Brush Script', 'sans-serif'],
            headline: ['Nanum Brush Script', 'cursive'],
        },
    }
};
