import fs from 'fs/promises';
import path from 'path';
import { validatePath } from '../utils/validation.js';

export const fileOperations = {
  async readFile(filePath: string) {
    try {
      const validatedPath = validatePath(filePath);
      const content = await fs.readFile(validatedPath, 'utf-8');
      const stats = await fs.stat(validatedPath);
      
      return {
        content: [
          {
            type: 'text',
            text: `📄 Dosya okundu: ${validatedPath}\n📊 Boyut: ${stats.size} bytes\n📅 Son değişiklik: ${stats.mtime.toLocaleString('tr-TR')}\n\n📝 İçerik:\n${content}`,
          },
        ],
      };
    } catch (error) {
      throw new Error(`Dosya okuma hatası: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
    }
  },

  async writeFile(filePath: string, content: string) {
    try {
      const validatedPath = validatePath(filePath);
      const dir = path.dirname(validatedPath);
      
      // Klasör yoksa oluştur
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(validatedPath, content, 'utf-8');
      
      const stats = await fs.stat(validatedPath);
      
      return {
        content: [
          {
            type: 'text',
            text: `✅ Dosya yazıldı: ${validatedPath}\n📊 Yazılan boyut: ${stats.size} bytes\n📅 Oluşturulma: ${stats.mtime.toLocaleString('tr-TR')}`,
          },
        ],
      };
    } catch (error) {
      throw new Error(`Dosya yazma hatası: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
    }
  },

  async deleteFile(filePath: string) {
    try {
      const validatedPath = validatePath(filePath);
      const stats = await fs.stat(validatedPath);
      
      if (stats.isDirectory()) {
        throw new Error('Bu bir klasör, dosya değil. delete_directory kullanın.');
      }
      
      await fs.unlink(validatedPath);
      
      return {
        content: [
          {
            type: 'text',
            text: `🗑️ Dosya silindi: ${validatedPath}`,
          },
        ],
      };
    } catch (error) {
      throw new Error(`Dosya silme hatası: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
    }
  },

  async searchFiles(directory: string, pattern: string, recursive: boolean = false) {
    try {
      const validatedDir = validatePath(directory);
      const matchedFiles: string[] = [];
      
      const searchInDirectory = async (dir: string) => {
        const items = await fs.readdir(dir, { withFileTypes: true });
        
        for (const item of items) {
          const fullPath = path.join(dir, item.name);
          
          if (item.isFile()) {
            if (item.name.toLowerCase().includes(pattern.toLowerCase())) {
              matchedFiles.push(fullPath);
            }
          } else if (item.isDirectory() && recursive) {
            await searchInDirectory(fullPath);
          }
        }
      };
      
      await searchInDirectory(validatedDir);
      
      return {
        content: [
          {
            type: 'text',
            text: `🔍 Dosya arama sonuçları (desen: "${pattern}"):\n${
              matchedFiles.length > 0
                ? matchedFiles.map(f => `📄 ${f}`).join('\n')
                : '❌ Eşleşen dosya bulunamadı'
            }\n\n📊 Toplam: ${matchedFiles.length} dosya`,
          },
        ],
      };
    } catch (error) {
      throw new Error(`Dosya arama hatası: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
    }
  },

  async searchContent(
    directory: string,
    searchText: string,
    fileExtensions: string[] = ['.txt', '.md', '.js', '.ts', '.json', '.py'],
    recursive: boolean = false
  ) {
    try {
      const validatedDir = validatePath(directory);
      const results: Array<{ file: string; matches: Array<{ line: number; content: string }> }> = [];
      
      const searchInDirectory = async (dir: string) => {
        const items = await fs.readdir(dir, { withFileTypes: true });
        
        for (const item of items) {
          const fullPath = path.join(dir, item.name);
          
          if (item.isFile()) {
            const ext = path.extname(item.name).toLowerCase();
            if (fileExtensions.includes(ext)) {
              try {
                const content = await fs.readFile(fullPath, 'utf-8');
                const lines = content.split('\n');
                const matches: Array<{ line: number; content: string }> = [];
                
                lines.forEach((line, index) => {
                  if (line.toLowerCase().includes(searchText.toLowerCase())) {
                    matches.push({
                      line: index + 1,
                      content: line.trim(),
                    });
                  }
                });
                
                if (matches.length > 0) {
                  results.push({ file: fullPath, matches });
                }
              } catch {
                // Okunamayan dosyaları atla
              }
            }
          } else if (item.isDirectory() && recursive) {
            await searchInDirectory(fullPath);
          }
        }
      };
      
      await searchInDirectory(validatedDir);
      
      const resultText = results.length > 0
        ? results.map(result => 
            `📄 ${result.file}:\n${
              result.matches.map(match => 
                `  📍 Satır ${match.line}: ${match.content}`
              ).join('\n')
            }`
          ).join('\n\n')
        : '❌ Eşleşen içerik bulunamadı';
      
      return {
        content: [
          {
            type: 'text',
            text: `🔍 İçerik arama sonuçları (metin: "${searchText}"):\n\n${resultText}\n\n📊 Toplam: ${results.length} dosyada eşleşme`,
          },
        ],
      };
    } catch (error) {
      throw new Error(`İçerik arama hatası: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
    }
  },

  async getFileInfo(filePath: string) {
    try {
      const validatedPath = validatePath(filePath);
      const stats = await fs.stat(validatedPath);
      
      const isFile = stats.isFile();
      const isDirectory = stats.isDirectory();
      
      let fileType = '❓ Bilinmeyen';
      if (isFile) {
        const ext = path.extname(validatedPath).toLowerCase();
        const typeMap: { [key: string]: string } = {
          '.txt': '📝 Metin dosyası',
          '.md': '📋 Markdown',
          '.js': '📜 JavaScript',
          '.ts': '📘 TypeScript',
          '.json': '📊 JSON',
          '.py': '🐍 Python',
          '.html': '🌐 HTML',
          '.css': '🎨 CSS',
          '.png': '🖼️ PNG resmi',
          '.jpg': '📸 JPEG resmi',
          '.pdf': '📄 PDF',
        };
        fileType = typeMap[ext] || `📄 ${ext.toUpperCase()} dosyası`;
      } else if (isDirectory) {
        fileType = '📁 Klasör';
      }
      
      return {
        content: [
          {
            type: 'text',
            text: `📋 Dosya/Klasör Bilgileri: ${validatedPath}\n\n` +
                  `🏷️ Tür: ${fileType}\n` +
                  `📊 Boyut: ${stats.size} bytes\n` +
                  `📅 Oluşturulma: ${stats.birthtime.toLocaleString('tr-TR')}\n` +
                  `📝 Son değişiklik: ${stats.mtime.toLocaleString('tr-TR')}\n` +
                  `👀 Son erişim: ${stats.atime.toLocaleString('tr-TR')}\n` +
                  `🔒 İzinler: ${stats.mode.toString(8)}`,
          },
        ],
      };
    } catch (error) {
      throw new Error(`Dosya bilgisi alma hatası: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
    }
  },
};