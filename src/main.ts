import { mount } from 'svelte'
import App from './App.svelte'
import './app.css'
import './lib/install.svelte' // Listens for the browser's install offer from the start.

mount(App, { target: document.getElementById('app')! })
