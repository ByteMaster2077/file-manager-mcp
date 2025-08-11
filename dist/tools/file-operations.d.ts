export declare const fileOperations: {
    readFile(filePath: string): Promise<{
        content: {
            type: string;
            text: string;
        }[];
    }>;
    writeFile(filePath: string, content: string): Promise<{
        content: {
            type: string;
            text: string;
        }[];
    }>;
    deleteFile(filePath: string): Promise<{
        content: {
            type: string;
            text: string;
        }[];
    }>;
    searchFiles(directory: string, pattern: string, recursive?: boolean): Promise<{
        content: {
            type: string;
            text: string;
        }[];
    }>;
    searchContent(directory: string, searchText: string, fileExtensions?: string[], recursive?: boolean): Promise<{
        content: {
            type: string;
            text: string;
        }[];
    }>;
    getFileInfo(filePath: string): Promise<{
        content: {
            type: string;
            text: string;
        }[];
    }>;
};
//# sourceMappingURL=file-operations.d.ts.map