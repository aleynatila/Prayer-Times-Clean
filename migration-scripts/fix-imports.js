const fs = require('fs');
const path = require('path');

// Dönüşüm map'i
const replacements = [
  {
    from: /from ['"]expo-linear-gradient['"]/g,
    to: 'from "react-native-linear-gradient"',
    importFrom:
      /import \{ LinearGradient \} from ['"]expo-linear-gradient['"]/g,
    importTo: 'import LinearGradient from "react-native-linear-gradient"',
  },
  {
    from: /from ['"]expo-blur['"]/g,
    to: 'from "@react-native-community/blur"',
    importFrom: /import \{ BlurView \} from ['"]expo-blur['"]/g,
    importTo: 'import { BlurView } from "@react-native-community/blur"',
  },
];

// Dosyaları recursive olarak tara
function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    const dirPath = path.join(dir, f);
    const isDirectory = fs.statSync(dirPath).isDirectory();
    if (isDirectory) {
      if (!dirPath.includes('node_modules') && !dirPath.includes('.git')) {
        walkDir(dirPath, callback);
      }
    } else {
      if (
        f.endsWith('.js') ||
        f.endsWith('.jsx') ||
        f.endsWith('.ts') ||
        f.endsWith('.tsx')
      ) {
        callback(dirPath);
      }
    }
  });
}

// Dosyayı güncelle
function updateFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let updated = false;

  replacements.forEach(({ from, to, importFrom, importTo }) => {
    if (importFrom && content.match(importFrom)) {
      content = content.replace(importFrom, importTo);
      updated = true;
      console.log(`✅ Updated import in: ${filePath}`);
    } else if (content.match(from)) {
      content = content.replace(from, to);
      updated = true;
      console.log(`✅ Updated from in: ${filePath}`);
    }
  });

  if (updated) {
    fs.writeFileSync(filePath, content, 'utf8');
  }
}

// Ana klasörü tara
const projectRoot = path.join(__dirname, '..');
console.log('🔄 Scanning files...\n');

walkDir(projectRoot, updateFile);

console.log('\n✅ Migration complete!');
