import fs from 'fs/promises';
import path from 'path';
import { validatePath } from '../utils/validation.js';

export const directoryOperations = {
  async listDirectory(dirPath: string) {
    try {
      const validatedPath = validatePath(dirPath);
      const items = await fs.readdir(validatedPath, { withFileTypes: true });
      
      const files: string[] = [];
      const directories: string[] = [];
      const others: string[] = [];
      
      for (const item of items) {
        if (item.isFile()) {
          const stats = await fs.stat(path.join(validatedPath, item.name));
          files.push(`📄 ${item.name} (${stats.size} bytes)`);
        } else if (item.isDirectory()) {
          directories.push(`📁 ${item.name}/`);
        } else {
          others.push(`❓ ${item.name}`);
        }
      }
      
      const result = [
        `📂 Klasör içeriği: ${validatedPath}`,
        '',
        ...(directories.length > 0 ? ['🗂️ Klasörler:', ...directories, ''] : []),
        ...(files.length > 0 ? ['📑 Dosyalar:', ...files, ''] : []),
        ...(others.length > 0 ? ['❓ Diğer:', ...others, ''] : []),
        `📊 Toplam: ${directories.length} klasör, ${files.length} dosya`
      ].join('\n');
      
      return {
        content: [
          {
            type: 'text',
            text: result,
          },
        ],
      };
    } catch (error) {
      throw new Error(`Klasör listeleme hatası: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
    }
  },

  async createDirectory(dirPath: string) {
    try {
      const validatedPath = validatePath(dirPath);
      await fs.mkdir(validatedPath, { recursive: true });
      
      return {
        content: [
          {
            type: 'text',
            text: `✅ Klasör oluşturuldu: ${validatedPath}`,
          },
        ],
      };
    } catch (error) {
      throw new Error(`Klasör oluşturma hatası: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
    }
  },

  async deleteDirectory(dirPath: string) {
    try {
      const validatedPath = validatePath(dirPath);
      const stats = await fs.stat(validatedPath);
      
      if (!stats.isDirectory()) {
        throw new Error('Bu bir dosya, klasör değil. delete_file kullanın.');
      }
      
      // Klasör içeriğini kontrol et
      const items = await fs.readdir(validatedPath);
      const isEmpty = items.length === 0;
      
      await fs.rmdir(validatedPath, { recursive: true });
      
      return {
        content: [
          {
            type: 'text',
            text: `🗑️ Klasör silindi: ${validatedPath}${isEmpty ? ' (boş klasör)' : ' (içeriği ile birlikte)'}`,
          },
        ],
      };
    } catch (error) {
      throw new Error(`Klasör silme hatası: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
    }
  },

  async getDirectorySize(dirPath: string) {
    try {
      const validatedPath = validatePath(dirPath);
      let totalSize = 0;
      let fileCount = 0;
      let dirCount = 0;
      
      const calculateSize = async (currentPath: string) => {
        const items = await fs.readdir(currentPath, { withFileTypes: true });
        
        for (const item of items) {
          const fullPath = path.join(currentPath, item.name);
          
          if (item.isFile()) {
            const stats = await fs.stat(fullPath);
            totalSize += stats.size;
            fileCount++;
          } else if (item.isDirectory()) {
            dirCount++;
            await calculateSize(fullPath);
          }
        }
      };
      
      await calculateSize(validatedPath);
      
      const formatSize = (bytes: number): string => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
        if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
        return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
      };
      
      return {
        content: [
          {
            type: 'text',
            text: `📊 Klasör boyut analizi: ${validatedPath}\n\n` +
                  `📏 Toplam boyut: ${formatSize(totalSize)}\n` +
                  `📄 Dosya sayısı: ${fileCount}\n` +
                  `📁 Klasör sayısı: ${dirCount}`,
          },
        ],
      };
    } catch (error) {
      throw new Error(`Klasör boyutu hesaplama hatası: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
    }
  },
};