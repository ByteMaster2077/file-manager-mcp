#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { fileOperations } from './tools/file-operations.js';
import { directoryOperations } from './tools/directory-operations.js';

const server = new Server(
  {
    name: 'file-manager-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Araçları kaydet
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'read_file',
        description: 'Bir dosyanın içeriğini okur',
        inputSchema: {
          type: 'object',
          properties: {
            path: {
              type: 'string',
              description: 'Okunacak dosyanın yolu',
            },
          },
          required: ['path'],
        },
      },
      {
        name: 'write_file',
        description: 'Bir dosyaya içerik yazar',
        inputSchema: {
          type: 'object',
          properties: {
            path: {
              type: 'string',
              description: 'Yazılacak dosyanın yolu',
            },
            content: {
              type: 'string',
              description: 'Dosyaya yazılacak içerik',
            },
          },
          required: ['path', 'content'],
        },
      },
      {
        name: 'delete_file',
        description: 'Bir dosyayı siler',
        inputSchema: {
          type: 'object',
          properties: {
            path: {
              type: 'string',
              description: 'Silinecek dosyanın yolu',
            },
          },
          required: ['path'],
        },
      },
      {
        name: 'list_directory',
        description: 'Bir klasörün içeriğini listeler',
        inputSchema: {
          type: 'object',
          properties: {
            path: {
              type: 'string',
              description: 'Listelenecek klasörün yolu (boş bırakılırsa mevcut klasör)',
            },
          },
          required: [],
        },
      },
      {
        name: 'create_directory',
        description: 'Yeni bir klasör oluşturur',
        inputSchema: {
          type: 'object',
          properties: {
            path: {
              type: 'string',
              description: 'Oluşturulacak klasörün yolu',
            },
          },
          required: ['path'],
        },
      },
      {
        name: 'delete_directory',
        description: 'Bir klasörü ve içeriğini siler',
        inputSchema: {
          type: 'object',
          properties: {
            path: {
              type: 'string',
              description: 'Silinecek klasörün yolu',
            },
          },
          required: ['path'],
        },
      },
      {
        name: 'search_files',
        description: 'Dosya adlarında arama yapar',
        inputSchema: {
          type: 'object',
          properties: {
            directory: {
              type: 'string',
              description: 'Arama yapılacak klasör (boş bırakılırsa mevcut klasör)',
            },
            pattern: {
              type: 'string',
              description: 'Aranacak dosya adı deseni',
            },
            recursive: {
              type: 'boolean',
              description: 'Alt klasörlerde de arama yap',
              default: false,
            },
          },
          required: ['pattern'],
        },
      },
      {
        name: 'search_content',
        description: 'Dosya içeriklerinde metin arama yapar',
        inputSchema: {
          type: 'object',
          properties: {
            directory: {
              type: 'string',
              description: 'Arama yapılacak klasör (boş bırakılırsa mevcut klasör)',
            },
            searchText: {
              type: 'string',
              description: 'Aranacak metin',
            },
            fileExtensions: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'Arama yapılacak dosya uzantıları (örn: [".txt", ".js"])',
              default: ['.txt', '.md', '.js', '.ts', '.json', '.py'],
            },
            recursive: {
              type: 'boolean',
              description: 'Alt klasörlerde de arama yap',
              default: false,
            },
          },
          required: ['searchText'],
        },
      },
      {
        name: 'get_file_info',
        description: 'Dosya veya klasör bilgilerini getirir',
        inputSchema: {
          type: 'object',
          properties: {
            path: {
              type: 'string',
              description: 'Bilgisi alınacak dosya/klasörün yolu',
            },
          },
          required: ['path'],
        },
      },
    ],
  };
});

// Araç çağrılarını işle
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'read_file':
        return await fileOperations.readFile(args.path);

      case 'write_file':
        return await fileOperations.writeFile(args.path, args.content);

      case 'delete_file':
        return await fileOperations.deleteFile(args.path);

      case 'list_directory':
        return await directoryOperations.listDirectory(args.path || '.');

      case 'create_directory':
        return await directoryOperations.createDirectory(args.path);

      case 'delete_directory':
        return await directoryOperations.deleteDirectory(args.path);

      case 'search_files':
        return await fileOperations.searchFiles(
          args.directory || '.',
          args.pattern,
          args.recursive || false
        );

      case 'search_content':
        return await fileOperations.searchContent(
          args.directory || '.',
          args.searchText,
          args.fileExtensions || ['.txt', '.md', '.js', '.ts', '.json', '.py'],
          args.recursive || false
        );

      case 'get_file_info':
        return await fileOperations.getFileInfo(args.path);

      default:
        throw new Error(`Bilinmeyen araç: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Hata: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Dosya Yöneticisi MCP Server başlatıldı');
}

main().catch((error) => {
  console.error('Server başlatma hatası:', error);
  process.exit(1);
});