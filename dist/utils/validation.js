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
export function validatePath(inputPath) {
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
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoidmFsaWRhdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy91dGlscy92YWxpZGF0aW9uLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sSUFBSSxNQUFNLE1BQU0sQ0FBQztBQUN4QixPQUFPLEVBQUUsTUFBTSxJQUFJLENBQUM7QUFFcEIsaUNBQWlDO0FBQ2pDLE1BQU0sZUFBZSxHQUFHO0lBQ3RCLE1BQU07SUFDTixNQUFNO0lBQ04sT0FBTztJQUNQLE1BQU07SUFDTixPQUFPO0lBQ1AsYUFBYTtJQUNiLGNBQWM7SUFDZCxTQUFTO0lBQ1QsaUJBQWlCO0NBQ2xCLENBQUM7QUFFRiwyQkFBMkI7QUFDM0IsTUFBTSxlQUFlLEdBQUc7SUFDdEIsTUFBTSxFQUFFLEtBQUssRUFBRSxPQUFPLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRSxLQUFLLEVBQUUsT0FBTyxFQUFFLE1BQU0sRUFBRSxNQUFNO0lBQ3BFLE1BQU0sRUFBRSxNQUFNLEVBQUUsT0FBTyxFQUFFLE1BQU0sRUFBRSxPQUFPLEVBQUUsTUFBTSxFQUFFLE1BQU07Q0FDekQsQ0FBQztBQUVGLCtCQUErQjtBQUMvQixNQUFNLGFBQWEsR0FBRyxFQUFFLEdBQUcsSUFBSSxHQUFHLElBQUksQ0FBQztBQUV2QyxNQUFNLFVBQVUsWUFBWSxDQUFDLFNBQWlCO0lBQzVDLElBQUksQ0FBQyxTQUFTLElBQUksT0FBTyxTQUFTLEtBQUssUUFBUSxFQUFFLENBQUM7UUFDaEQsTUFBTSxJQUFJLEtBQUssQ0FBQyxxQkFBcUIsQ0FBQyxDQUFDO0lBQ3pDLENBQUM7SUFFRCxvQ0FBb0M7SUFDcEMsTUFBTSxjQUFjLEdBQUcsSUFBSSxDQUFDLFNBQVMsQ0FBQyxTQUFTLENBQUMsQ0FBQztJQUVqRCxJQUFJLGNBQWMsQ0FBQyxRQUFRLENBQUMsSUFBSSxDQUFDLEVBQUUsQ0FBQztRQUNsQyxNQUFNLElBQUksS0FBSyxDQUFDLHVDQUF1QyxDQUFDLENBQUM7SUFDM0QsQ0FBQztJQUVELHNCQUFzQjtJQUN0QixNQUFNLFlBQVksR0FBRyxJQUFJLENBQUMsT0FBTyxDQUFDLGNBQWMsQ0FBQyxDQUFDO0lBRWxELCtCQUErQjtJQUMvQixLQUFLLE1BQU0sYUFBYSxJQUFJLGVBQWUsRUFBRSxDQUFDO1FBQzVDLElBQUksWUFBWSxDQUFDLFdBQVcsRUFBRSxDQUFDLFVBQVUsQ0FBQyxhQUFhLENBQUMsV0FBVyxFQUFFLENBQUMsRUFBRSxDQUFDO1lBQ3ZFLE1BQU0sSUFBSSxLQUFLLENBQUMsOEJBQThCLGFBQWEsRUFBRSxDQUFDLENBQUM7UUFDakUsQ0FBQztJQUNILENBQUM7SUFFRCxvRUFBb0U7SUFDcEUsTUFBTSxPQUFPLEdBQUcsRUFBRSxDQUFDLE9BQU8sRUFBRSxDQUFDO0lBQzdCLE1BQU0sVUFBVSxHQUFHLE9BQU8sQ0FBQyxHQUFHLEVBQUUsQ0FBQztBQUFBLENBQUMsQUFBRCJ9