export declare const git: {
    run(args: string[], cwd?: string): Promise<string>;
    add(path: string): Promise<void>;
    commit(message: string): Promise<void>;
    branch(name: string): Promise<void>;
    checkout(name: string): Promise<void>;
    currentBranch(): Promise<string>;
    log(n?: number): Promise<string>;
    fileCommitTimestamps(filePath: string): Promise<string[]>;
};
