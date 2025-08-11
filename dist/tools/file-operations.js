import fs from 'fs/promises';
import path from 'path';
import { validatePath } from '../utils/validation.js';
export const fileOperations = {
    async readFile(filePath) {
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
        }
        catch (error) {
            throw new Error(`Dosya okuma hatası: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
        }
    },
    async writeFile(filePath, content) {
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
        }
        catch (error) {
            throw new Error(`Dosya yazma hatası: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
        }
    },
    async deleteFile(filePath) {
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
        }
        catch (error) {
            throw new Error(`Dosya silme hatası: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
        }
    },
    async searchFiles(directory, pattern, recursive = false) {
        try {
            const validatedDir = validatePath(directory);
            const matchedFiles = [];
            const searchInDirectory = async (dir) => {
                const items = await fs.readdir(dir, { withFileTypes: true });
                for (const item of items) {
                    const fullPath = path.join(dir, item.name);
                    if (item.isFile()) {
                        if (item.name.toLowerCase().includes(pattern.toLowerCase())) {
                            matchedFiles.push(fullPath);
                        }
                    }
                    else if (item.isDirectory() && recursive) {
                        await searchInDirectory(fullPath);
                    }
                }
            };
            await searchInDirectory(validatedDir);
            return {
                content: [
                    {
                        type: 'text',
                        text: `🔍 Dosya arama sonuçları (desen: "${pattern}"):\n${matchedFiles.length > 0
                            ? matchedFiles.map(f => `📄 ${f}`).join('\n')
                            : '❌ Eşleşen dosya bulunamadı'}\n\n📊 Toplam: ${matchedFiles.length} dosya`,
                    },
                ],
            };
        }
        catch (error) {
            throw new Error(`Dosya arama hatası: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
        }
    },
    async searchContent(directory, searchText, fileExtensions = ['.txt', '.md', '.js', '.ts', '.json', '.py'], recursive = false) {
        try {
            const validatedDir = validatePath(directory);
            const results = [];
            const searchInDirectory = async (dir) => {
                const items = await fs.readdir(dir, { withFileTypes: true });
                for (const item of items) {
                    const fullPath = path.join(dir, item.name);
                    if (item.isFile()) {
                        const ext = path.extname(item.name).toLowerCase();
                        if (fileExtensions.includes(ext)) {
                            try {
                                const content = await fs.readFile(fullPath, 'utf-8');
                                const lines = content.split('\n');
                                const matches = [];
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
                            }
                            catch {
                                // Okunamayan dosyaları atla
                            }
                        }
                    }
                    else if (item.isDirectory() && recursive) {
                        await searchInDirectory(fullPath);
                    }
                }
            };
            await searchInDirectory(validatedDir);
            const resultText = results.length > 0
                ? results.map(result => `📄 ${result.file}:\n${result.matches.map(match => `  📍 Satır ${match.line}: ${match.content}`).join('\n')}`).join('\n\n')
                : '❌ Eşleşen içerik bulunamadı';
            return {
                content: [
                    {
                        type: 'text',
                        text: `🔍 İçerik arama sonuçları (metin: "${searchText}"):\n\n${resultText}\n\n📊 Toplam: ${results.length} dosyada eşleşme`,
                    },
                ],
            };
        }
        catch (error) {
            throw new Error(`İçerik arama hatası: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
        }
    },
    async getFileInfo(filePath) {
        try {
            const validatedPath = validatePath(filePath);
            const stats = await fs.stat(validatedPath);
            const isFile = stats.isFile();
            const isDirectory = stats.isDirectory();
            let fileType = '❓ Bilinmeyen';
            if (isFile) {
                const ext = path.extname(validatedPath).toLowerCase();
                const typeMap = {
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
            }
            else if (isDirectory) {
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
        }
        catch (error) {
            throw new Error(`Dosya bilgisi alma hatası: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
        }
    },
};
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZmlsZS1vcGVyYXRpb25zLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vc3JjL3Rvb2xzL2ZpbGUtb3BlcmF0aW9ucy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsTUFBTSxhQUFhLENBQUM7QUFDN0IsT0FBTyxJQUFJLE1BQU0sTUFBTSxDQUFDO0FBQ3hCLE9BQU8sRUFBRSxZQUFZLEVBQUUsTUFBTSx3QkFBd0IsQ0FBQztBQUV0RCxNQUFNLENBQUMsTUFBTSxjQUFjLEdBQUc7SUFDNUIsS0FBSyxDQUFDLFFBQVEsQ0FBQyxRQUFnQjtRQUM3QixJQUFJLENBQUM7WUFDSCxNQUFNLGFBQWEsR0FBRyxZQUFZLENBQUMsUUFBUSxDQUFDLENBQUM7WUFDN0MsTUFBTSxPQUFPLEdBQUcsTUFBTSxFQUFFLENBQUMsUUFBUSxDQUFDLGFBQWEsRUFBRSxPQUFPLENBQUMsQ0FBQztZQUMxRCxNQUFNLEtBQUssR0FBRyxNQUFNLEVBQUUsQ0FBQyxJQUFJLENBQUMsYUFBYSxDQUFDLENBQUM7WUFFM0MsT0FBTztnQkFDTCxPQUFPLEVBQUU7b0JBQ1A7d0JBQ0UsSUFBSSxFQUFFLE1BQU07d0JBQ1osSUFBSSxFQUFFLG9CQUFvQixhQUFhLGVBQWUsS0FBSyxDQUFDLElBQUksOEJBQThCLEtBQUssQ0FBQyxLQUFLLENBQUMsY0FBYyxDQUFDLE9BQU8sQ0FBQyxtQkFBbUIsT0FBTyxFQUFFO3FCQUM5SjtpQkFDRjthQUNGLENBQUM7UUFDSixDQUFDO1FBQUMsT0FBTyxLQUFLLEVBQUUsQ0FBQztZQUNmLE1BQU0sSUFBSSxLQUFLLENBQUMsdUJBQXVCLEtBQUssWUFBWSxLQUFLLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGlCQUFpQixFQUFFLENBQUMsQ0FBQztRQUN2RyxDQUFDO0lBQ0gsQ0FBQztJQUVELEtBQUssQ0FBQyxTQUFTLENBQUMsUUFBZ0IsRUFBRSxPQUFlO1FBQy9DLElBQUksQ0FBQztZQUNILE1BQU0sYUFBYSxHQUFHLFlBQVksQ0FBQyxRQUFRLENBQUMsQ0FBQztZQUM3QyxNQUFNLEdBQUcsR0FBRyxJQUFJLENBQUMsT0FBTyxDQUFDLGFBQWEsQ0FBQyxDQUFDO1lBRXhDLHVCQUF1QjtZQUN2QixNQUFNLEVBQUUsQ0FBQyxLQUFLLENBQUMsR0FBRyxFQUFFLEVBQUUsU0FBUyxFQUFFLElBQUksRUFBRSxDQUFDLENBQUM7WUFDekMsTUFBTSxFQUFFLENBQUMsU0FBUyxDQUFDLGFBQWEsRUFBRSxPQUFPLEVBQUUsT0FBTyxDQUFDLENBQUM7WUFFcEQsTUFBTSxLQUFLLEdBQUcsTUFBTSxFQUFFLENBQUMsSUFBSSxDQUFDLGFBQWEsQ0FBQyxDQUFDO1lBRTNDLE9BQU87Z0JBQ0wsT0FBTyxFQUFFO29CQUNQO3dCQUNFLElBQUksRUFBRSxNQUFNO3dCQUNaLElBQUksRUFBRSxvQkFBb0IsYUFBYSx1QkFBdUIsS0FBSyxDQUFDLElBQUksMkJBQTJCLEtBQUssQ0FBQyxLQUFLLENBQUMsY0FBYyxDQUFDLE9BQU8sQ0FBQyxFQUFFO3FCQUN6STtpQkFDRjthQUNGLENBQUM7UUFDSixDQUFDO1FBQUMsT0FBTyxLQUFLLEVBQUUsQ0FBQztZQUNmLE1BQU0sSUFBSSxLQUFLLENBQUMsdUJBQXVCLEtBQUssWUFBWSxLQUFLLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGlCQUFpQixFQUFFLENBQUMsQ0FBQztRQUN2RyxDQUFDO0lBQ0gsQ0FBQztJQUVELEtBQUssQ0FBQyxVQUFVLENBQUMsUUFBZ0I7UUFDL0IsSUFBSSxDQUFDO1lBQ0gsTUFBTSxhQUFhLEdBQUcsWUFBWSxDQUFDLFFBQVEsQ0FBQyxDQUFDO1lBQzdDLE1BQU0sS0FBSyxHQUFHLE1BQU0sRUFBRSxDQUFDLElBQUksQ0FBQyxhQUFhLENBQUMsQ0FBQztZQUUzQyxJQUFJLEtBQUssQ0FBQyxXQUFXLEVBQUUsRUFBRSxDQUFDO2dCQUN4QixNQUFNLElBQUksS0FBSyxDQUFDLHdEQUF3RCxDQUFDLENBQUM7WUFDNUUsQ0FBQztZQUVELE1BQU0sRUFBRSxDQUFDLE1BQU0sQ0FBQyxhQUFhLENBQUMsQ0FBQztZQUUvQixPQUFPO2dCQUNMLE9BQU8sRUFBRTtvQkFDUDt3QkFDRSxJQUFJLEVBQUUsTUFBTTt3QkFDWixJQUFJLEVBQUUsc0JBQXNCLGFBQWEsRUFBRTtxQkFDNUM7aUJBQ0Y7YUFDRixDQUFDO1FBQ0osQ0FBQztRQUFDLE9BQU8sS0FBSyxFQUFFLENBQUM7WUFDZixNQUFNLElBQUksS0FBSyxDQUFDLHVCQUF1QixLQUFLLFlBQVksS0FBSyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxpQkFBaUIsRUFBRSxDQUFDLENBQUM7UUFDdkcsQ0FBQztJQUNILENBQUM7SUFFRCxLQUFLLENBQUMsV0FBVyxDQUFDLFNBQWlCLEVBQUUsT0FBZSxFQUFFLFlBQXFCLEtBQUs7UUFDOUUsSUFBSSxDQUFDO1lBQ0gsTUFBTSxZQUFZLEdBQUcsWUFBWSxDQUFDLFNBQVMsQ0FBQyxDQUFDO1lBQzdDLE1BQU0sWUFBWSxHQUFhLEVBQUUsQ0FBQztZQUVsQyxNQUFNLGlCQUFpQixHQUFHLEtBQUssRUFBRSxHQUFXLEVBQUUsRUFBRTtnQkFDOUMsTUFBTSxLQUFLLEdBQUcsTUFBTSxFQUFFLENBQUMsT0FBTyxDQUFDLEdBQUcsRUFBRSxFQUFFLGFBQWEsRUFBRSxJQUFJLEVBQUUsQ0FBQyxDQUFDO2dCQUU3RCxLQUFLLE1BQU0sSUFBSSxJQUFJLEtBQUssRUFBRSxDQUFDO29CQUN6QixNQUFNLFFBQVEsR0FBRyxJQUFJLENBQUMsSUFBSSxDQUFDLEdBQUcsRUFBRSxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUM7b0JBRTNDLElBQUksSUFBSSxDQUFDLE1BQU0sRUFBRSxFQUFFLENBQUM7d0JBQ2xCLElBQUksSUFBSSxDQUFDLElBQUksQ0FBQyxXQUFXLEVBQUUsQ0FBQyxRQUFRLENBQUMsT0FBTyxDQUFDLFdBQVcsRUFBRSxDQUFDLEVBQUUsQ0FBQzs0QkFDNUQsWUFBWSxDQUFDLElBQUksQ0FBQyxRQUFRLENBQUMsQ0FBQzt3QkFDOUIsQ0FBQztvQkFDSCxDQUFDO3lCQUFNLElBQUksSUFBSSxDQUFDLFdBQVcsRUFBRSxJQUFJLFNBQVMsRUFBRSxDQUFDO3dCQUMzQyxNQUFNLGlCQUFpQixDQUFDLFFBQVEsQ0FBQyxDQUFDO29CQUNwQyxDQUFDO2dCQUNILENBQUM7WUFDSCxDQUFDLENBQUM7WUFFRixNQUFNLGlCQUFpQixDQUFDLFlBQVksQ0FBQyxDQUFDO1lBRXRDLE9BQU87Z0JBQ0wsT0FBTyxFQUFFO29CQUNQO3dCQUNFLElBQUksRUFBRSxNQUFNO3dCQUNaLElBQUksRUFBRSxxQ0FBcUMsT0FBTyxRQUNoRCxZQUFZLENBQUMsTUFBTSxHQUFHLENBQUM7NEJBQ3JCLENBQUMsQ0FBQyxZQUFZLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUMsTUFBTSxDQUFDLEVBQUUsQ0FBQyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUM7NEJBQzdDLENBQUMsQ0FBQyw0QkFDTixrQkFBa0IsWUFBWSxDQUFDLE1BQU0sUUFBUTtxQkFDOUM7aUJBQ0Y7YUFDRixDQUFDO1FBQ0osQ0FBQztRQUFDLE9BQU8sS0FBSyxFQUFFLENBQUM7WUFDZixNQUFNLElBQUksS0FBSyxDQUFDLHVCQUF1QixLQUFLLFlBQVksS0FBSyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxpQkFBaUIsRUFBRSxDQUFDLENBQUM7UUFDdkcsQ0FBQztJQUNILENBQUM7SUFFRCxLQUFLLENBQUMsYUFBYSxDQUNqQixTQUFpQixFQUNqQixVQUFrQixFQUNsQixpQkFBMkIsQ0FBQyxNQUFNLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxLQUFLLEVBQUUsT0FBTyxFQUFFLEtBQUssQ0FBQyxFQUN4RSxZQUFxQixLQUFLO1FBRTFCLElBQUksQ0FBQztZQUNILE1BQU0sWUFBWSxHQUFHLFlBQVksQ0FBQyxTQUFTLENBQUMsQ0FBQztZQUM3QyxNQUFNLE9BQU8sR0FBK0UsRUFBRSxDQUFDO1lBRS9GLE1BQU0saUJBQWlCLEdBQUcsS0FBSyxFQUFFLEdBQVcsRUFBRSxFQUFFO2dCQUM5QyxNQUFNLEtBQUssR0FBRyxNQUFNLEVBQUUsQ0FBQyxPQUFPLENBQUMsR0FBRyxFQUFFLEVBQUUsYUFBYSxFQUFFLElBQUksRUFBRSxDQUFDLENBQUM7Z0JBRTdELEtBQUssTUFBTSxJQUFJLElBQUksS0FBSyxFQUFFLENBQUM7b0JBQ3pCLE1BQU0sUUFBUSxHQUFHLElBQUksQ0FBQyxJQUFJLENBQUMsR0FBRyxFQUFFLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQztvQkFFM0MsSUFBSSxJQUFJLENBQUMsTUFBTSxFQUFFLEVBQUUsQ0FBQzt3QkFDbEIsTUFBTSxHQUFHLEdBQUcsSUFBSSxDQUFDLE9BQU8sQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUMsV0FBVyxFQUFFLENBQUM7d0JBQ2xELElBQUksY0FBYyxDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDOzRCQUNqQyxJQUFJLENBQUM7Z0NBQ0gsTUFBTSxPQUFPLEdBQUcsTUFBTSxFQUFFLENBQUMsUUFBUSxDQUFDLFFBQVEsRUFBRSxPQUFPLENBQUMsQ0FBQztnQ0FDckQsTUFBTSxLQUFLLEdBQUcsT0FBTyxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsQ0FBQztnQ0FDbEMsTUFBTSxPQUFPLEdBQTZDLEVBQUUsQ0FBQztnQ0FFN0QsS0FBSyxDQUFDLE9BQU8sQ0FBQyxDQUFDLElBQUksRUFBRSxLQUFLLEVBQUUsRUFBRTtvQ0FDNUIsSUFBSSxJQUFJLENBQUMsV0FBVyxFQUFFLENBQUMsUUFBUSxDQUFDLFVBQVUsQ0FBQyxXQUFXLEVBQUUsQ0FBQyxFQUFFLENBQUM7d0NBQzFELE9BQU8sQ0FBQyxJQUFJLENBQUM7NENBQ1gsSUFBSSxFQUFFLEtBQUssR0FBRyxDQUFDOzRDQUNmLE9BQU8sRUFBRSxJQUFJLENBQUMsSUFBSSxFQUFFO3lDQUNyQixDQUFDLENBQUM7b0NBQ0wsQ0FBQztnQ0FDSCxDQUFDLENBQUMsQ0FBQztnQ0FFSCxJQUFJLE9BQU8sQ0FBQyxNQUFNLEdBQUcsQ0FBQyxFQUFFLENBQUM7b0NBQ3ZCLE9BQU8sQ0FBQyxJQUFJLENBQUMsRUFBRSxJQUFJLEVBQUUsUUFBUSxFQUFFLE9BQU8sRUFBRSxDQUFDLENBQUM7Z0NBQzVDLENBQUM7NEJBQ0gsQ0FBQzs0QkFBQyxNQUFNLENBQUM7Z0NBQ1AsNEJBQTRCOzRCQUM5QixDQUFDO3dCQUNILENBQUM7b0JBQ0gsQ0FBQzt5QkFBTSxJQUFJLElBQUksQ0FBQyxXQUFXLEVBQUUsSUFBSSxTQUFTLEVBQUUsQ0FBQzt3QkFDM0MsTUFBTSxpQkFBaUIsQ0FBQyxRQUFRLENBQUMsQ0FBQztvQkFDcEMsQ0FBQztnQkFDSCxDQUFDO1lBQ0gsQ0FBQyxDQUFDO1lBRUYsTUFBTSxpQkFBaUIsQ0FBQyxZQUFZLENBQUMsQ0FBQztZQUV0QyxNQUFNLFVBQVUsR0FBRyxPQUFPLENBQUMsTUFBTSxHQUFHLENBQUM7Z0JBQ25DLENBQUMsQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLE1BQU0sQ0FBQyxFQUFFLENBQ25CLE1BQU0sTUFBTSxDQUFDLElBQUksTUFDZixNQUFNLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsRUFBRSxDQUN6QixjQUFjLEtBQUssQ0FBQyxJQUFJLEtBQUssS0FBSyxDQUFDLE9BQU8sRUFBRSxDQUM3QyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQ2IsRUFBRSxDQUNILENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQztnQkFDaEIsQ0FBQyxDQUFDLDZCQUE2QixDQUFDO1lBRWxDLE9BQU87Z0JBQ0wsT0FBTyxFQUFFO29CQUNQO3dCQUNFLElBQUksRUFBRSxNQUFNO3dCQUNaLElBQUksRUFBRSxzQ0FBc0MsVUFBVSxVQUFVLFVBQVUsa0JBQWtCLE9BQU8sQ0FBQyxNQUFNLGtCQUFrQjtxQkFDN0g7aUJBQ0Y7YUFDRixDQUFDO1FBQ0osQ0FBQztRQUFDLE9BQU8sS0FBSyxFQUFFLENBQUM7WUFDZixNQUFNLElBQUksS0FBSyxDQUFDLHdCQUF3QixLQUFLLFlBQVksS0FBSyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxpQkFBaUIsRUFBRSxDQUFDLENBQUM7UUFDeEcsQ0FBQztJQUNILENBQUM7SUFFRCxLQUFLLENBQUMsV0FBVyxDQUFDLFFBQWdCO1FBQ2hDLElBQUksQ0FBQztZQUNILE1BQU0sYUFBYSxHQUFHLFlBQVksQ0FBQyxRQUFRLENBQUMsQ0FBQztZQUM3QyxNQUFNLEtBQUssR0FBRyxNQUFNLEVBQUUsQ0FBQyxJQUFJLENBQUMsYUFBYSxDQUFDLENBQUM7WUFFM0MsTUFBTSxNQUFNLEdBQUcsS0FBSyxDQUFDLE1BQU0sRUFBRSxDQUFDO1lBQzlCLE1BQU0sV0FBVyxHQUFHLEtBQUssQ0FBQyxXQUFXLEVBQUUsQ0FBQztZQUV4QyxJQUFJLFFBQVEsR0FBRyxjQUFjLENBQUM7WUFDOUIsSUFBSSxNQUFNLEVBQUUsQ0FBQztnQkFDWCxNQUFNLEdBQUcsR0FBRyxJQUFJLENBQUMsT0FBTyxDQUFDLGFBQWEsQ0FBQyxDQUFDLFdBQVcsRUFBRSxDQUFDO2dCQUN0RCxNQUFNLE9BQU8sR0FBOEI7b0JBQ3pDLE1BQU0sRUFBRSxrQkFBa0I7b0JBQzFCLEtBQUssRUFBRSxhQUFhO29CQUNwQixLQUFLLEVBQUUsZUFBZTtvQkFDdEIsS0FBSyxFQUFFLGVBQWU7b0JBQ3RCLE9BQU8sRUFBRSxTQUFTO29CQUNsQixLQUFLLEVBQUUsV0FBVztvQkFDbEIsT0FBTyxFQUFFLFNBQVM7b0JBQ2xCLE1BQU0sRUFBRSxRQUFRO29CQUNoQixNQUFNLEVBQUUsZUFBZTtvQkFDdkIsTUFBTSxFQUFFLGVBQWU7b0JBQ3ZCLE1BQU0sRUFBRSxRQUFRO2lCQUNqQixDQUFDO2dCQUNGLFFBQVEsR0FBRyxPQUFPLENBQUMsR0FBRyxDQUFDLElBQUksTUFBTSxHQUFHLENBQUMsV0FBVyxFQUFFLFVBQVUsQ0FBQztZQUMvRCxDQUFDO2lCQUFNLElBQUksV0FBVyxFQUFFLENBQUM7Z0JBQ3ZCLFFBQVEsR0FBRyxXQUFXLENBQUM7WUFDekIsQ0FBQztZQUVELE9BQU87Z0JBQ0wsT0FBTyxFQUFFO29CQUNQO3dCQUNFLElBQUksRUFBRSxNQUFNO3dCQUNaLElBQUksRUFBRSw4QkFBOEIsYUFBYSxNQUFNOzRCQUNqRCxZQUFZLFFBQVEsSUFBSTs0QkFDeEIsYUFBYSxLQUFLLENBQUMsSUFBSSxVQUFVOzRCQUNqQyxtQkFBbUIsS0FBSyxDQUFDLFNBQVMsQ0FBQyxjQUFjLENBQUMsT0FBTyxDQUFDLElBQUk7NEJBQzlELHNCQUFzQixLQUFLLENBQUMsS0FBSyxDQUFDLGNBQWMsQ0FBQyxPQUFPLENBQUMsSUFBSTs0QkFDN0Qsa0JBQWtCLEtBQUssQ0FBQyxLQUFLLENBQUMsY0FBYyxDQUFDLE9BQU8sQ0FBQyxJQUFJOzRCQUN6RCxlQUFlLEtBQUssQ0FBQyxJQUFJLENBQUMsUUFBUSxDQUFDLENBQUMsQ0FBQyxFQUFFO3FCQUM5QztpQkFDRjthQUNGLENBQUM7UUFDSixDQUFDO1FBQUMsT0FBTyxLQUFLLEVBQUUsQ0FBQztZQUNmLE1BQU0sSUFBSSxLQUFLLENBQUMsOEJBQThCLEtBQUssWUFBWSxLQUFLLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLGlCQUFpQixFQUFFLENBQUMsQ0FBQztRQUM5RyxDQUFDO0lBQ0gsQ0FBQztDQUNGLENBQUMifQ==