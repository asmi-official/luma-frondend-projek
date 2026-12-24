import useMediaQuery from '@mui/material/useMediaQuery'

/** Phones and tablets: lists there load more while scrolling, instead of having page numbers */
export const useIsMobile = () => useMediaQuery('(max-width: 1023px)', { noSsr: true })
