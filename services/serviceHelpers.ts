export function readEntities<T>(service: string, operation: string, read: () => T[]) {
  try {
    const entities = read();
    console.debug(`[${service}] ${operation} succeeded: ${entities.length} entities read.`);
    return entities;
  } catch (error) {
    console.debug(`[${service}] ${operation} failed: 0 entities read.`, error);
    throw error;
  }
}

export function changeEntities<T>(
  service: string,
  operation: string,
  verb: string,
  change: () => T,
) {
  try {
    const result = change();
    const counts = result as { changes?: number; rowsAffected?: number };
    const count = counts.changes ?? counts.rowsAffected ?? 0;
    console.debug(`[${service}] ${operation} succeeded: ${count} entities ${verb}.`);
    return result;
  } catch (error) {
    console.debug(`[${service}] ${operation} failed: 0 entities ${verb}.`, error);
    throw error;
  }
}
