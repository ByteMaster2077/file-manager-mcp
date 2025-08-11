import path from 'path';
import os from 'os';

// Güvenlik için yasaklı dizinler
const FORBIDDEN_PATHS = [
  '/etc',
  '/sys',
  '/proc',
  '/dev',
  '/boot',
  'C:\\Windows',
  'C:\\System32',
  '/System',
  '/Library/System',
];

// Güvenli dosya uzantıları
const SAFE_EXTENSIONS = [
  '.txt', '.md', '.json', '.js', '.ts', '.py', '.html', '.css', '.xml',
  '.csv', '.log', '.conf', '.yml', '.yaml', '.ini', '.cfg',
];

// Maksimum dosya boyutu (10MB)
const MAX_FILE_SIZE = 10 * 1024 * 1024;

export function validatePath(inputPath: string): string {
  if (!inputPath || typeof inputPath !== 'string') {
    throw new Error('Geçersiz dosya yolu');
  }

  // Path traversal saldırılarını önle
  const normalizedPath = path.normalize(inputPath);
  
  if (normalizedPath.includes('..')) {
    throw new Error('Path traversal saldırıları yasaklıdır');
  }

  // Mutlak yol kontrolü
  const resolvedPath = path.resolve(normalizedPath);
  
  // Yasaklı dizinleri kontrol et
  for (const forbiddenPath of FORBIDDEN_PATHS) {
    if (resolvedPath.toLowerCase().startsWith(forbiddenPath.toLowerCase())) {
      throw new Error(`Bu dizine erişim yasaktır: ${forbiddenPath}`);
    }
  }

  // Kullanıcının home dizini dışına çıkmayı önle (opsiyonel güvenlik)
  const homeDir = os.homedir();
  const currentDir = process.cwd();