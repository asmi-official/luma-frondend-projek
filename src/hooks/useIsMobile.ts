import useMediaQuery from '@mui/material/useMediaQuery'

/** Phones: lists there load more while scrolling. Tablets and laptops have page numbers. */
export const useIsMobile = () => useMediaQuery('(max-width: 767px)', { noSsr: true })
