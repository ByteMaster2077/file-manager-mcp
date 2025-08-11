export declare const directoryOperations: {
    listDirectory(dirPath: string): Promise<{
        content: {
            type: string;
            text: string;
        }[];
    }>;
    createDirectory(dirPath: string): Promise<{
        content: {
            type: string;
            text: string;
        }[];
    }>;
    deleteDirectory(dirPath: string): Promise<{
        content: {
            type: string;
            text: string;
        }[];
    }>;
    getDirectorySize(dirPath: string): Promise<{
        content: {
            type: string;
            text: string;
        }[];
    }>;
};
//# sourceMappingURL=directory-operations.d.ts.map