import './style.css';
import { Game } from './game';

const container = document.getElementById('app');
if (!container) throw new Error('Falta el contenedor #app');

new Game(container);
