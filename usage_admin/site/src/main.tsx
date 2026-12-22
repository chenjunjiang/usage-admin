// 入口：挂载 App + 设计令牌（与原型同一套，亮暗双模式已过色板校验）
import { createRoot } from 'react-dom/client';
import './tokens.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(<App />);
