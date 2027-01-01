/**
 * Reads an environment variable that an optional module depends on.
 * @param name - The variable to read.
 * @throws When the variable is unset or empty.
 */
export const requireVariable = (name: string): string => {
  const value = process.env[name];

  if (value === undefined || value === '') {
    throw new Error(`Set ${name} to use this module`);
  }

  return value;
};
