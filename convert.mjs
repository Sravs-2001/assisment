import fs from 'fs/promises';
import path from 'path';

const map = {
  // backgrounds
  'bg-slate-950': 'bg-slate-50 dark:bg-slate-950',
  'bg-slate-900/50': 'bg-slate-200/50 dark:bg-slate-900/50',
  'bg-slate-900/60': 'bg-slate-200/60 dark:bg-slate-900/60',
  'bg-slate-900': 'bg-slate-100 dark:bg-slate-900',
  'bg-slate-800/50': 'bg-slate-200/50 dark:bg-slate-800/50',
  'bg-slate-800/80': 'bg-slate-200/80 dark:bg-slate-800/80',
  'bg-slate-800': 'bg-slate-200 dark:bg-slate-800',
  'bg-slate-700/50': 'bg-slate-300/50 dark:bg-slate-700/50',
  'bg-slate-700': 'bg-slate-300 dark:bg-slate-700',
  
  // hovers
  'hover:bg-slate-800/50': 'hover:bg-slate-300/50 dark:hover:bg-slate-800/50',
  'hover:bg-slate-800/30': 'hover:bg-slate-200/80 dark:hover:bg-slate-800/30',
  'hover:bg-slate-800': 'hover:bg-slate-300 dark:hover:bg-slate-800',
  'hover:bg-slate-700': 'hover:bg-slate-400 dark:hover:bg-slate-700',
  
  // text colors
  'text-slate-100': 'text-slate-900 dark:text-slate-100',
  'text-slate-200': 'text-slate-800 dark:text-slate-200',
  'text-slate-300': 'text-slate-700 dark:text-slate-300',
  'text-slate-400': 'text-slate-600 dark:text-slate-400',
  'text-slate-500': 'text-slate-500 dark:text-slate-500',
  
  // hover text
  'hover:text-slate-200': 'hover:text-slate-800 dark:hover:text-slate-200',
  'hover:text-slate-100': 'hover:text-slate-900 dark:hover:text-slate-100',
  'placeholder:text-slate-400': 'placeholder:text-slate-500 dark:placeholder:text-slate-400',
  
  // border colors
  'border-slate-800/80': 'border-slate-300/80 dark:border-slate-800/80',
  'border-slate-800/50': 'border-slate-300/50 dark:border-slate-800/50',
  'border-slate-800': 'border-slate-300 dark:border-slate-800',
  'border-slate-700/50': 'border-slate-300/50 dark:border-slate-700/50',
  'border-slate-700': 'border-slate-400 dark:border-slate-700',
  'hover:border-slate-800/50': 'hover:border-slate-400/50 dark:hover:border-slate-800/50',
  'hover:border-slate-800': 'hover:border-slate-400 dark:hover:border-slate-800',
  
  // ring focus
  'ring-offset-slate-900': 'ring-offset-white dark:ring-offset-slate-900',
};

async function processDir(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await processDir(fullPath);
    } else if (entry.isFile() && (fullPath.endsWith('.tsx') || fullPath.endsWith('.css') || fullPath.endsWith('.ts'))) {
      let content = await fs.readFile(fullPath, 'utf-8');
      
      let modified = false;
      const keys = Object.keys(map).sort((a, b) => b.length - a.length); // replace longest strings first
      
      for (const key of keys) {
        // Find the specific key if surrounded by spaces, quotes, template literals, or at start/end of string.
        // E.g., text-slate-100
        const regex = new RegExp(`(?<=[\\s"'\\\`])(${key.replace(/[/]/g, '\\/')})(?=[\\s"'\\\`])`, 'g');
        if (regex.test(content)) {
          // If the output class (e.g. bg-slate-50 dark:bg-slate-950) isn't already there...
          const replacement = map[key];
          content = content.replace(regex, replacement);
          modified = true;
        }
      }
      if (modified) {
        await fs.writeFile(fullPath, content);
        console.log(`Updated: ${fullPath}`);
      }
    }
  }
}

processDir(path.join(process.cwd(), 'src')).catch(console.error);
