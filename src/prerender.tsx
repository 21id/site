import { renderToString } from 'react-dom/server'
import { App } from './app'

/** English first paint, built into index.html so the headline and card do not wait for the scripts. */
export const render = () => renderToString(<div data-prerender=""><App /></div>)
