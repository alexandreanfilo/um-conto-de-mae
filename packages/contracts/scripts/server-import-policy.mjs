const forbiddenImport =
  /(?:from\s+|import\s*\(|require\s*\()\s*['"][^'"]*(?:@nestjs|@prisma|@story\/backend|apps\/backend|src\/database)/;

export function assertNoServerImports(source, filePath) {
  if (forbiddenImport.test(source)) {
    throw new Error(`Server-only import found in ${filePath}.`);
  }
}
